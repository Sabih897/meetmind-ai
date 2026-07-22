const Meeting = require('../meetings/meeting.model');
const Transcript = require('../transcripts/transcript.model');
const Insight = require('../insights/insight.model');

const searchMeetings = async (userId, q) => {
  return Meeting.find({ user: userId, $text: { $search: q } })
    .select('title description tags status meetingDate createdAt')
    .limit(20);
};

/**
 * Returns transcript matches with the parent meeting's title attached,
 * so the frontend can link straight to "Meeting X" instead of showing
 * a bare, context-less transcript id.
 */
const searchTranscripts = async (userId, q) => {
  const meetingIds = await Meeting.find({ user: userId }).distinct('_id');

  const matches = await Transcript.find({
    meeting: { $in: meetingIds },
    $text: { $search: q },
  })
    .select('meeting rawText')
    .limit(20)
    .populate('meeting', 'title meetingDate status');

  // Trim to a short snippet around the match rather than the full transcript,
  // since the frontend only needs enough context to show why it matched.
  return matches.map((t) => ({
    meeting: t.meeting,
    snippet: t.rawText.length > 300 ? `${t.rawText.slice(0, 300)}...` : t.rawText,
  }));
};

/**
 * Action items live inside an array on each Insight document, so a
 * simple find() can't return "just the matching items" - an aggregation
 * with $unwind + $match does that cleanly.
 */
const searchActionItems = async (userId, q) => {
  const meetingIds = await Meeting.find({ user: userId }).distinct('_id');

  const results = await Insight.aggregate([
    { $match: { meeting: { $in: meetingIds } } },
    { $unwind: '$actionItems' },
    {
      $match: {
        'actionItems.description': { $regex: q, $options: 'i' },
      },
    },
    {
      $lookup: {
        from: 'meetings',
        localField: 'meeting',
        foreignField: '_id',
        as: 'meetingDoc',
      },
    },
    { $unwind: '$meetingDoc' },
    {
      $project: {
        _id: 0,
        meetingId: '$meetingDoc._id',
        meetingTitle: '$meetingDoc.title',
        actionItem: '$actionItems',
      },
    },
    { $limit: 20 },
  ]);

  return results;
};

const searchAll = async (userId, q, type = 'all') => {
  if (type === 'meetings') return { meetings: await searchMeetings(userId, q) };
  if (type === 'transcripts') return { transcripts: await searchTranscripts(userId, q) };
  if (type === 'actionItems') return { actionItems: await searchActionItems(userId, q) };

  const [meetings, transcripts, actionItems] = await Promise.all([
    searchMeetings(userId, q),
    searchTranscripts(userId, q),
    searchActionItems(userId, q),
  ]);

  return { meetings, transcripts, actionItems };
};

module.exports = { searchAll };
