
import { configureStore } from "@reduxjs/toolkit";
import sensorsReducer from "./sensorsSlice";

export const store = configureStore({
  reducer: {
    sensors: sensorsReducer,
  },
  // Dissertation performance optimization: Disable default middleware immutability
  // and serialisability deep-checks so Redux doesn't drop frames during 10ms updates.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false,
    }),
});
