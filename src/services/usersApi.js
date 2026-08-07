import { baseApi } from './baseApi';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getUsers: build.query({
      query: (params) => ({ url: '/users', params }),
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'User', id })),
              { type: 'User', id: 'LIST' },
            ]
          : [{ type: 'User', id: 'LIST' }],
    }),

    getUser: build.query({
      query: (id) => `/users/${id}`,
      // id приходит строкой из URL, а мутации инвалидируют числовой —
      // приводим к одному типу, иначе тег не совпадёт и кэш не обновится.
      providesTags: (result, error, id) => [{ type: 'User', id: Number(id) }],
    }),

    createUser: build.mutation({
      query: (body) => ({ url: '/users', method: 'POST', body }),
      invalidatesTags: [{ type: 'User', id: 'LIST' }, 'Role'],
    }),

    updateUser: build.mutation({
      query: ({ id, ...body }) => ({ url: `/users/${id}`, method: 'PUT', body }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
        'Role',
        // Пользователь мог отредактировать самого себя — обновляем и профиль.
        'Me',
      ],
    }),

    deleteUser: build.mutation({
      query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'User', id: 'LIST' }, 'Role'],
    }),

    restoreUser: build.mutation({
      query: (id) => ({ url: `/users/${id}/restore`, method: 'POST' }),
      invalidatesTags: [{ type: 'User', id: 'LIST' }, 'Role'],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useRestoreUserMutation,
} = usersApi;
