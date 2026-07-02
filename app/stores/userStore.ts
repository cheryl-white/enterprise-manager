// src/stores/counter-store.ts
import { createStore } from "zustand/vanilla";

export type UserState = {
  userInfo: { usernameStore: string; emailStore: string; idStore: string };
};

export type UserInfoActions = {
  setUserInfo: (userInfo: UserState["userInfo"]) => void;
};

export type UserStore = UserState & UserInfoActions;

export const createUserStore = () => {
  return createStore<UserStore>()((set) => ({
    userInfo: { usernameStore: "", emailStore: "", idStore: "" },
    setUserInfo: (userInfo: UserState["userInfo"]) => set({ userInfo }),
  }));
};
