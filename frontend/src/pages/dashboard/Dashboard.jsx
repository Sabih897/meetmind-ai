import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getDashboardStats } from '../../services/meetingService';
import StatCard from '../../components/dashboard/StatCard';
import MeetingCard from '../../components/meetings/MeetingCard';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

const CalendarIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path strokeLinecap="round" d="M16 3v4M8 3v4M3 10h18" />
  </svg>
);
const CheckIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);
const ClockIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
    <circle cx="12" cy="12" r="9" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 3" />
  </svg>
);
const AlertIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a1 1 0 00.86 1.5h18.64a1 1 0 00.86-1.5L13.71 3.86a1 1 0 00-1.72 0z"
    />
  </svg>
);

const Dashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await getDashboardStats();
        setStats(data.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Welcome back{user ? `, ${user.name.split(' ')[0]}` : ''}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Here&apos;s what&apos;s happening with your meetings.
          </p>
        </div>
        <Link to="/meetings/new">
          <Button>+ New Meeting</Button>
        </Link>
      </div>

      {loading ? (
        <Loader label="Loading dashboard..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total Meetings" value={stats?.totalMeetings ?? 0} icon={CalendarIcon} accent="indigo" />
            <StatCard label="Completed" value={stats?.completedMeetings ?? 0} icon={CheckIcon} accent="green" />
            <StatCard label="Processing" value={stats?.processingMeetings ?? 0} icon={ClockIcon} accent="amber" />
            <StatCard label="Open Action Items" value={stats?.openActionItems ?? 0} icon={AlertIcon} accent="red" />
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Recent Meetings</h3>
              <Link to="/meetings" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                View all
              </Link>
            </div>

            {stats?.recentMeetings?.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stats.recentMeetings.map((meeting) => (
                  <MeetingCard key={meeting._id} meeting={meeting} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No meetings yet"
                description="Upload a transcript, PDF, DOCX, or audio recording to get your first AI-generated summary."
                action={
                  <Link to="/meetings/new">
                    <Button>Create your first meeting</Button>
                  </Link>
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
