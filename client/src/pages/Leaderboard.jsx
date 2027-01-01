import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getProfileImageSrc } from '../utils/avatar';

const Leaderboard = () => {
  const { user } = useAuth();
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = useCallback(async () => {
    try {
      const response = await api.get('/users/leaderboard');
      setLeaderboardData(response.data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      setLeaderboardData([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchLeaderboard();
    
    // Set up real-time updates
    const interval = setInterval(fetchLeaderboard, 10000); // Refresh every 10 seconds
    
    return () => clearInterval(interval);
  }, [user, fetchLeaderboard]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Trophy className="w-8 h-8 text-yellow-600" />
          <h1 className="text-3xl font-bold text-gray-800">Leaderboard</h1>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="animate-pulse">
              <Trophy className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading leaderboard...</p>
            </div>
          </div>
        )}

        {/* Podium View */}
        {!loading && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-8">Top 3 Podium</h2>
            
            {leaderboardData.length >= 3 ? (
              <div className="flex items-end justify-center gap-8 mb-12">
                {/* 2nd Place */}
                <div className="flex flex-col items-center">
                  <div className="relative mb-4">
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                      <div className="bg-gray-300 rounded-full p-2">
                        <Trophy className="w-6 h-6 text-[#374151]" />
                      </div>
                    </div>
                    <Link to={`/users/${leaderboardData[1]?._id}`} className="block">
                      <img
                        src={getProfileImageSrc(leaderboardData[1])}
                        alt={leaderboardData[1]?.name || 'User'}
                        className="w-24 h-24 rounded-full border-4 border-gray-300 object-cover"
                        onError={(e) => {
                          e.currentTarget.src = getProfileImageSrc({ name: leaderboardData[1]?.name || 'User' });
                        }}
                      />
                    </Link>
                  </div>
                  <p className="font-bold text-gray-800 mb-1">{leaderboardData[1]?.name || 'User'}</p>
                  <p className="text-green-600 font-semibold mb-4">{leaderboardData[1]?.ecoPoints || 0}</p>
                  <div className="bg-gray-200 rounded-t-lg px-8 py-6 text-center">
                    <p className="text-4xl font-bold text-gray-600">2</p>
                  </div>
                </div>

                {/* 1st Place */}
                <div className="flex flex-col items-center -mt-8">
                  <div className="relative mb-4">
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <div className="bg-yellow-400 rounded-full p-2">
                        <Trophy className="w-6 h-6 text-[#713f12]" />
                      </div>
                    </div>
                    <Link to={`/users/${leaderboardData[0]?._id}`} className="block">
                    <img
                      src={getProfileImageSrc(leaderboardData[0])}
                      alt={leaderboardData[0]?.name || 'Winner'}
                      className="w-32 h-32 rounded-full border-4 border-yellow-400 object-cover"
                      onError={(e) => {
                        e.currentTarget.src = getProfileImageSrc({ name: leaderboardData[0]?.name || 'Winner' });
                      }}
                    />
                    </Link>
                  </div>
                  <p className="font-bold text-gray-800 mb-1">{leaderboardData[0]?.name || 'Winner'}</p>
                  <p className="text-green-600 font-semibold mb-4">{leaderboardData[0]?.ecoPoints || 0}</p>
                  <div className="bg-gradient-to-b from-yellow-200 to-yellow-300 rounded-t-lg px-8 py-8 text-center">
                    <p className="text-5xl font-bold text-yellow-700">1</p>
                  </div>
                </div>

                {/* 3rd Place */}
                <div className="flex flex-col items-center">
                  <div className="relative mb-4">
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                      <div className="bg-orange-300 rounded-full p-2">
                        <Trophy className="w-6 h-6 text-[#7c2d12]" />
                      </div>
                    </div>
                    <Link to={`/users/${leaderboardData[2]?._id}`} className="block">
                      <img
                        src={getProfileImageSrc(leaderboardData[2])}
                        alt={leaderboardData[2]?.name || 'User'}
                        className="w-24 h-24 rounded-full border-4 border-orange-300 object-cover"
                        onError={(e) => {
                          e.currentTarget.src = getProfileImageSrc({ name: leaderboardData[2]?.name || 'User' });
                        }}
                      />
                    </Link>
                  </div>
                  <p className="font-bold text-gray-800 mb-1">{leaderboardData[2]?.name || 'User'}</p>
                  <p className="text-green-600 font-semibold mb-4">{leaderboardData[2]?.ecoPoints || 0}</p>
                  <div className="bg-orange-200 rounded-t-lg px-8 py-4 text-center">
                    <p className="text-3xl font-bold text-orange-600">3</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-600 py-8">
                <p>Not enough users for podium display</p>
              </div>
            )}
          </div>
        )}

        {/* Table View */}
        {!loading && leaderboardData.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-green-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Rank</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Player</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Level</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Badges</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Eco-Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {leaderboardData.slice(3).map((user, index) => (
                    <tr key={user.rank} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-full">
                          <span className="font-bold text-green-700">{user.rank}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Link to={`/users/${user._id}`} className="flex items-center gap-3 group">
                          <img
                            src={getProfileImageSrc(user)}
                            alt={user.name}
                            className="w-10 h-10 rounded-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = getProfileImageSrc({ name: user.name });
                            }}
                          />
                          <span className="font-medium text-gray-800 group-hover:text-green-600 transition-colors">{user.name}</span>
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                          Lvl {user.level}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                          {user.badges}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-green-600">{user.ecoPoints}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Leaderboard;
