import React, { useState, useEffect } from 'react';
import { Award, Lock, CheckCircle, Target, Flame, Leaf, Trophy } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

const ICON_MAP = { award: Award, trophy: Trophy, shield: Award, flame: Flame, default: Award };

const COLOR_MAP = {
  green: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
  emerald: { bg: 'bg-emerald-100', text: 'text-emerald-600', border: 'border-emerald-200' },
  yellow: { bg: 'bg-yellow-100', text: 'text-yellow-600', border: 'border-yellow-200' },
  orange: { bg: 'bg-orange-100', text: 'text-orange-600', border: 'border-orange-200' },
  red: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200' },
  blue: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-600', border: 'border-purple-200' },
};

const CATEGORY_META = {
  quiz: { label: 'Quizzes', icon: Award },
  streak: { label: 'Streaks', icon: Flame },
  points: { label: 'Eco-points', icon: Leaf },
  challenge: { label: 'Challenges', icon: Target },
  general: { label: 'General', icon: Award },
  recycling: { label: 'Recycling', icon: Leaf },
  water: { label: 'Water', icon: Leaf },
  energy: { label: 'Energy', icon: Leaf },
  planting: { label: 'Planting', icon: Leaf },
};

const CATEGORY_ORDER = ['quiz', 'streak', 'points', 'challenge', 'recycling', 'water', 'energy', 'planting', 'general'];

const Badges = () => {
  const [earned, setEarned] = useState([]);
  const [allBadges, setAllBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        const [earnedRes, allRes] = await Promise.all([
          api.get('/users/badges'),
          api.get('/users/badges/all')
        ]);
        setEarned(earnedRes.data || []);
        setAllBadges(allRes.data || []);
      } catch (error) {
        console.error('Error fetching badges:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBadges();
  }, []);

  const earnedMap = new Map(earned.map((b) => [b._id, b]));

  const grouped = allBadges.reduce((acc, badge) => {
    const cat = badge.category || 'general';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(badge);
    return acc;
  }, {});

  const orderedCategories = CATEGORY_ORDER.filter((c) => grouped[c]?.length);

  const renderBadgeCard = (badge) => {
    const isUnlocked = earnedMap.has(badge._id);
    const earnedBadge = earnedMap.get(badge._id);
    const Icon = isUnlocked ? (ICON_MAP[badge.icon] || ICON_MAP.default) : Lock;
    const colors = COLOR_MAP[badge.color] || COLOR_MAP.green;

    return (
      <div
        key={badge._id}
        className={`rounded-xl shadow-lg p-6 border-2 transition-all ${
          isUnlocked ? `bg-white ${colors.border}` : 'bg-gray-100 border-gray-300 opacity-60'
        }`}
      >
        <div className="flex items-center justify-center mb-4 relative">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center ${isUnlocked ? colors.bg : 'bg-gray-200'}`}>
            <Icon className={`w-10 h-10 ${isUnlocked ? colors.text : 'text-gray-400'}`} />
          </div>
          {isUnlocked && (
            <CheckCircle className="w-6 h-6 text-green-500 absolute -bottom-1 right-[calc(50%-2.75rem)] bg-white rounded-full" />
          )}
        </div>
        <h3 className={`font-bold text-center mb-2 ${isUnlocked ? 'text-gray-800' : 'text-gray-600'}`}>
          {badge.name}
        </h3>
        <p className={`text-sm text-center mb-3 ${isUnlocked ? 'text-gray-600' : 'text-gray-500'}`}>
          {badge.description}
        </p>
        {isUnlocked ? (
          <span className="flex items-center justify-center gap-1 text-xs font-medium text-green-600">
            <CheckCircle className="w-4 h-4" />
            Unlocked {earnedBadge?.earnedAt ? `on ${new Date(earnedBadge.earnedAt).toLocaleDateString()}` : ''}
          </span>
        ) : (
          <p className="text-gray-400 text-xs text-center font-medium">{badge.requirement}</p>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Award className="w-8 h-8 text-green-600" />
          <h1 className="text-3xl font-bold text-gray-800">Your Badges</h1>
          <span className="ml-auto text-sm font-medium text-gray-600">
            {earned.length}/{allBadges.length} unlocked
          </span>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : orderedCategories.length === 0 ? (
          <p className="text-gray-500">No badges available yet.</p>
        ) : (
          <div className="space-y-12">
            {orderedCategories.map((cat) => {
              const meta = CATEGORY_META[cat] || CATEGORY_META.general;
              const CatIcon = meta.icon;
              const badges = [...grouped[cat]].sort((a, b) => (a.milestone || 0) - (b.milestone || 0));
              const unlockedCount = badges.filter((b) => earnedMap.has(b._id)).length;

              return (
                <div key={cat}>
                  <div className="flex items-center gap-2 mb-6">
                    <CatIcon className="w-6 h-6 text-green-600" />
                    <h2 className="text-2xl font-bold text-gray-800">{meta.label}</h2>
                    <span className="text-sm text-gray-500 font-medium">
                      {unlockedCount}/{badges.length} unlocked
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {badges.map(renderBadgeCard)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Badges;