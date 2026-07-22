import api, { getAccessToken, setAccessToken } from './api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

/**
 * Consumes the backend's Server-Sent Events analysis stream using plain
 * fetch() + a ReadableStream reader, NOT the native EventSource API.
 * EventSource only supports GET and can't attach an Authorization
 * header, but our /analyze endpoint is a POST that requires the
 * access token - so we parse the "event:"/"data:" SSE frames by hand.
 *
 * callbacks: { onChunk(text), onDone(insight), onError(message) }
 */
const openStream = (meetingId, token, signal) =>
  fetch(`${API_BASE_URL}/meetings/${meetingId}/analyze`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    signal,
  });

export const streamMeetingAnalysis = async (meetingId, callbacks = {}, signal) => {
  const { onChunk, onDone, onError } = callbacks;

  try {
    let response = await openStream(meetingId, getAccessToken(), signal);

    // The access token is short-lived (15m). Unlike every other request in
    // this app, this raw fetch() call bypasses axios's automatic-refresh
    // interceptor (see api.js), so if it expired mid-session we refresh
    // it here ourselves and retry the stream exactly once.
    if (response.status === 401) {
      const { data } = await api.post('/auth/refresh');
      setAccessToken(data.data.accessToken);
      response = await openStream(meetingId, data.data.accessToken, signal);
    }

    if (!response.ok || !response.body) {
      throw new Error(`Analysis request failed with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE frames are separated by a blank line ("\n\n").
      const frames = buffer.split('\n\n');
      buffer = frames.pop(); // last (possibly incomplete) frame stays in the buffer

      for (const frame of frames) {
        const lines = frame.split('\n');
        let eventType = 'message';
        let data = '';

        lines.forEach((line) => {
          if (line.startsWith('event:')) eventType = line.replace('event:', '').trim();
          if (line.startsWith('data:')) data += line.replace('data:', '').trim();
        });

        if (!data) continue;
        const parsed = JSON.parse(data);

        if (eventType === 'chunk' && onChunk) onChunk(parsed.text);
        if (eventType === 'done' && onDone) onDone(parsed.insight);
        if (eventType === 'error' && onError) onError(parsed.message);
      }
    }
  } catch (err) {
    if (err.name === 'AbortError') return; // intentional cancellation - not a real error
    if (onError) onError(err.message || 'Failed to stream AI analysis');
  }
};
