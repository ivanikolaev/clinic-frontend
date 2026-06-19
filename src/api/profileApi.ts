import type {
    ChangePasswordPayload,
    UpdateProfilePayload,
    User,
} from '@/types/user';

import { baseApi } from './baseApi';

export const profileApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getProfile: build.query<User, void>({
            query: () => '/profile',
            providesTags: [{ type: 'Profile', id: 'CURRENT' }],
        }),
        updateProfile: build.mutation<User, UpdateProfilePayload>({
            query: (body) => ({
                url: '/profile',
                method: 'PATCH',
                body,
            }),
            invalidatesTags: [{ type: 'Profile', id: 'CURRENT' }],
        }),
        changePassword: build.mutation<void, ChangePasswordPayload>({
            query: (body) => ({
                url: '/profile/password',
                method: 'POST',
                body,
            }),
        }),
    }),
});

export const {
    useGetProfileQuery,
    useUpdateProfileMutation,
    useChangePasswordMutation,
} = profileApi;
