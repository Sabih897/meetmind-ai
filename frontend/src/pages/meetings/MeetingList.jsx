import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listMeetings, deleteMeeting } from '../../services/meetingService';
import { useToast } from '../../hooks/useToast';
import MeetingCard from '../../components/meetings/MeetingCard';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'ready', label: 'Ready' },
  { value: 'analyzing', label: 'Analyzing' },
  { value: 'failed', label: 'Failed' },
];

const MeetingList = () => {
  const { toast } = useToast();
  const [meetings, setMeetings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchMeetings = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const { data } = await listMeetings({ page, limit: 9, status: status || undefined });
        setMeetings(data.data.meetings);
        setPagination(data.data.pagination);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load meetings');
      } finally {
        setLoading(false);
      }
    },
    [status] // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    fetchMeetings(1);
  }, [fetchMeetings]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await deleteMeeting(id);
      toast.success('Meeting deleted');
      fetchMeetings(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete meeting');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Meetings</h2>
        <Link to="/meetings/new">
          <Button>+ New Meeting</Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatus(f.value)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              status === f.value
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading meetings..." />
      ) : meetings.length === 0 ? (
        <EmptyState
          title="No meetings found"
          description="Try a different filter, or create a new meeting to get started."
          action={
            <Link to="/meetings/new">
              <Button>Create a meeting</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {meetings.map((meeting) => (
              <div key={meeting._id} className="relative group">
                <MeetingCard meeting={meeting} />
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleDelete(meeting._id, meeting.title);
                  }}
                  className="absolute right-3 top-3 hidden rounded-md bg-white/90 px-2 py-1 text-xs font-medium text-red-600 shadow hover:bg-red-50 group-hover:block dark:bg-gray-900/90 dark:text-red-400 dark:hover:bg-red-900/30"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                variant="secondary"
                disabled={pagination.page <= 1}
                onClick={() => fetchMeetings(pagination.page - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchMeetings(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MeetingList;
