import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import profileReducer from '../features/profile/profileSlice'; // <-- 1. IMPORT

export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer, // <-- 2. ADD
  },
});