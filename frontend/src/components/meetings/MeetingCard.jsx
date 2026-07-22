import { Link } from 'react-router-dom';
import Badge from '../common/Badge';

const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

const MeetingCard = ({ meeting }) => (
  <Link
    to={`/meetings/${meeting._id}`}
    className="flex flex-col gap-2 rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-indigo-700"
  >
    <div className="flex items-start justify-between gap-2">
      <h3 className="line-clamp-1 font-semibold text-gray-900 dark:text-gray-100">{meeting.title}</h3>
      <Badge status={meeting.status} />
    </div>
    {meeting.description && (
      <p className="line-clamp-2 text-sm text-gray-500 dark:text-gray-400">{meeting.description}</p>
    )}
    <div className="mt-1 flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
      <span className="uppercase tracking-wide">{meeting.sourceType}</span>
      <span>{formatDate(meeting.meetingDate)}</span>
    </div>
  </Link>
);

export default MeetingCard;
