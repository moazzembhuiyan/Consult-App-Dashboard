import { baseApi } from "./baseApi";

const UserApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllusers: builder.query<any, any>({
      query: ({ limit, page, searchText }) => ({
        url: `/users?limit=${limit}&page=${page}&searchTerm=${encodeURIComponent(searchText ?? "")}`,
        method: "GET",
      }),
      providesTags: ["user", "notification"],
    }),
    // get single user
    getSingleUser: builder.query<any, any>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "GET",
      }),
      providesTags: ["user", "notification"],
    }),
    changeUserStatus: builder.mutation<any, any>({
      query: (payload) => ({
        url: `/users/change-status`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: ["user", "notification"],
    }),
    // admin: correct a user's email (QA #67)
    changeUserEmail: builder.mutation<any, any>({
      query: ({ id, email, reason }) => ({
        url: `/users/${id}/email`,
        method: "PATCH",
        body: { email, ...(reason ? { reason } : {}) },
      }),
      invalidatesTags: ["user"],
    }),
    // admin: correct a user's phone number (QA #67)
    changeUserPhone: builder.mutation<any, any>({
      query: ({ id, phoneNumber, reason }) => ({
        url: `/users/${id}/phone`,
        method: "PATCH",
        body: { phoneNumber, ...(reason ? { reason } : {}) },
      }),
      invalidatesTags: ["user"],
    }),
    deleteUser: builder.mutation<any, any>({
      query: (id) => ({ url: `/users/${id}`, method: "DELETE" }),
      invalidatesTags: ["user"],
    }),
  }),
});

export const {
  useGetAllusersQuery,
  useChangeUserStatusMutation,
  useDeleteUserMutation,
  useChangeUserEmailMutation,
  useChangeUserPhoneMutation,
  useGetSingleUserQuery,
} = UserApi;
