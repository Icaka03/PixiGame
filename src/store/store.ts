import { configureStore } from "@reduxjs/toolkit";
import Scoreslice from "../store/Scoreslice";
import UserReducer from "../store/Userslice";
export const store = configureStore({
  reducer: {
    counter: Scoreslice,
    user: UserReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
