import React, { useEffect, useState } from 'react';
import { X, Flame } from 'lucide-react';
import api from '../../services/api';

const StreakCalendar = ({ onClose }) => {
  const [data, setData] = useState({ streak: 0, longestStreak: 0, activityDates: [] });
  const [selectedYear, setSelectedYear] = useState(new Date().getUTCFullYear());

  useEffect(() => {
    api.get('/users/streak')
      .then((res) => setData(res.data))
      .catch(() => {});
  }, []);

  const active = new Set(data.activityDates);
  const counts = data.activityCounts || {};

  const countFor = (d) => {
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
    return counts[key] || (active.has(key) ? 1 : 0);
  };

  const shadeClass = (n) => {
    if (n >= 4) return 'bg-green-700';
    if (n === 3) return 'bg-green-600';
    if (n === 2) return 'bg-green-500';
    if (n === 1) return 'bg-green-300';
    return 'bg-gray-200';
  };

  const currentYear = new Date().getUTCFullYear();

  const years = [];
  for (let y = currentYear; y >= currentYear - 4; y--) {
    years.push(y);
  }

  const monthLabel = (d) => d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const fullLabel = (d) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

  const columns = [];
  for (let m = 0; m < 12; m++) {
    if (m > 0) columns.push({ spacer: true, key: `gap-${m}` });

    const firstWeekday = new Date(Date.UTC(selectedYear, m, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(selectedYear, m + 1, 0)).getUTCDate();

    const slots = [];
    for (let i = 0; i < firstWeekday; i++) slots.push(null);
    for (let d = 1; d <= daysInMonth; d++) slots.push(new Date(Date.UTC(selectedYear, m, d)));
    while (slots.length % 7 !== 0) slots.push(null);

    for (let i = 0; i < slots.length / 7; i++) {
      columns.push({
        key: `${selectedYear}-${m}-${i}`,
        label: i === 0 ? monthLabel(new Date(Date.UTC(selectedYear, m, 1))) : '',
        cells: slots.slice(i * 7, i * 7 + 7)
      });
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl p-6 max-w-4xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Flame className="w-6 h-6 text-orange-500" />
            <h2 className="text-xl font-bold text-gray-800">Learning Streak</h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-8 mb-6">
          <div>
            <p className="text-3xl font-bold text-orange-500">{data.streak}</p>
            <p className="text-gray-600 text-sm">Current streak</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-green-600">{data.longestStreak}</p>
            <p className="text-gray-600 text-sm">Longest streak</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-md px-2 py-1"
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <p className="text-xs text-gray-400">
            {monthLabel(new Date(Date.UTC(selectedYear, 0, 1)))} – {monthLabel(new Date(Date.UTC(selectedYear, 11, 31)))}
          </p>
        </div>
        <div className="flex gap-0.5 mb-1">
          {columns.map((col) =>
            col.spacer ? (
              <div key={col.key} className="w-2 flex-none" />
            ) : (
              <div
                key={col.key}
                className="flex-1 min-w-0 text-[10px] leading-4 text-gray-500 whitespace-nowrap overflow-visible"
              >
                {col.label}
              </div>
            )
          )}
        </div>
        <div className="flex gap-0.5">
          {columns.map((col) =>
            col.spacer ? (
              <div key={col.key} className="w-2 flex-none" />
            ) : (
              <div key={col.key} className="flex-1 min-w-0 flex flex-col gap-0.5">
                {col.cells.map((d, di) => (
                  <div key={di} className="relative group aspect-square w-full">
                    {d ? (
                      <>
                        <div
                          className={`w-full h-full rounded-sm ${shadeClass(countFor(d))}`}
                        />
                        <div className="pointer-events-none absolute left-1/2 bottom-full mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-800 px-2 py-1 text-[10px] text-white shadow-lg group-hover:block z-20">
                          {fullLabel(d)} · {countFor(d)} {countFor(d) === 1 ? 'activity' : 'activities'}
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full" />
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        <div className="flex items-center justify-between mt-3">
          <p className="text-xs text-gray-400">
            Each square is a day. Darker green = more activities that day.
          </p>
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-gray-400">Less</span>
            <span className="w-3 h-3 rounded-sm bg-gray-200" />
            <span className="w-3 h-3 rounded-sm bg-green-300" />
            <span className="w-3 h-3 rounded-sm bg-green-500" />
            <span className="w-3 h-3 rounded-sm bg-green-600" />
            <span className="w-3 h-3 rounded-sm bg-green-700" />
            <span className="text-[10px] text-gray-400">More</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreakCalendar;
