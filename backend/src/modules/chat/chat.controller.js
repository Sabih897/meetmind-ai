const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const chatService = require('./chat.service');

const askQuestion = asyncHandler(async (req, res) => {
  const { question } = req.body;
  const result = await chatService.askQuestion(req.user._id, req.params.id, question);
  return res.status(200).json(new ApiResponse(200, result, 'Answer generated successfully'));
});

const getChatHistory = asyncHandler(async (req, res) => {
  const messages = await chatService.getChatHistory(req.user._id, req.params.id);
  return res.status(200).json(new ApiResponse(200, { messages }, 'Chat history fetched successfully'));
});

module.exports = { askQuestion, getChatHistory };
