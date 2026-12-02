import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout, setUser } from "../features/authSlice";

type AuthState = {
  auth?: {
    token?: string | null;
    user?: unknown;
  };
};

// Endpoints that are part of the forgot-password flow use the short-lived
// OTP token instead of the access token.
const isResetFlowUrl = (arg: unknown) => {
  const url = typeof arg === "string" ? arg : (arg as { url?: string })?.url;
  return (
    typeof url === "string" &&
    (url.startsWith("/otp/") || url.startsWith("/auth/reset-password"))
  );
};

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL,
  credentials: "include",
  prepareHeaders: (headers, { getState, arg }) => {
    const token = (getState() as AuthState).auth?.token;
    if (typeof token === "string" && token) {
      headers.set("Authorization", token);
    }

    if (isResetFlowUrl(arg) && typeof window !== "undefined") {
      const forgetPasswordToken = localStorage.getItem("forgetPasswordToken");
      if (forgetPasswordToken) {
        headers.set("Authorization", forgetPasswordToken);
      }
    }

    return headers;
  },
});

// Only one refresh request at a time; concurrent 401s wait for the same one
let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = (token?: string | null) => {
  if (!refreshPromise) {
    refreshPromise = fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/auth/refresh-token`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: token } : {}),
        },
      },
    )
      .then((res) => res.json())
      .then((data) => (data?.data?.accessToken as string) || null)
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const baseQueryWithRefreshToken = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // never try to refresh for login / reset-flow calls
  if (result?.error?.status === 401 && !isResetFlowUrl(args)) {
    const auth = (api.getState() as AuthState).auth;
    const url = typeof args === "string" ? args : args?.url;
    if (url === "/auth/login") return result;

    const newToken = await refreshAccessToken(auth?.token);
    if (newToken) {
      api.dispatch(setUser({ user: auth?.user, token: newToken }));
      result = await baseQuery(args, api, extraOptions);
    } else {
      api.dispatch(logout());
      if (typeof window !== "undefined") {
        window.location.replace("/login"); // session expired
      }
    }
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: "baseApi",
  tagTypes: [
    "transactions",
    "content",
    "user",
    "auth",
    "notification",
    "categories",
    "services",
    "banner",
    "productsCategory",
    "delivery-charge",
    "refundRequests",
    "withdrawalRequests",
    "faq",
    "contentModeration",
    "complain",
    "withdrawals",
    "PointManagement",
    "ReportedContent",
    "booking",
    "settingsLogs",
    "settings",
    "subCription",
    "subscriptionHistory",
  ],
  baseQuery: baseQueryWithRefreshToken,
  endpoints: () => ({}),
});
