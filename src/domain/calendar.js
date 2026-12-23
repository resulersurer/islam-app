import { officialMonths, officialNights, calendarSources } from './diyanet.js';

export const hijriMonths = [
  'Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir',
  'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce',
];
export const weekdayLabels = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
export const minDate = '1900-01-01';
export const maxDate = '2200-12-31';
const dayMs = 86_400_000;
const toDate = (key) => new Date(key + 'T12:00:00Z');
const dateKey = (date) => date.toISOString().slice(0, 10);
const pad = (value) => String(value).padStart(2, '0');

export function localDay(now = new Date()) {
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
}

export function validDay(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(toDate(value).getTime()) && dateKey(toDate(value)) === value &&
    value >= minDate && value <= maxDate;
}

export function addDays(day, amount) {
  return dateKey(new Date(toDate(day).getTime() + amount * dayMs));
}

export function dayDistance(from, to) {
  return (toDate(to) - toDate(from)) / dayMs;
}

export function weekday(day) {
  return toDate(day).getUTCDay();
}

export function weekStart(day) {
  return addDays(day, -((weekday(day) + 6) % 7));
}

export function monthStart(day) {
  return day.slice(0, 7) + '-01';
}

export function addMonths(day, amount) {
  const date = toDate(monthStart(day));
  date.setUTCMonth(date.getUTCMonth() + amount);
  return dateKey(date);
}

const dateFormats = {
  full: { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' },
  date: { day: 'numeric', month: 'long', year: 'numeric' },
  short: { day: 'numeric', month: 'long' },
  month: { month: 'long', year: 'numeric' },
  monthShort: { month: 'short' },
  weekday: { weekday: 'long' },
};
const formatters = Object.fromEntries(Object.entries(dateFormats).map(([key, options]) => [
  key, new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC', ...options }),
]));

export function formatDay(day, format = 'full') {
  return formatters[format].format(toDate(day));
}

const civil = new Intl.DateTimeFormat('en-US-u-ca-islamic-civil-nu-latn', {
  timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric',
});
const knownStarts = Object.entries(officialMonths).flatMap(([year, dates]) =>
  dates.flatMap((start, index) => start ? [{ start, year: Number(year), month: index + 1 }] : []),
).sort((a, b) => a.start.localeCompare(b.start));

export function hijriDay(day) {
  let low = 0;
  let high = knownStarts.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (knownStarts[middle].start <= day) low = middle + 1;
    else high = middle;
  }
  const current = knownStarts[low - 1];
  const next = knownStarts[low];
  if (current && (current.start === day || (next && dayDistance(current.start, next.start) <= 30))) {
    return { ...current, day: dayDistance(current.start, day) + 1, official: true };
  }
  const parts = civil.formatToParts(toDate(day));
  const number = (name) => Number(parts.find((part) => part.type === name).value);
  const dayOfMonth = number('day');
  return { year: number('year'), month: number('month'), day: dayOfMonth, start: addDays(day, 1 - dayOfMonth), official: false };
}

export function formatHijri(day, includeYear = true) {
  const h = hijriDay(day);
  return [h.day, hijriMonths[h.month - 1], includeYear ? h.year : null].filter(Boolean).join(' ');
}

export const eventCategories = {
  season: 'Hicrî dönem',
  night: 'Mübarek gece',
  feast: 'Bayram',
  special: 'Özel gün',
};

