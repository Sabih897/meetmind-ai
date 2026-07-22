import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getMeeting, deleteMeeting } from '../../services/meetingService';
import { streamMeetingAnalysis } from '../../services/streamService';
import { useToast } from '../../hooks/useToast';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import TranscriptViewer from '../../components/meetings/TranscriptViewer';
import InsightsPanel from '../../components/meetings/InsightsPanel';
import StreamingResponse from '../../components/meetings/StreamingResponse';
import ChatPanel from '../../components/meetings/ChatPanel';
import ExportPanel from '../../components/export/ExportPanel';

const TABS = [
  { key: 'summary', label: 'Summary' },
  { key: 'transcript', label: 'Transcript' },
  { key: 'chat', label: 'Chat' },
  { key: 'export', label: 'Export' },
];

const MeetingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [meeting, setMeeting] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const abortControllerRef = useRef(null);

  // If the user navigates away mid-analysis, cancel the in-flight stream
  // instead of letting it keep running and calling setState after unmount.
  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getMeeting(id);
      setMeeting(data.data.meeting);
      setTranscript(data.data.transcript);
      setInsight(data.data.insight);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load meeting');
      navigate('/meetings');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setStreamedText('');
    setActiveTab('summary');

    abortControllerRef.current = new AbortController();

    await streamMeetingAnalysis(
      id,
      {
        onChunk: (text) => setStreamedText((prev) => prev + text),
        onDone: (finalInsight) => {
          setInsight(finalInsight);
          setMeeting((prev) => (prev ? { ...prev, status: 'completed' } : prev));
          setIsAnalyzing(false);
          toast.success('AI analysis complete');
        },
        onError: (message) => {
          setIsAnalyzing(false);
          setMeeting((prev) => (prev ? { ...prev, status: 'failed' } : prev));
          toast.error(message || 'AI analysis failed');
        },
      },
      abortControllerRef.current.signal
    );
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${meeting.title}"? This cannot be undone.`)) return;
    try {
      await deleteMeeting(id);
      toast.success('Meeting deleted');
      navigate('/meetings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete meeting');
    }
  };

  if (loading) return <Loader label="Loading meeting..." />;
  if (!meeting) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{meeting.title}</h2>
            <Badge status={meeting.status} />
          </div>
          {meeting.description && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{meeting.description}</p>
          )}
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            {new Date(meeting.meetingDate).toLocaleDateString()} &middot; {meeting.sourceType.toUpperCase()}
          </p>
        </div>

        <div className="flex flex-shrink-0 gap-2">
          <Button onClick={handleAnalyze} disabled={isAnalyzing}>
            {isAnalyzing ? 'Analyzing...' : insight ? 'Re-run AI Analysis' : 'Run AI Analysis'}
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </div>

      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.key
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {activeTab === 'summary' &&
          (isAnalyzing ? (
            <StreamingResponse text={streamedText} />
          ) : (
            <InsightsPanel insight={insight} />
          ))}

        {activeTab === 'transcript' && <TranscriptViewer transcript={transcript} />}

        {activeTab === 'chat' && <ChatPanel meetingId={id} />}

        {activeTab === 'export' && <ExportPanel meeting={meeting} insight={insight} />}
      </div>
    </div>
  );
};

export default MeetingDetail;
