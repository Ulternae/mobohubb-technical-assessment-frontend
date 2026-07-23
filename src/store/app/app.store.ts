import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { devtools, subscribeWithSelector } from "zustand/middleware";

import type { SidebarSlice } from "./sidebar/sidebar.types";
import { createSidebarSlice } from "./sidebar/sidebar.slice";

export type AppStoreState = SidebarSlice;

export const appStore = (initialState: Partial<AppStoreState> = {}) => {
  return create<AppStoreState>()(
    subscribeWithSelector(
        devtools(
          immer((set, get, store) => ({
            ...createSidebarSlice(set, get, store),
            ...initialState,
          })),
        ),
      
    ),
  );
};

export type AppStore = ReturnType<typeof appStore>;
