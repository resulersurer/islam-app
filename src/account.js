import { useEffect, useRef, useState } from 'react';
import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters';

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;

export const authClient = authUrl ? createAuthClient(authUrl, { adapter: BetterAuthReactAdapter() }) : null;

export const useSession = authClient?.useSession ?? (() => ({ data: null, isPending: false, error: null }));

async function callPlan(body) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error('Oturum doğrulanamadı. Yeniden giriş yap.');
  const response = await fetch('/api/plan', {
    method: body ? 'PUT' : 'GET',
    headers: { Authorization: 'Bearer ' + data.token, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
    cache: 'no-store',
  });
  const result = await response.json().catch(() => null);
  if (!result || (!response.ok && response.status !== 409)) {
    throw new Error(result?.error || 'Hesap verilerine ulaşılamadı.');
  }
  return { ...result, conflict: response.status === 409 };
}

export function useCloudPlan() {
  const [snapshot, setSnapshot] = useState(null);
  const [warning, setWarning] = useState('');
  const [pending, setPending] = useState(false);
  const server = useRef(null);
  const queue = useRef([]);
  const batchInFlight = useRef(null);
  const running = useRef(false);
  const timer = useRef(null);

  function display() {
    const confirmed = server.current;
    if (!confirmed) return;
    setSnapshot({ ...confirmed, plan: queue.current.reduce((plan, item) => item.change(plan), confirmed.plan) });
  }

  async function load() {
    if (running.current || queue.current.length) return;
    running.current = true;
    try {
      server.current = await callPlan();
      display();
      setWarning('');
    } catch (error) {
      setWarning(error.message);
    } finally {
      running.current = false;
      if (queue.current.length) void flush();
    }
  }

  async function flush() {
    if (running.current || !server.current || !queue.current.length) return;
    running.current = true;
    let conflicts = 0;
    try {
      while (queue.current.length) {
        batchInFlight.current ??= { count: queue.current.length, mutationId: crypto.randomUUID() };
        const { count, mutationId } = batchInFlight.current;
        const batch = queue.current.slice(0, count);
        const plan = batch.reduce((current, item) => item.change(current), server.current.plan);
        const result = await callPlan({ revision: server.current.revision, plan, mutationId });
        server.current = result;
        if (result.conflict) {
          if (++conflicts >= 4) throw new Error('Başka bir cihazda kayıt değişti. Eşitlemeyi tekrar dene.');
        } else {
          queue.current.splice(0, count).forEach((item) => item.resolve(true));
          batchInFlight.current = null;
          conflicts = 0;
        }
        display();
      }
      setPending(false);
      setWarning('');
    } catch (error) {
      setWarning(error.message + ' Bu ekrandaki değişiklikler eşitlemeyi bekliyor.');
      queue.current.forEach((item) => item.resolve(false));
    } finally {
      running.current = false;
    }
  }

  useEffect(() => {
    void load();
    const refresh = () => { if (queue.current.length) void flush(); else void load(); };
    window.addEventListener('focus', refresh);
    window.addEventListener('online', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('online', refresh);
      clearTimeout(timer.current);
      queue.current.forEach((item) => item.resolve(false));
    };
  }, []);

  useEffect(() => {
    if (!pending) return;
    const beforeExit = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', beforeExit);
    return () => window.removeEventListener('beforeunload', beforeExit);
  }, [pending]);

  function update(change) {
    return new Promise((resolve) => {
      queue.current.push({ change, resolve });
      setPending(true);
      display();
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 300);
    });
  }
  return { snapshot, pending, warning, update, retry: () => queue.current.length ? flush() : load() };
}
