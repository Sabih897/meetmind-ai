const STATUS_STYLES = {
  uploaded: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  extracting: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
  ready: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
  analyzing: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200',
  completed: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200',
  failed: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200',
};

const LABELS = {
  uploaded: 'Uploaded',
  extracting: 'Extracting',
  ready: 'Ready to analyze',
  analyzing: 'Analyzing',
  completed: 'Completed',
  failed: 'Failed',
};

const Badge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
      STATUS_STYLES[status] || STATUS_STYLES.uploaded
    }`}
  >
    {LABELS[status] || status}
  </span>
);

export default Badge;
