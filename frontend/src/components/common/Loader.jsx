const Loader = ({ label = 'Loading...' }) => (
  <div className="flex items-center justify-center gap-3 py-10 text-gray-500 dark:text-gray-400">
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-indigo-600 dark:border-gray-600 dark:border-t-indigo-400" />
    <span className="text-sm">{label}</span>
  </div>
);

export default Loader;
