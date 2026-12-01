import React, { useState, useEffect, useRef } from 'react';
import { Award, Lock, CheckCircle, Flame, Leaf, Trophy, Target, Sparkles } from 'lucide-react';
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
  quiz: { label: 'Quiz Badges', icon: Award },
  streak: { label: 'Streak Badges', icon: Flame },
  points: { label: 'Eco-Points Badges', icon: Leaf },
  challenge: { label: 'Challenge Badges', icon: Target },
};

const CATEGORY_ORDER = ['quiz', 'streak', 'points', 'challenge'];

const Badges = () => {
  const [earned, setEarned] = useState([]);
  const [allBadges, setAllBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [celebration, setCelebration] = useState(null);
  const prevUnlocked = useRef(null);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        const [earnedRes, allRes] = await Promise.all([
          api.get('/users/badges'),
          api.get('/users/badges/all')
        ]);
        const earnedList = earnedRes.data || [];
        const all = allRes.data || [];
        setEarned(earnedList);
        setAllBadges(all);

        const unlockedCount = all.filter((b) => b.unlocked).length;
        if (prevUnlocked.current !== null && unlockedCount > prevUnlocked.current) {
          const newest = [...earnedList].sort(
            (a, b) => new Date(b.earnedAt || 0) - new Date(a.earnedAt || 0)
          )[0];
          setCelebration(newest?.name || 'New badge');
          setTimeout(() => setCelebration(null), 4000);
        }
        prevUnlocked.current = unlockedCount;
      } catch (error) {
        console.error('Error fetching badges:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBadges();
    const interval = setInterval(fetchBadges, 15000);
    return () => clearInterval(interval);
  }, []);

  const earnedMap = new Map(earned.map((b) => [b._id, b]));

  const grouped = allBadges.reduce((acc, badge) => {
    const cat = CATEGORY_META[badge.category] ? badge.category : 'challenge';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(badge);
    return acc;
  }, {});

  const totalUnlocked = allBadges.filter((b) => b.unlocked).length;
  const orderedCategories = CATEGORY_ORDER.filter((c) => grouped[c]?.length);

  const renderBadgeCard = (badge) => {
    const earnedBadge = earnedMap.get(badge._id);
    const isUnlocked = badge.unlocked || earnedMap.has(badge._id);
    const Icon = isUnlocked ? (ICON_MAP[badge.icon] || ICON_MAP.default) : Lock;
    const colors = COLOR_MAP[badge.color] || COLOR_MAP.green;
    const progress = badge.progress || { current: 0, target: badge.milestone || 0, percent: 0 };

    return (
      <div
        key={badge._id}
        className={`rounded-2xl shadow-lg p-6 border-2 flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
          isUnlocked ? `bg-white ${colors.border}` : 'bg-gray-100 border-gray-300'
        }`}
      >
        <div className="flex items-center justify-center mb-4 relative">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center ${isUnlocked ? colors.bg : 'bg-gray-200'}`}>
            <Icon className={`w-10 h-10 ${isUnlocked ? colors.text : 'text-gray-400'}`} />
          </div>
          {isUnlocked && (
            <CheckCircle className="w-6 h-6 text-green-500 absolute -bottom-1 bg-white rounded-full" style={{ right: 'calc(50% - 2.75rem)' }} />
          )}
        </div>
        <h3 className={`font-bold text-center mb-2 ${isUnlocked ? 'text-gray-800' : 'text-gray-600'}`}>
          {badge.name}
        </h3>
        <p className={`text-sm text-center mb-3 flex-grow ${isUnlocked ? 'text-gray-600' : 'text-gray-500'}`}>
          {badge.description}
        </p>

        {isUnlocked ? (
          <>
            <span className="flex items-center justify-center gap-1 text-xs font-semibold text-green-600 mb-2">
              <CheckCircle className="w-4 h-4" /> Unlocked
            </span>
            <p className="text-gray-400 text-xs text-center">
              Earned on {earnedBadge?.earnedAt ? new Date(earnedBadge.earnedAt).toLocaleDateString('en-US', { timeZone: 'UTC' }) : '—'}
            </p>
          </>
        ) : (
          <>
            <p className="text-gray-500 text-xs text-center font-medium mb-3">{badge.requirement}</p>
            {progress.target > 0 && (
              <>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span className="font-semibold">
                    {progress.current}/{progress.target}
                  </span>
                </div>
                <div className="w-full bg-gray-300 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {celebration && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-bounce">
            <div className="bg-green-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3">
              <Sparkles className="w-6 h-6 animate-pulse" />
              <div>
                <p className="font-bold">Achievement Unlocked!</p>
                <p className="text-sm text-green-100">{celebration}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 mb-8">
          <Award className="w-8 h-8 text-green-600" />
          <h1 className="text-3xl font-bold text-gray-800">Your Badges</h1>
          <span className="ml-auto text-sm font-semibold text-gray-700 bg-white rounded-full px-4 py-2 shadow">
            {totalUnlocked}/{allBadges.length} unlocked
          </span>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : orderedCategories.length === 0 ? (
          <p className="text-gray-500">No badges available yet.</p>
        ) : (
          <div className="space-y-12">
            {orderedCategories.map((cat) => {
              const meta = CATEGORY_META[cat];
              const CatIcon = meta.icon;
              const badges = [...grouped[cat]].sort((a, b) => (a.milestone || 0) - (b.milestone || 0));
              const unlockedCount = badges.filter((b) => b.unlocked || earnedMap.has(b._id)).length;

              return (
                <div key={cat}>
                  <div className="flex items-center gap-2 mb-6">
                    <CatIcon className="w-6 h-6 text-green-600" />
                    <h2 className="text-2xl font-bold text-gray-800">{meta.label}</h2>
                    <span className="text-sm text-gray-500 font-medium bg-white rounded-full px-3 py-1 shadow-sm">
                      {unlockedCount}/{badges.length} unlocked
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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