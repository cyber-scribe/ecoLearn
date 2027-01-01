const mongoose = require('mongoose');
const User = require('../models/User');
const Badge = require('../models/Badge');
const BadgeAward = require('../utils/badgeAward');
const { computeCurrentStreak, getActivityDates, getActivityCounts } = require('../utils/streak');
const asyncHandler = require('express-async-handler');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  
  if (user) {
    res.json(user);
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (user) {
    user.name = req.body.name || user.name;
    user.location = req.body.location !== undefined ? req.body.location : user.location;
    user.school = req.body.school !== undefined ? req.body.school : user.school;
    user.grade = req.body.grade !== undefined ? req.body.grade : user.grade;
    user.team = req.body.team !== undefined ? req.body.team : user.team;
    user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
    
    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();
    
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      isAdmin: updatedUser.isAdmin,
      avatar: updatedUser.avatar,
      ecoPoints: updatedUser.ecoPoints,
      level: updatedUser.level,
      badges: updatedUser.badges,
      location: updatedUser.location,
      school: updatedUser.school,
      grade: updatedUser.grade,
      team: updatedUser.team,
      bio: updatedUser.bio,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Get user badges
// @route   GET /api/users/badges
// @access  Private
const getUserBadges = asyncHandler(async (req, res) => {
  // Catch-up: award any badges earned from the user's full past progress
  const awarded = await BadgeAward.checkAndAwardBadges(req.user.id);
  for (const { badgeId, earnedAt } of awarded) {
    await User.updateOne(
      { _id: req.user.id, 'badges.badgeId': { $ne: badgeId } },
      { $push: { badges: { badgeId, earnedAt } } }
    );
  }

  const user = await User.findById(req.user.id)
    .select('badges')
    .populate('badges.badgeId');

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const seen = new Set();
  const unique = (user.badges || []).filter((b) => {
    if (!b.badgeId || !b.badgeId._id) return false;
    const key = b.badgeId._id.toString();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  let changed = unique.length !== (user.badges || []).length;
  for (const entry of unique) {
    const trueDate = await BadgeAward.getAchievementDate(entry.badgeId, req.user.id);
    if (trueDate && (!entry.earnedAt || trueDate < entry.earnedAt)) {
      entry.earnedAt = trueDate;
      changed = true;
    }
  }

  if (changed) {
    user.badges = unique.map((b) => ({ badgeId: b.badgeId._id, earnedAt: b.earnedAt }));
    await user.save();
  }

  res.json(unique.map((b) => ({ ...b.badgeId.toObject(), earnedAt: b.earnedAt })));
});

// @desc    Get all badge definitions
// @route   GET /api/users/badges/all
// @access  Private
const getAllBadges = asyncHandler(async (req, res) => {
  const [badges, metrics] = await Promise.all([
    Badge.find({ metric: { $ne: null } }).sort({ milestone: 1 }),
    BadgeAward.getUserMetrics(req.user.id),
  ]);

  const safeMetrics = metrics || {};
  const enriched = badges.map((badge) => {
    const progress = BadgeAward.getProgress(badge, safeMetrics);
    return {
      ...badge.toObject(),
      progress,
      unlocked: progress.target > 0 && progress.current >= progress.target,
    };
  });

  res.json(enriched);
});

// @desc    Get streak summary + activity calendar
// @route   GET /api/users/streak
// @access  Private
const getStreak = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('streak longestStreak lastActive');
  const activityDates = await getActivityDates(req.user.id);
  const activityCounts = await getActivityCounts(req.user.id);

  res.json({
    streak: computeCurrentStreak(activityDates),
    longestStreak: user.longestStreak || 0,
    activityDates,
    activityCounts,
  });
});

// @desc    Get all users for leaderboard
// @route   GET /api/users/leaderboard
// @access  Private
const getLeaderboard = asyncHandler(async (req, res) => {
  const users = await User.find({})
    .select('name avatar ecoPoints level createdAt')
    .sort({ ecoPoints: -1 })
    .limit(20);
  
  const allBadges = await Badge.find({ metric: { $ne: null } });

  const leaderboard = await Promise.all(
    users.map(async (user, index) => {
      const metrics = await BadgeAward.getUserMetrics(user._id);
      const badgeCount = allBadges.filter((badge) =>
        BadgeAward.checkBadgeCriteria(badge, metrics || {})
      ).length;

      return {
        rank: index + 1,
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
        ecoPoints: user.ecoPoints || 0,
        level: user.level || 1,
        badges: badgeCount,
        joinDate: user.createdAt,
      };
    })
  );

  res.json(leaderboard);
});

// @desc    Get a public user profile by id
// @route   GET /api/users/:id
// @access  Private
const getPublicProfile = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({ message: 'User not found' });
  }

  const [user, allBadges, metrics] = await Promise.all([
    User.findById(req.params.id).select(
      'name avatar ecoPoints level streak longestStreak school grade location team bio createdAt'
    ),
    Badge.find({ metric: { $ne: null } }).sort({ milestone: 1 }),
    BadgeAward.getUserMetrics(req.params.id),
  ]);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const unlocked = allBadges.filter((badge) => BadgeAward.checkBadgeCriteria(badge, metrics || {}));
  const badges = await Promise.all(
    unlocked.map(async (badge) => ({
      ...badge.toObject(),
      earnedAt: await BadgeAward.getAchievementDate(badge, req.params.id),
    }))
  );

  res.json({
    _id: user._id,
    name: user.name,
    avatar: user.avatar,
    ecoPoints: user.ecoPoints || 0,
    level: user.level || 1,
    streak: user.streak || 0,
    longestStreak: user.longestStreak || 0,
    school: user.school || '',
    grade: user.grade || '',
    location: user.location || '',
    team: user.team || '',
    bio: user.bio || '',
    createdAt: user.createdAt,
    badges,
  });
});

module.exports = {
  getStreak,
  getUserProfile,
  updateUserProfile,
  getUserBadges,
  getAllBadges,
  getLeaderboard,
  getPublicProfile,
};
