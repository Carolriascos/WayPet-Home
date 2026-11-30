
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createStore } from "zustand/vanilla";
import { useStore } from "zustand";

type SessionData = {
  role: string | null;
  unreadCount: number;
};

type SessionStore = SessionData & {
  setRole: (role: string | null) => void;
  setUnreadCount: (count: number) => void;
  decrementUnreadCount: () => void;
  syncFromServer: (
    role: string | null,
    unreadCount: number
  ) => void;
  reset: () => void;
};

function createSessionStore(initial: SessionData) {
  return createStore<SessionStore>()((set) => ({
    role: initial.role,
    unreadCount: initial.unreadCount,

    setRole: (role) => set({ role }),

    setUnreadCount: (count) =>
      set({ unreadCount: Math.max(0, count) }),

    decrementUnreadCount: () =>
      set((state) => ({
        unreadCount: Math.max(0, state.unreadCount - 1),
      })),

    syncFromServer: (role, unreadCount) =>
      set({
        role,
        unreadCount: Math.max(0, unreadCount),
      }),

    reset: () =>
      set({
        role: null,
        unreadCount: 0,
      }),
  }));
}

type SessionStoreApi = ReturnType<typeof createSessionStore>;

const SessionContext = createContext<SessionStoreApi | null>(
  null
);

type SessionProviderProps = {
  children: ReactNode;
  initialRole: string | null;
  initialUnreadCount: number;
};

export function SessionProvider({
  children,
  initialRole,
  initialUnreadCount,
}: SessionProviderProps) {
  const [store] = useState(() =>
    createSessionStore({
      role: initialRole,
      unreadCount: initialUnreadCount,
    })
  );

  useEffect(() => {
    store
      .getState()
      .syncFromServer(initialRole, initialUnreadCount);
  }, [store, initialRole, initialUnreadCount]);

  return (
    <SessionContext.Provider value={store}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSessionStore<T>(
  selector: (state: SessionStore) => T
): T {
  const store = useContext(SessionContext);

  if (!store) {
    throw new Error(
      "useSessionStore debe utilizarse dentro de SessionProvider"
    );
  }

  return useStore(store, selector);
}