// src/providers/counter-store-provider.tsx
"use client";

import {
  type ReactNode,
  createContext,
  useRef,
  useContext,
  useState,
} from "react";
import { useStore } from "zustand";

import { type UserStore, createUserStore } from "@/stores";

export type UserStoreApi = ReturnType<typeof createUserStore>;

export const UserStoreContext = createContext<UserStoreApi | undefined>(
  undefined,
);

export interface UserStoreProviderProps {
  children: ReactNode;
}

export const UserStoreProvider = ({ children }: UserStoreProviderProps) => {
  //传递一个函数本身给Store
  const [store] = useState(() => createUserStore());

  return (
    <UserStoreContext.Provider value={store}>
      {children}
    </UserStoreContext.Provider>
  );
};
export const useUserStore = <T,>(selector: (store: UserStore) => T): T => {
  const userStoreContext = useContext(UserStoreContext);

  if (!userStoreContext) {
    throw new Error(`useCounterStore must be used within CounterStoreProvider`);
  }

  return useStore(userStoreContext, selector);
};
