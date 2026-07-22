const Input = ({ label, error, className = '', id, ...props }) => (
  <div>
    {label && (
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
    )}
    <input
      id={id}
      className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
        error
          ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
          : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600'
      } bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100 ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

export default Input;
