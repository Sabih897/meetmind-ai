const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const userService = require('./user.service');

const getMe = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { user: req.user }, 'Profile fetched successfully'));
});

const updateMe = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.user._id, req.body);
  return res.status(200).json(new ApiResponse(200, { user }, 'Profile updated successfully'));
});

module.exports = { getMe, updateMe };
