import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const serverUrl = import.meta.env.VITE_SERVER_URL || "https://house-hunter-server-rho.vercel.app";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: `${serverUrl.replace(/\/+$/, "")}/api`,
    prepareHeaders: (headers, { getState }) => {
      const token = getState()?.auth?.token;
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Users", "Houses"],
  endpoints: () => ({}),
});

export default baseApi;
