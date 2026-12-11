const QuizResult = require('../models/QuizResult');
const Submission = require('../models/Submission');

const MILESTONES = { 3: 20, 7: 50, 30: 200 };

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const startOfDay = (date) => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

const daysBetween = (from, to) => {
  const ms = startOfDay(to) - startOfDay(from);
  return Math.round(ms / (24 * 60 * 60 * 1000));
};

const dayKey = (date) =>
  new Date(new Date(date).getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);

const shiftDayKey = (key, days) => {
  const d = new Date(`${key}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const computeCurrentStreak = (activityDates) => {
  const set = new Set(activityDates);
  const today = dayKey(new Date());

  let cursor;
  if (set.has(today)) {
    cursor = today;
  } else {
    const yesterday = shiftDayKey(today, -1);
    if (!set.has(yesterday)) return 0;
    cursor = yesterday;
  }

  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = shiftDayKey(cursor, -1);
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
    Submission.find({ userId, status: 'approved' }).select('createdAt').lean()
  ]);

  const set = new Set();
  [...quizzes.map((q) => q.completedAt), ...submissions.map((s) => s.createdAt)]
    .filter(Boolean)
    .forEach((d) => set.add(dayKey(d)));

  return [...set].sort();
};

const getActivityCounts = async (userId) => {
  const [quizzes, submissions] = await Promise.all([
    QuizResult.find({ userId }).select('completedAt').lean(),
    Submission.find({ userId, status: 'approved' }).select('createdAt').lean()
  ]);

  const counts = {};
  [...quizzes.map((q) => q.completedAt), ...submissions.map((s) => s.createdAt)]
    .filter(Boolean)
    .forEach((d) => {
      const key = dayKey(d);
      counts[key] = (counts[key] || 0) + 1;
    });

  return counts;
};

module.exports = { updateStreak, computeCurrentStreak, getActivityDates, getActivityCounts, MILESTONES, daysBetween };
