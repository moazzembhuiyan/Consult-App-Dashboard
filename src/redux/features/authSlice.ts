import { createSlice } from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import { cookieLifetimeDays } from "@/utils/token";

const initialState = {
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      const { user, token } = action.payload;

      state.user = user;
      state.token = token;

      // Cookie is read by the middleware for route protection
      Cookies.set("consultz_token", token, {
        path: "/",
        sameSite: "strict",
        secure:
          typeof window !== "undefined" && window.location.protocol === "https:",
        expires: cookieLifetimeDays(token),
      });
    },

    logout: (state) => {
      Cookies.remove("consultz_token", { path: "/" });
      state.user = null;
      state.token = null;
    },
  },
});

// Selectors
export const selectUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;

export const { setUser, logout } = authSlice.actions;

export default authSlice.reducer;
