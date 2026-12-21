import { useCallback, useState } from 'react';

export interface UserIdentity {
  id: string;
  name: string;
}

const STORAGE_KEY = 'rtc-walkie-talkie:identity';

function createDefaultIdentity(): UserIdentity {
  const randomCode = Math.floor(100 + Math.random() * 900);
  return {
    id: crypto.randomUUID(),
    name: `Operador-${randomCode}`,
  };
}

function loadIdentity(): UserIdentity {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserIdentity>;
      if (typeof parsed.id === 'string' && typeof parsed.name === 'string') {
        return { id: parsed.id, name: parsed.name };
      }
    }
  } catch {
    // Fallback to a fresh identity if storage is unavailable or corrupted
  }
  const fresh = createDefaultIdentity();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // Ignore storage write errors
  }
  return fresh;
}

export function useUserIdentity() {
  const [identity, setIdentity] = useState<UserIdentity>(loadIdentity);

  const setName = useCallback((name: string) => {
    setIdentity((prev) => {
      const next = { ...prev, name };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  return { identity, setName };
}
