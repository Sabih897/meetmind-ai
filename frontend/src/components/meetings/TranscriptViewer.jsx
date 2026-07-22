const TranscriptViewer = ({ transcript }) => {
  if (!transcript) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">No transcript available.</p>;
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400 dark:text-gray-500">
        {transcript.wordCount?.toLocaleString()} words &middot; extracted via {transcript.extractionMethod}
      </p>
      <div className="max-h-[32rem] overflow-y-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm leading-relaxed text-gray-700 dark:bg-gray-900 dark:text-gray-300">
        {transcript.rawText}
      </div>
    </div>
  );
};

export default TranscriptViewer;
