import type {
    Appointment,
    CreateAppointmentPayload,
} from '@/types/appointment';

import { baseApi } from './baseApi';

export type CancelAppointmentPayload = {
    id: string;
    reason?: string;
};

export const appointmentsApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getMyAppointments: build.query<Appointment[], void>({
            query: () => '/appointments/me',
            providesTags: (result) =>
                result
                    ? [
                          ...result.map(({ id }) => ({
                              type: 'Appointment' as const,
                              id,
                          })),
                          { type: 'Appointment', id: 'LIST' },
                      ]
                    : [{ type: 'Appointment', id: 'LIST' }],
        }),
        createAppointment: build.mutation<Appointment, CreateAppointmentPayload>({
            query: (body) => ({
                url: '/appointments',
                method: 'POST',
                body,
            }),
            invalidatesTags: [{ type: 'Appointment', id: 'LIST' }],
        }),
        cancelMyAppointment: build.mutation<Appointment, CancelAppointmentPayload>({
            query: ({ id, ...body }) => ({
                url: `/appointments/${id}/cancel`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (_r, _e, { id }) => [
                { type: 'Appointment', id },
                { type: 'Appointment', id: 'LIST' },
            ],
        }),
    }),
});

export const {
    useGetMyAppointmentsQuery,
    useCreateAppointmentMutation,
    useCancelMyAppointmentMutation,
} = appointmentsApi;
