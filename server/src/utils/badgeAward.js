// server/src/utils/badgeAward.js
const Badge = require('../models/Badge');
const QuizResult = require('../models/QuizResult');
const Submission = require('../models/Submission');
const User = require('../models/User');
const { getActivityDates } = require('./streak');

const DAY_MS = 24 * 60 * 60 * 1000;

const METRIC_BY_CATEGORY = {
  quiz: 'quizzes',
  streak: 'streakDays',
  points: 'ecoPoints',
  challenge: 'challenges',
};

class BadgeAward {
  static async getUserMetrics(userId) {
    const user = await User.findById(userId).select('ecoPoints longestStreak');
    if (!user) return null;

    const [quizzes, challenges] = await Promise.all([
      QuizResult.countDocuments({ userId }),
      Submission.countDocuments({ userId, status: 'approved' }),
    ]);

    return {
      quizzes,
      challenges,
      ecoPoints: user.ecoPoints || 0,
      streakDays: user.longestStreak || 0,
    };
  }

  static getMetricKey(badge) {
    return badge.metric || METRIC_BY_CATEGORY[badge.category] || 'ecoPoints';
  }

  static getProgress(badge, metrics = {}) {
    const key = this.getMetricKey(badge);
    const current = metrics[key] || 0;
    const target = badge.milestone || badge.pointsRequired || 0;
    const percent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
    return { current, target, percent };
  }

  static checkBadgeCriteria(badge, metrics = {}) {
    const { current, target } = this.getProgress(badge, metrics);
    return target > 0 && current >= target;
  }

  static async checkAndAwardBadges(userId) {
    const user = await User.findById(userId);
    if (!user) return [];

    const metrics = await this.getUserMetrics(userId);
    if (!metrics) return [];

    const badges = await Badge.find({ metric: { $ne: null } });
    const newBadges = [];

    for (const badge of badges) {
      const alreadyEarned = user.badges.some(
        (b) => b.badgeId && b.badgeId.toString() === badge._id.toString()
      );
      if (alreadyEarned) continue;

      if (this.checkBadgeCriteria(badge, metrics)) {
        const earnedAt = await this.getAchievementDate(badge, userId);
        newBadges.push({ badgeId: badge._id, earnedAt });
      }
    }

    return newBadges;
  }

  static async getAchievementDate(badge, userId) {
    const key = this.getMetricKey(badge);
    const target = badge.milestone || badge.pointsRequired || 0;
    if (target <= 0) return new Date();

    if (key === 'quizzes') {
      const doc = await QuizResult.find({ userId })
        .sort({ completedAt: 1 }).skip(target - 1).limit(1).select('completedAt').lean();
      return doc[0]?.completedAt || new Date();
    }

    if (key === 'challenges') {
      const doc = await Submission.find({ userId, status: 'approved' })
        .sort({ createdAt: 1 }).skip(target - 1).limit(1).select('createdAt').lean();
      return doc[0]?.createdAt || new Date();
    }

    if (key === 'streakDays') {
      const dates = await getActivityDates(userId);
      const day = this.findStreakMilestoneDate(dates, target);
      return day ? new Date(`${day}T00:00:00.000Z`) : new Date();
    }

    if (key === 'ecoPoints') {
      const [quizzes, submissions] = await Promise.all([
        QuizResult.find({ userId }).select('completedAt ecoPointsEarned').lean(),
        Submission.find({ userId, status: 'approved' }).select('createdAt pointsAwarded').lean(),
      ]);
      const events = [
        ...quizzes.map((q) => ({ date: q.completedAt, points: q.ecoPointsEarned || 0 })),
        ...submissions.map((s) => ({ date: s.createdAt, points: s.pointsAwarded || 0 })),
      ].filter((e) => e.date).sort((a, b) => new Date(a.date) - new Date(b.date));

      let cumulative = 0;
      for (const event of events) {
        cumulative += event.points;
        if (cumulative >= target) return event.date;
      }
      return new Date();
    }

    return new Date();
  }

  static findStreakMilestoneDate(dates, target) {
    const sorted = [...dates].sort();
    let run = 0;
    let prev = null;
    for (const day of sorted) {
      const continuous =
        prev && new Date(`${day}T00:00:00.000Z`) - new Date(`${prev}T00:00:00.000Z`) === DAY_MS;
      run = continuous ? run + 1 : 1;
      if (run >= target) return day;
      prev = day;
    }
    return null;
  }
}

module.exports = BadgeAward;