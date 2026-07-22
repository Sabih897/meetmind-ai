const express = require('express');
const authRoutes = require('../modules/auth/auth.routes');
const userRoutes = require('../modules/users/user.routes');
const meetingRoutes = require('../modules/meetings/meeting.routes');
const chatRoutes = require('../modules/chat/chat.routes');
const exportRoutes = require('../modules/export/export.routes');
const searchRoutes = require('../modules/search/search.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/meetings', meetingRoutes);
router.use('/chat', chatRoutes);
router.use('/export', exportRoutes);
router.use('/search', searchRoutes);

module.exports = router;
