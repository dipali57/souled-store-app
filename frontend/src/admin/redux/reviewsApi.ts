import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Review } from '../../api/types/admin.types';
import { BASE_URL } from '../../api/axios';

export interface PaginatedReviews {
  data: Review[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const reviewsApi = createApi({
  reducerPath: 'reviewsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: 'include',
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Reviews'],
  endpoints: (builder) => ({
    getAllReviews: builder.query<
      PaginatedReviews,
      { page?: number; limit?: number; productId?: number; sort?: string }
    >({
      query: ({ page = 1, limit = 10, productId, sort = 'DESC' } = {}) =>
        `/review/all?page=${page}&limit=${limit}&productId=${
          productId || ''
        }&sort=${sort}`,
      providesTags: [{ type: 'Reviews', id: 'LIST' }],
    }),

    deleteReview: builder.mutation({
      query: (id: number) => ({
        url: `/review/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Reviews', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetAllReviewsQuery,
  useDeleteReviewMutation,
} = reviewsApi;