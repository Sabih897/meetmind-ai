import { useEffect, useRef } from 'react';

/**
 * Shows the raw JSON text arriving from the SSE analysis stream, for a
 * live "AI is working" effect. It's intentionally NOT pretty-printed
 * (the JSON is incomplete until the stream finishes) - once analysis
 * completes, the parent swaps this out for the formatted InsightsPanel.
 */
const StreamingResponse = ({ text }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [text]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
        <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
        AI is analyzing this meeting...
      </div>
      <div
        ref={containerRef}
        className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-gray-900 p-4 font-mono text-xs leading-relaxed text-green-400"
      >
        {text || 'Connecting to AI service...'}
        <span className="animate-pulse">▍</span>
      </div>
    </div>
  );
};

export default StreamingResponse;