const events = {
  newYear: ['Hicrî Yılbaşı', 'season', 'Muharrem ayı ve yeni hicrî yıl başlar. Geçen yılı değerlendirip yeni bir niyet belirleyebilirsin.'],
  ashura: ['Aşure Günü', 'special', 'Muharrem’in 10. günüdür. Nafile oruca bir gün önceyi veya sonrayı eklemek tavsiye edilir.'],
  mevlid: ['Mevlid Kandili', 'night', 'Hz. Muhammed’in doğumunu anma geleneği. Siyer okumak ve salavat getirmek için zaman ayırabilirsin.'],
  threeMonths: ['Üç Ayların Başlangıcı', 'season', 'Recep, Şaban ve Ramazan döneminin ilk günü. Ramazan için küçük bir hazırlık planı yapabilirsin.'],
  regaip: ['Regaip Kandili', 'night', 'Recep’in ilk cuma gecesi, perşembe akşamı başlar. Dua, tövbe ve Kur’an okumaya zaman ayırabilirsin.'],
  mirac: ['Miraç Kandili', 'night', 'İsrâ ve Miraç olayının anıldığı gece. İsrâ sûresini ve tefsirini okuyabilirsin.'],
  berat: ['Berat Kandili', 'night', 'Şaban’ın 15. gecesi olarak anılır. Dua, istiğfar veya Kur’an okumaya vakit ayırabilirsin.'],
  ramadan: ['Ramazan Başlangıcı', 'season', 'İlk oruç günü. Şartları taşıyanlar için Ramazan orucu farzdır. İmsak ve iftar için yerel takvimi esas al.'],
  lastTen: ['Ramazan’ın Son On Gecesi', 'special', 'Ramazan’ın 20. günü akşamı başlar. Kadir Gecesi’ni bu gecelerde aramak ve ibadete zaman ayırmak tavsiye edilir.'],
  qadr: ['Kadir Gecesi', 'night', 'Türkiye takviminde Ramazan’ın 27. gecesinde anılır. Rivayetlerde son on gecede aranması tavsiye edilir.'],
  fitrEve: ['Ramazan Bayramı Arefesi', 'special', 'Ramazan’ın son oruç günü. Fitre yükümlülüğün varsa bayram namazından önce vermeyi planla.'],
  fitr: ['Ramazan Bayramı', 'feast', 'Bayram namazı, aile ve yakınlarla bayramlaşma ve paylaşma için bir zaman. Oruç yasağı bayramın ilk günü içindir.'],
  dhulHijjah: ['Zilhicce’nin İlk Günleri', 'season', 'Ayın ilk günlerinde dua, zikir ve iyiliğe ağırlık verebilirsin. İlk dokuz günün nafile orucu da tavsiye edilir.'],
  arafah: ['Kurban Bayramı Arefesi', 'special', 'Hacda Arafat vakfesi yapılır. Hacda olmayanlar için arefe orucu tavsiye edilir.'],
  adha: ['Kurban Bayramı', 'feast', 'Bayramı yakınlarınla paylaş. Kurban yükümlülüğün varsa mezhebine ve kişisel şartlarına göre hazırlan. Bayramın dört gününde oruç tutulmaz.'],
};

const nightRules = { mevlid: [3, 11], mirac: [7, 26], berat: [8, 14], qadr: [9, 26] };

function eventIds(day, h) {
  const ids = [];
  const { day: n, month: m } = h;
  if (m === 1 && n === 1) ids.push('newYear');
  if (m === 1 && n === 10) ids.push('ashura');
  if (m === 7 && n === 1) ids.push('threeMonths');
  if (m === 9 && n === 1) ids.push('ramadan');
  if (m === 9 && n === 20) ids.push('lastTen');
  if (m === 9 && hijriDay(addDays(day, 1)).month === 10) ids.push('fitrEve');
  if (m === 10 && n <= 3) ids.push('fitr');
  if (m === 12 && n === 1) ids.push('dhulHijjah');
  if (m === 12 && n === 9) ids.push('arafah');
  if (m === 12 && n >= 10 && n <= 13) ids.push('adha');

  const nightDates = officialNights[h.year] ?? {};
  const observedNights = Object.entries(nightRules).filter(([id, [month, date]]) =>
    nightDates[id] ? nightDates[id] === day : m === month && n === date,
  ).map(([id]) => id);
  if (nightDates.regaip ? nightDates.regaip === day : m === 7 && n <= 7 && weekday(day) === 4) {
    observedNights.push('regaip');
  }
  return ids.concat(observedNights);
}

export function eventsOn(day) {
  const h = hijriDay(day);
  return eventIds(day, h).map((id) => {
    const [baseTitle, category, description] = events[id];
    const feastDay = id === 'fitr' ? h.day : id === 'adha' ? h.day - 9 : null;
    return {
      id, date: day, baseTitle, category, description, feastDay,
      title: feastDay ? baseTitle + ' · ' + feastDay + '. gün' : baseTitle,
      evening: category === 'night' || id === 'lastTen',
      official: h.official && (category !== 'night' || officialNights[h.year]?.[id] === day),
    };
  });
}

export function eventsBetween(from, until, firstFeastOnly = false) {
  const result = [];
  for (let date = from; date < until; date = addDays(date, 1)) {
    result.push(...eventsOn(date).filter((event) => !firstFeastOnly || !event.feastDay || event.feastDay === 1));
  }
  return result;
}

export function upcomingEvents(day, limit = 3) {
  const result = [];
  for (let offset = 0; offset < 355 && result.length < limit; offset++) {
    result.push(...eventsOn(addDays(day, offset)).filter((event) => !event.feastDay || event.feastDay === 1));
  }
  return result.slice(0, limit);
}

export function isFastingProhibited(h) {
  return (h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13);
}

export function sourceForDay(day) {
  return calendarSources[day.slice(0, 4)];
}

export function periodKey(day, recurrence) {
  if (recurrence === 'daily') return day;
  if (recurrence === 'weekly') return weekStart(day);
  const { year, month } = hijriDay(day);
  return recurrence === 'monthly' ? year + '-' + pad(month) : String(year);
}
