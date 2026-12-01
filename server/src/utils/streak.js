const QuizResult = require('../models/QuizResult');
const Submission = require('../models/Submission');

const MILESTONES = { 3: 20, 7: 50, 30: 200 };

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const daysBetween = (from, to) => {
  const ms = startOfDay(to) - startOfDay(from);
  return Math.round(ms / (24 * 60 * 60 * 1000));
};

const isoDay = (date) => startOfDay(date).toISOString().slice(0, 10);

const computeCurrentStreak = (activityDates) => {
  const set = new Set(activityDates);
  const today = startOfDay(new Date());

  let cursor;
  if (set.has(isoDay(today))) {
    cursor = new Date(today);
  } else {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (!set.has(isoDay(yesterday))) return 0;
    cursor = yesterday;
  }

  let count = 0;
  while (set.has(isoDay(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
};

const updateStreak = async (user) => {
  const activityDates = await getActivityDates(user._id);
  const previous = user.streak || 0;
  const streak = computeCurrentStreak(activityDates);

  let bonusAwarded = 0;
  if (MILESTONES[streak] && streak > previous) {
    bonusAwarded = MILESTONES[streak];
    user.ecoPoints = (user.ecoPoints || 0) + bonusAwarded;
    user.level = Math.floor(user.ecoPoints / 200) + 1;
  }

  user.streak = streak;
  if (streak > (user.longestStreak || 0)) {
    user.longestStreak = streak;
  }
  user.lastActive = new Date();
  await user.save();

  return { streak, bonusAwarded };
};

const getActivityDates = async (userId) => {
  const [quizzes, submissions] = await Promise.all([
    QuizResult.find({ userId }).select('completedAt').lean(),
    Submission.find({ userId }).select('createdAt').lean()
  ]);

  const set = new Set();
  [...quizzes.map((q) => q.completedAt), ...submissions.map((s) => s.createdAt)]
    .filter(Boolean)
    .forEach((d) => set.add(startOfDay(d).toISOString().slice(0, 10)));

  return [...set].sort();
};

module.exports = { updateStreak, computeCurrentStreak, getActivityDates, MILESTONES, daysBetween };
