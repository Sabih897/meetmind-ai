const express = require('express');
const searchController = require('./search.controller');
const { searchValidation } = require('./search.validation');
const validateRequest = require('../../middlewares/validateRequest');
const { protect } = require('../../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', searchValidation, validateRequest, searchController.search);

module.exports = router;
