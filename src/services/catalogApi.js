import { baseApi } from './baseApi';

export const catalogApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getRoles: build.query({
      query: () => '/roles',
      providesTags: ['Role'],
    }),

    getPayments: build.query({
      query: (params) => ({ url: '/payments', params }),
    }),

    getReports: build.query({
      query: (params) => ({ url: '/reports', params }),
    }),
  }),
});

export const { useGetRolesQuery, useGetPaymentsQuery, useGetReportsQuery } = catalogApi;
