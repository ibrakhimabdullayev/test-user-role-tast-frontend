import { createSlice } from '@reduxjs/toolkit';

const TOKEN_KEY = 'access_token';

/**
 * В хранилище лежит только токен.
 *
 * Профиль намеренно не кэшируется: его отдаёт GET /auth/me через RTK Query,
 * поэтому снятая роль отражается в интерфейсе сразу, а не после перелогина.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: localStorage.getItem(TOKEN_KEY),
  },
  reducers: {
    // Запись в localStorage прямо в редьюсере — сознательное упрощение:
    // единственный источник изменения токена, отдельный middleware был бы лишним.
    setToken(state, action) {
      state.token = action.payload;
      localStorage.setItem(TOKEN_KEY, action.payload);
    },
    logout(state) {
      state.token = null;
      localStorage.removeItem(TOKEN_KEY);
    },
  },
});

export const { setToken, logout } = authSlice.actions;
export const selectToken = (state) => state.auth.token;
export default authSlice.reducer;
