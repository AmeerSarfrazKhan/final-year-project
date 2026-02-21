import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import profileService from './profileService';

const initialState = {
  personal: {},
  resume: null, // <--- CHANGE 1: Initialize resume state
  education: [],
  experience: [],
  skills: [],
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: '',
};

const getErrorMessage = (error) => {
  return error.response?.data?.message || error.message || error.toString();
};

export const getProfile = createAsyncThunk('profile/get', async (userId, thunkAPI) => {
  try { return await profileService.getProfile(userId); }
  catch (error) { return thunkAPI.rejectWithValue(getErrorMessage(error)); }
});

export const savePersonal = createAsyncThunk('profile/savePersonal', async (data, thunkAPI) => {
  try { return await profileService.savePersonal(data); }
  catch (error) { return thunkAPI.rejectWithValue(getErrorMessage(error)); }
});

export const addEducation = createAsyncThunk('profile/addEducation', async (data, thunkAPI) => {
  try { return await profileService.addEducation(data); }
  catch (error) { return thunkAPI.rejectWithValue(getErrorMessage(error)); }
});

export const addExperience = createAsyncThunk('profile/addExperience', async (data, thunkAPI) => {
  try { return await profileService.addExperience(data); }
  catch (error) { return thunkAPI.rejectWithValue(getErrorMessage(error)); }
});

export const addSkill = createAsyncThunk('profile/addSkill', async (data, thunkAPI) => {
  try { return await profileService.addSkill(data); }
  catch (error) { return thunkAPI.rejectWithValue(getErrorMessage(error)); }
});

export const deleteEducation = createAsyncThunk('profile/deleteEducation', async (id, thunkAPI) => {
  try { await profileService.deleteEducation(id); return id; }
  catch (error) { return thunkAPI.rejectWithValue(getErrorMessage(error)); }
});

export const deleteExperience = createAsyncThunk('profile/deleteExperience', async (id, thunkAPI) => {
  try { await profileService.deleteExperience(id); return id; }
  catch (error) { return thunkAPI.rejectWithValue(getErrorMessage(error)); }
});

export const deleteSkill = createAsyncThunk('profile/deleteSkill', async (skillName, thunkAPI) => {
  try { await profileService.deleteSkill(skillName); return skillName; }
  catch (error) { return thunkAPI.rejectWithValue(getErrorMessage(error)); }
});

export const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    reset: (state) => {
      state.personal = {};
      state.resume = null;
      state.education = [];
      state.experience = [];
      state.skills = [];
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getProfile.pending, (state) => { state.isLoading = true; })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.personal = action.payload.personal;
        state.resume = action.payload.resume; // <--- CHANGE 2: Capture the resume filename
        state.education = action.payload.education;
        state.experience = action.payload.experience;
        state.skills = action.payload.skills;
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(savePersonal.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
      })
      .addCase(savePersonal.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.personal = { ...state.personal, ...action.meta.arg };
      })
      .addCase(savePersonal.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(addEducation.fulfilled, (state, action) => {
        state.education.push({ ...action.meta.arg, id: action.payload.id });
      })
      .addCase(addExperience.fulfilled, (state, action) => {
        state.experience.push({ ...action.meta.arg, id: action.payload.id });
      })
      .addCase(addSkill.fulfilled, (state, action) => {
        state.skills.push(action.meta.arg);
      })
      .addCase(deleteEducation.fulfilled, (state, action) => {
        state.education = state.education.filter((edu) => edu.id !== action.payload);
      })
      .addCase(deleteExperience.fulfilled, (state, action) => {
        state.experience = state.experience.filter((exp) => exp.id !== action.payload);
      })
      .addCase(deleteSkill.fulfilled, (state, action) => {
        state.skills = state.skills.filter((skill) => skill !== action.payload);
      });
  },
});

export const { reset } = profileSlice.actions;
export default profileSlice.reducer;