const SENTIMENT_STYLES = {
  positive: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  neutral: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  mixed: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  negative: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

const PRIORITY_STYLES = {
  high: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300',
  medium: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
  low: 'bg-gray-50 text-gray-500 dark:bg-gray-700 dark:text-gray-300',
};

const Section = ({ title, children }) => (
  <div>
    <h4 className="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h4>
    {children}
  </div>
);

const BulletList = ({ items, emptyLabel }) =>
  items?.length ? (
    <ul className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
      {items.map((item, idx) => (
        <li key={idx} className="flex gap-2">
          <span className="text-indigo-400">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-sm text-gray-400 dark:text-gray-500">{emptyLabel}</p>
  );

const InsightsPanel = ({ insight }) => {
  if (!insight) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        No AI analysis yet. Click &quot;Run AI Analysis&quot; to generate a summary.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {insight.sentiment && (
        <span
          className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-medium capitalize ${
            SENTIMENT_STYLES[insight.sentiment] || SENTIMENT_STYLES.neutral
          }`}
        >
          Overall sentiment: {insight.sentiment}
        </span>
      )}

      <Section title="Executive Summary">
        <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
          {insight.executiveSummary || 'Not available'}
        </p>
      </Section>

      <Section title="Detailed Summary">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-300">
          {insight.detailedSummary || 'Not available'}
        </p>
      </Section>

      <Section title="Key Discussion Points">
        <BulletList items={insight.keyDiscussionPoints} emptyLabel="None identified." />
      </Section>

      <Section title="Action Items">
        {insight.actionItems?.length ? (
          <div className="space-y-2">
            {insight.actionItems.map((item) => (
              <div
                key={item._id || item.description}
                className="flex flex-col gap-1 rounded-lg border border-gray-100 p-3 dark:border-gray-700"
              >
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{item.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>Owner: {item.owner}</span>
                  <span>&middot;</span>
                  <span>Deadline: {item.deadline}</span>
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 font-medium capitalize ${
                      PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.medium
                    }`}
                  >
                    {item.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 dark:text-gray-500">No action items identified.</p>
        )}
      </Section>

      <Section title="Risks">
        <BulletList items={insight.risks} emptyLabel="No risks identified." />
      </Section>

      <Section title="Next Steps">
        <BulletList items={insight.nextSteps} emptyLabel="No next steps identified." />
      </Section>
    </div>
  );
};

export default InsightsPanel;
