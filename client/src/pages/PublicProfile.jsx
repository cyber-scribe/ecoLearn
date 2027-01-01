import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, GraduationCap, Flame, Award, Sparkles, Trophy, Leaf, CheckCircle } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getProfileImageSrc, getAvatarFallbackUrl } from '../utils/avatar';

const ICON_MAP = { award: Award, trophy: Trophy, shield: Award, flame: Flame, leaf: Leaf, default: Award };

const COLOR_MAP = {
  green: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
  emerald: { bg: 'bg-emerald-100', text: 'text-emerald-600', border: 'border-emerald-200' },
  yellow: { bg: 'bg-yellow-100', text: 'text-yellow-600', border: 'border-yellow-200' },
  orange: { bg: 'bg-orange-100', text: 'text-orange-600', border: 'border-orange-200' },
  red: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200' },
  blue: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-600', border: 'border-purple-200' },
};

const PublicProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      try {
        const { data } = await api.get(`/users/${id}`);
        if (active) setProfile(data);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProfile();
    return () => { active = false; };
  }, [id]);

  const isSelf = user && profile && String(user._id) === String(profile._id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/leaderboard"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Leaderboard
        </Link>

        {loading && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center animate-pulse">
            <p className="text-gray-600">Loading profile...</p>
          </div>
        )}

        {!loading && notFound && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <p className="text-gray-700 font-medium">User not found</p>
          </div>
        )}

        {!loading && error && !notFound && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <p className="text-gray-700 font-medium">Something went wrong loading this profile.</p>
            <p className="text-sm text-gray-500 mt-2">Please try again later.</p>
          </div>
        )}

        {!loading && profile && (
          <>
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <img
                  src={getProfileImageSrc(profile)}
                  alt={profile.name}
                  className="w-28 h-28 rounded-full object-cover border-4 border-green-100"
                  onError={(e) => { e.currentTarget.src = getAvatarFallbackUrl(profile.name); }}
                />
                <div className="text-center sm:text-left flex-1">
                  <h1 className="text-3xl font-bold text-gray-800">{profile.name}</h1>
                  {isSelf && (
                    <Link to="/profile" className="text-sm text-green-600 hover:underline">
                      This is you — edit your profile
                    </Link>
                  )}
                  {profile.bio && <p className="text-gray-600 mt-3">{profile.bio}</p>}

                  <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-4 text-sm text-gray-600">
                    {profile.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />{profile.location}
                      </span>
                    )}
                    {profile.school && (
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-4 h-4" />{profile.school}
                        {profile.grade ? ` · ${profile.grade}` : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 mt-8 pt-8 border-t">
                <div className="text-center">
                  <Sparkles className="w-5 h-5 text-green-600 mx-auto mb-1" />
                  <p className="text-3xl font-bold text-green-600">{profile.ecoPoints}</p>
                  <p className="text-gray-600 text-sm mt-1">EcoPoints</p>
                </div>
                <div className="text-center">
                  <Flame className="w-5 h-5 text-green-600 mx-auto mb-1" />
                  <p className="text-3xl font-bold text-green-600">{profile.streak}</p>
                  <p className="text-gray-600 text-sm mt-1">Day Streak</p>
                </div>
                <div className="text-center">
                  <Award className="w-5 h-5 text-green-600 mx-auto mb-1" />
                  <p className="text-3xl font-bold text-green-600">{(profile.badges || []).length}</p>
                  <p className="text-gray-600 text-sm mt-1">Badges</p>
                </div>
              </div>
            </div>

            {(profile.badges || []).length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl p-8 mt-6">
                <h2 className="text-xl font-bold text-gray-800 mb-6">Badges</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                  {profile.badges.map((badge) => {
                    const Icon = ICON_MAP[badge.icon] || ICON_MAP.default;
                    const colors = COLOR_MAP[badge.color] || COLOR_MAP.green;
                    return (
                      <div
                        key={badge._id}
                        className={`rounded-2xl shadow-lg p-6 border-2 flex flex-col items-center bg-white ${colors.border}`}
                      >
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${colors.bg}`}>
                          <Icon className={`w-10 h-10 ${colors.text}`} />
                        </div>
                        <h3 className="font-bold text-center mb-2 text-gray-800">{badge.name}</h3>
                        <p className="text-sm text-center mb-3 flex-grow text-gray-600">{badge.description}</p>
                        <span className="flex items-center justify-center gap-1 text-xs font-semibold text-green-600">
                          <CheckCircle className="w-4 h-4" /> Unlocked
                        </span>
                        <p className="text-gray-400 text-xs text-center mt-1">
                          Earned on {badge.earnedAt ? new Date(badge.earnedAt).toLocaleDateString('en-US', { timeZone: 'UTC' }) : '—'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PublicProfile;
