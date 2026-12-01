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
    pointsRequired: 0
  },
  {
    name: 'Quiz Explorer',
    description: 'Completed 5 eco-quizzes',
    icon: 'award',
    color: 'blue',
    requirement: 'Complete 5 quizzes',
    category: 'quiz',
    milestone: 5,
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
    pointsRequired: 0
  },
  {
    name: 'Quiz Champion',
    description: 'Completed 25 eco-quizzes',
    icon: 'trophy',
    color: 'purple',
    requirement: 'Complete 25 quizzes',
    category: 'quiz',
    milestone: 25,
    pointsRequired: 0
  },
  {
    name: 'Sharp Shooter',
    description: 'Scored 100% on a quiz',
    icon: 'award',
    color: 'emerald',
    requirement: 'Score 100% on 1 quiz',
    category: 'quiz',
    milestone: 1,
    pointsRequired: 0
  },
  {
    name: 'Quiz Perfectionist',
    description: 'Scored 100% on 3 quizzes',
    icon: 'shield',
    color: 'purple',
    requirement: 'Score 100% on 3 quizzes',
    category: 'quiz',
    milestone: 3,
    pointsRequired: 0
  },
  {
    name: 'Streak Starter',
    description: 'Kept a 3-day learning streak',
    icon: 'flame',
    color: 'orange',
    requirement: 'Reach a 3-day streak',
    category: 'streak',
    milestone: 3,
    pointsRequired: 0
  },
  {
    name: 'Streak Master',
    description: 'Kept a 7-day learning streak',
    icon: 'flame',
    color: 'red',
    requirement: 'Reach a 7-day streak',
    category: 'streak',
    milestone: 7,
    pointsRequired: 0
  },
  {
    name: 'Streak Legend',
    description: 'Kept a 30-day learning streak',
    icon: 'flame',
    color: 'purple',
    requirement: 'Reach a 30-day streak',
    category: 'streak',
    milestone: 30,
    pointsRequired: 0
  },
  {
    name: 'Eco Warrior',
    description: 'Earned 1000 eco-points',
    icon: 'shield',
    color: 'emerald',
    requirement: 'Earn 1000 eco-points',
    category: 'points',
    milestone: 1000,
    pointsRequired: 1000
  },
  {
    name: 'Green Guardian',
    description: 'Earned 5000 eco-points',
    icon: 'shield',
    color: 'green',
    requirement: 'Earn 5000 eco-points',
    category: 'points',
    milestone: 5000,
    pointsRequired: 5000
  },
  {
    name: 'Planet Protector',
    description: 'Earned 10000 eco-points',
    icon: 'trophy',
    color: 'yellow',
    requirement: 'Earn 10000 eco-points',
    category: 'points',
    milestone: 10000,
    pointsRequired: 10000
  },
  {
    name: 'First Step',
    description: 'Completed your first eco-challenge',
    icon: 'award',
    color: 'green',
    requirement: 'Complete 1 challenge',
    category: 'challenge',
    milestone: 1,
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