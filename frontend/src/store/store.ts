import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "./authSlice";
import { cityReducer } from "./citySlice";
import { uiReducer } from "./uiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    city: cityReducer,
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
