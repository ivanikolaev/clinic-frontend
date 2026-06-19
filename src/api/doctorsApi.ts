import type { DoctorView } from '@/types/doctor';

import { baseApi } from './baseApi';

export const doctorsApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getDoctors: build.query<DoctorView[], void>({
            query: () => '/doctors',
            providesTags: (result) =>
                result
                    ? [
                          ...result.map(({ id }) => ({
                              type: 'Doctor' as const,
                              id,
                          })),
                          { type: 'Doctor', id: 'LIST' },
                      ]
                    : [{ type: 'Doctor', id: 'LIST' }],
        }),
        getDoctorById: build.query<DoctorView, string>({
            query: (id) => `/doctors/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Doctor', id }],
        }),
    }),
});

export const { useGetDoctorsQuery, useGetDoctorByIdQuery } = doctorsApi;
