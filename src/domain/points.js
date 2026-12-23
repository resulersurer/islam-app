import { addDays, localDay } from './calendar.js';
import { dailyPlan, settingsDefaults } from './planner.js';

export const pointsPerLevel = 100;
const pointsSettings = Object.fromEntries(Object.keys(settingsDefaults).map((key) => [key, true]));

export function summarizePoints(days, today = localDay()) {
  const history = [];
  for (const [date, { checks }] of Object.entries(days)) {
    if (date > today) continue;
    const { prayerList, tasks } = dailyPlan(date, pointsSettings);
    const prayers = prayerList.filter(({ id }) =>
      checks[id] === 'done' || (id === 'jumuah' && checks.noon === 'done'),
    ).length;
    const activities = tasks.filter(({ id }) => checks[id] === 'done').length;
    const points = prayers * 2 + activities * 3;
    if (points) history.push({ date, prayers, activities, points });
  }
  history.sort((a, b) => b.date.localeCompare(a.date));
  const active = new Set(history.map(({ date }) => date));
  let streak = 0;
  for (let date = active.has(today) ? today : addDays(today, -1); active.has(date); date = addDays(date, -1)) streak++;
  const total = history.reduce((sum, day) => sum + day.points, 0);
  return { total, streak, level: Math.floor(total / pointsPerLevel) + 1, history: history.slice(0, 30) };
}
