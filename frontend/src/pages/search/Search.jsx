import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { search } from '../../services/searchService';
import { useToast } from '../../hooks/useToast';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSearch = async (q) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const { data } = await search(q);
      setResults(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) runSearch(initialQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ q: query });
    runSearch(query);
  };

  const hasAnyResults =
    results && (results.meetings?.length || results.transcripts?.length || results.actionItems?.length);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Search</h2>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search meetings, transcripts, action items..."
          className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        />
        <button
          type="submit"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Search
        </button>
      </form>

      {loading ? (
        <Loader label="Searching..." />
      ) : !results ? (
        <EmptyState title="Search your meetings" description="Find meetings, transcript mentions, or action items." />
      ) : !hasAnyResults ? (
        <EmptyState title="No results" description={`Nothing matched "${initialQuery}".`} />
      ) : (
        <div className="space-y-8">
          {results.meetings?.length > 0 && (
            <section>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">Meetings</h3>
              <div className="space-y-2">
                {results.meetings.map((m) => (
                  <Link
                    key={m._id}
                    to={`/meetings/${m._id}`}
                    className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-3 hover:border-indigo-200 dark:border-gray-700 dark:bg-gray-800"
                  >
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{m.title}</span>
                    <Badge status={m.status} />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.transcripts?.length > 0 && (
            <section>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">Transcript Mentions</h3>
              <div className="space-y-2">
                {results.transcripts.map((t, idx) => (
                  <Link
                    key={idx}
                    to={`/meetings/${t.meeting._id}`}
                    className="block rounded-lg border border-gray-100 bg-white p-3 hover:border-indigo-200 dark:border-gray-700 dark:bg-gray-800"
                  >
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{t.meeting.title}</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t.snippet}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.actionItems?.length > 0 && (
            <section>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">Action Items</h3>
              <div className="space-y-2">
                {results.actionItems.map((a, idx) => (
                  <Link
                    key={idx}
                    to={`/meetings/${a.meetingId}`}
                    className="block rounded-lg border border-gray-100 bg-white p-3 hover:border-indigo-200 dark:border-gray-700 dark:bg-gray-800"
                  >
                    <p className="text-sm text-gray-800 dark:text-gray-200">{a.actionItem.description}</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      In &quot;{a.meetingTitle}&quot; &middot; Owner: {a.actionItem.owner}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;
