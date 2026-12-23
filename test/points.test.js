import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/plan.js';
import { summarizePoints } from '../src/domain/points.js';

test('Puanlar yalnızca geçerli ve tamamlanan adımlardan hesaplanır', () => {
  const days = {
    '2027-03-04': { checks: { fajr: 'done', ramadanFast: 'done', dhikr: 'skipped' } },
    '2027-03-05': { checks: { jumuah: 'done', noon: 'done', quran: 'done' } },
    '2027-03-06': { checks: { fajr: 'done' } },
  };
  const stats = summarizePoints(days, '2027-03-05');
  assert.equal(stats.total, 10);
  assert.equal(stats.streak, 2);
  assert.equal(stats.level, 1);
  assert.equal(stats.history[0].prayers, 1);
  delete days['2027-03-05'].checks.quran;
  assert.equal(summarizePoints(days, '2027-03-05').total, 7);
});

test('Oturumsuz doğrudan API çağrıları hesap verilerine erişemez', async () => {
  for (const method of ['GET', 'PUT']) {
    const headers = {};
    const response = {
      setHeader(key, value) { headers[key] = value; },
      status(value) { this.statusCode = value; return this; },
      json(body) { this.body = body; return this; },
    };
    await handler({ method, headers: {} }, response);
    assert.equal(response.statusCode, 401);
    assert.match(headers['Cache-Control'], /no-store/);
    assert.equal(response.body.plan, undefined);
  }
});
