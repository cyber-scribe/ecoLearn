const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const userController = require('../controllers/userController');

// Define routes
router.route('/profile')
  .get(protect, userController.getUserProfile)
  .put(protect, userController.updateUserProfile);

router.route('/badges')
  .get(protect, userController.getUserBadges);

router.route('/streak')
  .get(protect, userController.getStreak);

router.route('/badges/all')
  .get(protect, userController.getAllBadges);

router.route('/leaderboard')
  .get(protect, userController.getLeaderboard);

// Public profile by id (must stay after static routes above)
router.route('/:id')
  .get(protect, userController.getPublicProfile);

module.exports = router;