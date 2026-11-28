import { useSyncExternalStore } from "react";

const KEY = "gji-trainer-v1";

export interface Stat {
  ok: number;
  bad: number;
  last: boolean;
}
export interface Store {
  learned: Record<string, boolean>;
  stats: Record<string, Stat>;
  sessions: number;
}

const empty = (): Store => ({ learned: {}, stats: {}, sessions: 0 });

function load(): Store {
  try {
    const s = localStorage.getItem(KEY);
    if (s) return { ...empty(), ...JSON.parse(s) };
  } catch {
    /* ignore */
  }
  return empty();
}

let state: Store = load();
const listeners = new Set<() => void>();

function commit(next: Store) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function useStore(): Store {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state
  );
}

export const actions = {
  toggleLearned(id: string) {
    const learned = { ...state.learned };
    if (learned[id]) delete learned[id];
    else learned[id] = true;
    commit({ ...state, learned });
  },
  record(key: string, ok: boolean) {
    const prev = state.stats[key] ?? { ok: 0, bad: 0, last: true };
    commit({
      ...state,
      stats: {
        ...state.stats,
        [key]: { ok: prev.ok + (ok ? 1 : 0), bad: prev.bad + (ok ? 0 : 1), last: ok },
      },
    });
  },
  session() {
    commit({ ...state, sessions: state.sessions + 1 });
  },
  reset() {
    commit(empty());
  },
};
