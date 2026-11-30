import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../services/api/auth.service';

interface AuthState {
  isAuthenticated: boolean;
  userId: string | null;
  sessionId: string | null;
  tier: string;
  isLoading: boolean;
  error: string | null;
  backendConnected: boolean;
}

const initialState: AuthState = {
  isAuthenticated: false,
  userId: null,
  sessionId: null,
  tier: 'basic',
  isLoading: false,
  error: null,
  backendConnected: false,
};

export const checkBackend = createAsyncThunk(
  'auth/checkBackend',
  async () => {
    const isHealthy = await authService.checkHealth();
    return isHealthy;
  },
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (params: { deviceId: string; pin: string; deviceName: string }) => {
    const response = await authService.register(params);
    return response;
  },
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (params: { deviceId: string; pin: string }) => {
    const response = await authService.login(params);
    return response;
  },
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async () => {
    await authService.logout();
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setAuthenticated: (state, action) => {
      state.isAuthenticated = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Check Backend
    builder.addCase(checkBackend.fulfilled, (state, action) => {
      state.backendConnected = action.payload;
    });
    builder.addCase(checkBackend.rejected, (state) => {
      state.backendConnected = false;
    });

    // Register
    builder.addCase(registerUser.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(registerUser.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.userId = action.payload.userId;
      state.sessionId = action.payload.sessionId;
    });
    builder.addCase(registerUser.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Registration failed';
    });

    // Login
    builder.addCase(loginUser.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.userId = action.payload.userId;
      state.sessionId = action.payload.sessionId;
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Login failed';
    });

    // Logout
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.isAuthenticated = false;
      state.userId = null;
      state.sessionId = null;
    });
  },
});

export const { clearError, setAuthenticated } = authSlice.actions;
export default authSlice.reducer;