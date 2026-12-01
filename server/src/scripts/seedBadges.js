const mongoose = require('mongoose');
const Badge = require('../models/Badge');
require('dotenv').config();

const badgeData = [
  {
    name: 'Quiz Beginner',
    description: 'Completed your first eco-quiz',
    icon: 'award',
    color: 'green',
    requirement: 'Complete 1 quiz',
    category: 'quiz',
    milestone: 1,
    metric: 'quizzes',
    pointsRequired: 0
  },
  {
    name: 'Quiz Master',
    description: 'Completed 10 eco-quizzes',
    icon: 'trophy',
    color: 'yellow',
    requirement: 'Complete 10 quizzes',
    category: 'quiz',
    milestone: 10,
    metric: 'quizzes',
    pointsRequired: 0
  },
  {
    name: 'Quiz Expert',
    description: 'Completed 25 eco-quizzes',
    icon: 'trophy',
    color: 'purple',
    requirement: 'Complete 25 quizzes',
    category: 'quiz',
    milestone: 25,
    metric: 'quizzes',
    pointsRequired: 0
  },
  {
    name: 'Week Warrior',
    description: 'Stayed active for 7 consecutive days',
    icon: 'flame',
    color: 'orange',
    requirement: 'Stay active for 7 consecutive days',
    category: 'streak',
    milestone: 7,
    metric: 'streakDays',
    pointsRequired: 0
  },
  {
    name: '15-Day Streak',
    description: 'Stayed active for 15 consecutive days',
    icon: 'flame',
    color: 'orange',
    requirement: 'Stay active for 15 consecutive days',
    category: 'streak',
    milestone: 15,
    metric: 'streakDays',
    pointsRequired: 0
  },
  {
    name: 'Consistency Champion',
    description: 'Stayed active for 30 consecutive days',
    icon: 'flame',
    color: 'red',
    requirement: 'Stay active for 30 consecutive days',
    category: 'streak',
    milestone: 30,
    metric: 'streakDays',
    pointsRequired: 0
  },
  {
    name: '90-Day Streak',
    description: 'Stayed active for 90 consecutive days',
    icon: 'flame',
    color: 'purple',
    requirement: 'Stay active for 90 consecutive days',
    category: 'streak',
    milestone: 90,
    metric: 'streakDays',
    pointsRequired: 0
  },
  {
    name: 'Year-Round Champion',
    description: 'Stayed active for 365 consecutive days',
    icon: 'trophy',
    color: 'yellow',
    requirement: 'Stay active for 365 consecutive days',
    category: 'streak',
    milestone: 365,
    metric: 'streakDays',
    pointsRequired: 0
  },
  {
    name: 'Point Collector',
    description: 'Earned 100 eco-points',
    icon: 'award',
    color: 'green',
    requirement: 'Earn 100 eco-points',
    category: 'points',
    milestone: 100,
    metric: 'ecoPoints',
    pointsRequired: 100
  },
  {
    name: 'Green Achiever',
    description: 'Earned 500 eco-points',
    icon: 'shield',
    color: 'emerald',
    requirement: 'Earn 500 eco-points',
    category: 'points',
    milestone: 500,
    metric: 'ecoPoints',
    pointsRequired: 500
  },
  {
    name: 'Eco Warrior',
    description: 'Earned 1000 eco-points',
    icon: 'trophy',
    color: 'yellow',
    requirement: 'Earn 1000 eco-points',
    category: 'points',
    milestone: 1000,
    metric: 'ecoPoints',
    pointsRequired: 1000
  },
  {
    name: 'First Step',
    description: 'Completed your first eco-challenge',
    icon: 'award',
    color: 'green',
    requirement: 'Complete 1 challenge',
    category: 'challenge',
    milestone: 1,
    metric: 'challenges',
    pointsRequired: 0
  },
  {
    name: 'Eco Activist',
    description: 'Completed 5 eco-challenges',
    icon: 'shield',
    color: 'blue',
    requirement: 'Complete 5 challenges',
    category: 'challenge',
    milestone: 5,
    metric: 'challenges',
    pointsRequired: 0
  },
  {
    name: 'Challenge Champion',
    description: 'Completed 25 eco-challenges',
    icon: 'trophy',
    color: 'purple',
    requirement: 'Complete 25 challenges',
    category: 'challenge',
    milestone: 25,
    metric: 'challenges',
    pointsRequired: 0
  }
];

const seedBadges = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    for (const data of badgeData) {
      await Badge.findOneAndUpdate(
        { name: data.name },
        data,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      console.log(`Upserted badge: ${data.name}`);
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error seeding badges:', error);
    process.exit(1);
  }
};

seedBadges();