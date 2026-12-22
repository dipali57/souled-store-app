import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { CreateProductDTO, Product, UpdateProductDTO } from '../../api/types/admin.types';
import { BASE_URL } from '../../api/axios';


export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    // No forced Content-Type: fetchBaseQuery sets JSON for plain objects, and
    // the browser must set multipart/form-data (with boundary) for FormData.
  }),
  tagTypes: ['Products'],
  endpoints: (builder) => ({
    getAllProducts: builder.query<Product[], void>({
      query: () => '/products',
      providesTags: ['Products'],
    }),
    getFilteredProducts: builder.query<Product[], { category?: string; minPrice?: number; maxPrice?: number; search?: string }>({
      query: (params) => ({
        url: '/products/filter',
        params,
      }),
      providesTags: ['Products'],
    }),
    getProductById: builder.query<Product, number>({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: 'Products', id }],
    }),
    addProduct: builder.mutation<Product, { data: CreateProductDTO; image: File }>({
      query: ({ data, image }) => {
        const formData = new FormData();
        formData.append('image', image);
        Object.keys(data).forEach((key) => {
          formData.append(key, data[key as keyof CreateProductDTO] as string);
        });
        return {
          url: '/products/add',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['Products'],
    }),
    updateProduct: builder.mutation<Product, { id: number; data: UpdateProductDTO; image?: File }>({
      query: ({ id, data, image }) => {
        const formData = new FormData();
        if (image) formData.append('image', image);
        Object.keys(data).forEach((key) => {
          const value = data[key as keyof UpdateProductDTO];
          if (value !== undefined) {
            formData.append(key, value.toString());
          }
        });
        return {
          url: `/products/${id}`,
          method: 'PUT',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { id }) => ['Products', { type: 'Products', id }],
    }),
    updateProductStock: builder.mutation<Product, { id: number; stock: number }>({
      query: ({ id, stock }) => ({
        url: `/products/${id}/stock`,
        method: 'PATCH',
        body: { stock },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Products', id }],
    }),
    deleteProduct: builder.mutation<void, number>({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Products'],
    }),
  }),
});

export const {
  useGetAllProductsQuery,
  useGetFilteredProductsQuery,
  useGetProductByIdQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useUpdateProductStockMutation,
  useDeleteProductMutation,
} = productsApi;

