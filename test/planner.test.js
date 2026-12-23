import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, eventsOn, hijriDay, periodKey, validDay } from '../src/domain/calendar.js';
import { completion, dailyPlan, emptyState, parseBackup, settingsDefaults } from '../src/domain/planner.js';
import { officialMonths } from '../src/domain/diyanet.js';

test('Diyanet ay başları art arda gelir ve takvim kesintisiz ilerler', () => {
  const starts = Object.values(officialMonths).flat().filter(Boolean);
  for (let i = 1; i < starts.length; i++) {
    const current = starts[i];
    const previous = hijriDay(addDays(current, -1));
    assert.ok([29, 30].includes(previous.day), current);
    assert.equal(hijriDay(current).day, 1, current);
    assert.equal(hijriDay(current).official, true, current);
  }
  for (const date of ['2024-12-31', '2036-01-01', '2040-06-09']) assert.equal(hijriDay(date).official, false, date);
});

test('2027 Ramazan, kandiller, bayramlar ve yıl dönümü Diyanet tarihlerini kullanır', () => {
  const expectations = {
    '2026-12-10': ['threeMonths', 'regaip'],
    '2027-02-08': ['ramadan'],
    '2027-02-27': ['lastTen'],
    '2027-03-05': ['qadr'],
    '2027-03-08': ['fitrEve'],
    '2027-03-09': ['fitr'],
    '2027-05-15': ['arafah'],
    '2027-05-16': ['adha'],
    '2027-06-06': ['newYear'],
    '2027-06-15': ['ashura'],
    '2031-10-16': ['regaip'],
  };
  for (const [date, ids] of Object.entries(expectations)) {
    assert.deepEqual(eventsOn(date).map((event) => event.id), ids, date);
  }
  assert.equal(eventsOn('2027-03-05')[0].evening, true);
});

test('Bayramlarda yasaklı günler, ilk teravih ve Ramazan orucu doğru planlanır', () => {
  const settings = { ...settingsDefaults, weeklyFast: true, whiteDays: true, seasonalFast: true, tarawih: true };
  const ids = (day) => dailyPlan(day, settings).tasks.map(({ id }) => id);
  assert.ok(ids('2027-02-07').includes('tarawih'));
  assert.ok(!ids('2027-02-07').includes('ramadanFast'));
  assert.ok(ids('2027-02-08').includes('ramadanFast'));
  assert.ok(!ids('2027-02-08').includes('optionalFast'));
  assert.ok(ids('2027-03-08').includes('ramadanFast'));
  assert.ok(!ids('2027-03-08').includes('tarawih'));
  assert.ok(!ids('2027-03-09').includes('optionalFast'));
  assert.ok(ids('2027-03-11').includes('optionalFast'));
  assert.ok(ids('2027-05-15').includes('optionalFast'));
  assert.ok(!ids('2027-05-17').includes('optionalFast'));
  assert.ok(!ids('2027-05-19').includes('optionalFast'));
});

test('Takip dışı bırakılan adımlar tamamlanma oranına girmez', () => {
  const plan = dailyPlan('2026-12-23', settingsDefaults);
  const status = completion(plan, { fajr: 'done', noon: 'done', asr: 'done', maghrib: 'done', isha: 'skipped', quran: 'skipped' });
  assert.deepEqual(status, { completed: 1, total: 3, prayerCounts: { completed: 4, total: 4 } });
});

test('Hedefler haftanın ve hicrî dönemlerin başlangıcında yeni kayıt anahtarına geçer', () => {
  assert.equal(periodKey('2027-06-06', 'weekly'), '2027-05-31');
  assert.equal(periodKey('2027-06-07', 'weekly'), '2027-06-07');
  assert.equal(periodKey('2027-06-05', 'yearly'), '1448');
  assert.equal(periodKey('2027-06-06', 'yearly'), '1449');
  assert.equal(periodKey('2027-03-08', 'monthly'), '1448-09');
  assert.equal(periodKey('2027-03-09', 'monthly'), '1448-10');
});

test('Yedek şeması kayıtları doğrular ve bozuk tarihi reddeder', () => {
  const backup = { ...emptyState, days: { '2028-02-29': { checks: { fajr: 'done' }, note: 'Örnek' } } };
  assert.deepEqual(parseBackup(JSON.stringify(backup)), backup);
  assert.throws(() => parseBackup(JSON.stringify({ ...emptyState, days: { '2027-02-29': backup.days['2028-02-29'] } })));
  assert.ok(!validDay('2027-02-29'));
  assert.ok(validDay('2028-02-29'));
});
