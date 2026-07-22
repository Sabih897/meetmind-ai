const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const searchService = require('./search.service');

const search = asyncHandler(async (req, res) => {
  const { q, type } = req.query;
  const results = await searchService.searchAll(req.user._id, q, type);
  return res.status(200).json(new ApiResponse(200, results, 'Search completed successfully'));
});

module.exports = { search };
