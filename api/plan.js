import { neon } from '@neondatabase/serverless';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { emptyState, parseBackup } from '../src/domain/planner.js';
import { summarizePoints } from '../src/domain/points.js';

const { DATABASE_URL, NEON_AUTH_JWKS_URL, NEON_AUTH_BASE_URL } = process.env;
const db = DATABASE_URL ? neon(DATABASE_URL) : null;
const jwks = NEON_AUTH_JWKS_URL ? createRemoteJWKSet(new URL(NEON_AUTH_JWKS_URL)) : null;
const issuer = NEON_AUTH_BASE_URL ? new URL(NEON_AUTH_BASE_URL).origin : null;
const dateFormat = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Istanbul', dateStyle: 'short' });

function serialize(row) {
  const plan = row?.plan ?? emptyState;
  return { plan, revision: row?.revision ?? 0, points: summarizePoints(plan.days, dateFormat.format(new Date())) };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vary', 'Authorization');
  if (!['GET', 'PUT'].includes(req.method)) {
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Bu yöntem desteklenmiyor.' });
  }
  const token = /^Bearer (\S+)$/i.exec(req.headers.authorization ?? '')?.[1];
  if (!token) return res.status(401).json({ error: 'Oturum açman gerekiyor.' });
  if (!db || !jwks || !issuer) return res.status(503).json({ error: 'Hesap servisi şu anda kullanılamıyor.' });

  let userId;
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer, algorithms: ['EdDSA'], requiredClaims: ['exp', 'sub'] });
    if (typeof payload.sub !== 'string' || !payload.sub) throw new Error('Invalid subject');
    userId = payload.sub;
  } catch {
    return res.status(401).json({ error: 'Oturum doğrulanamadı. Yeniden giriş yap.' });
  }

  const loadPlan = async () => {
    const [row] = await db`SELECT revision, plan FROM niyet.member_plans WHERE user_id = ${userId}`;
    return serialize(row);
  };
  try {
    if (req.method === 'GET') return res.status(200).json(await loadPlan());

    let plan;
    let revision;
    let mutationId;
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      revision = body.revision;
      if (!Number.isInteger(revision) || revision < 0 || revision >= 2147483647) throw new Error('revision');
      mutationId = body.mutationId;
      if (typeof mutationId !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(mutationId)) {
        throw new Error('mutationId');
      }
      plan = parseBackup(JSON.stringify(body.plan));
    } catch {
      return res.status(400).json({ error: 'Plan verisi geçersiz.' });
    }
    const serialized = JSON.stringify(plan);
    const [row] = await db`
      WITH changed AS (
        INSERT INTO niyet.member_plans (user_id, revision, plan)
        SELECT ${userId}, 1, ${serialized}::jsonb
        WHERE ${revision}::integer = 0
        ON CONFLICT (user_id) DO NOTHING
        RETURNING user_id, revision, plan
      ), updated AS (
        UPDATE niyet.member_plans SET plan = ${serialized}::jsonb, revision = revision + 1, updated_at = now()
        WHERE user_id = ${userId} AND revision = ${revision} AND ${revision}::integer > 0
          AND NOT EXISTS (SELECT 1 FROM niyet.saved_mutations WHERE user_id = ${userId} AND mutation_id = ${mutationId}::uuid)
        RETURNING user_id, revision, plan
      ), applied AS (
        SELECT * FROM changed UNION ALL SELECT * FROM updated
      ), logged AS (
        INSERT INTO niyet.saved_mutations (user_id, mutation_id)
        SELECT user_id, ${mutationId}::uuid FROM applied
        RETURNING user_id
      )
      SELECT applied.revision, applied.plan FROM applied JOIN logged USING (user_id)`;
    if (!row) {
      const [saved] = await db`SELECT 1 FROM niyet.saved_mutations WHERE user_id = ${userId} AND mutation_id = ${mutationId}::uuid`;
      return res.status(saved ? 200 : 409).json(await loadPlan());
    }
    return res.status(200).json(serialize(row));
  } catch (error) {
    console.error('Member plan request failed', error.code ?? error.name);
    return res.status(503).json({ error: 'Plan servisine ulaşılamadı. Tekrar dene.' });
  }
}
