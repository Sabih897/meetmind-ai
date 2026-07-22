const User = require('./user.model');
const ApiError = require('../../utils/ApiError');

const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

/**
 * Explicit allow-list of updatable fields - protects against a client
 * sending { role: 'admin' } or { password: '...' } in a profile update
 * and silently escalating privileges or bypassing the hashing hook.
 */
const updateUser = async (id, updates) => {
  const allowedFields = ['name', 'email'];
  const filtered = {};
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) filtered[field] = updates[field];
  });

  const user = await User.findByIdAndUpdate(
    id,
    { $set: filtered },
    { new: true, runValidators: true }
  );

  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

module.exports = { getUserById, updateUser };
