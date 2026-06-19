import type { Appointment, AppointmentStatus } from '@/types/appointment';
import type { DoctorSpecialization, DoctorView } from '@/types/doctor';
import type { DoctorSchedule } from '@/types/schedule';

import { baseApi } from './baseApi';

export type ClinicStats = {
    totalAppointments: number;
    byStatus: Record<AppointmentStatus, number>;
    bySpecialization: { specialization: string; count: number }[];
};

export type AdminAppointmentsFilter = {
    status?: AppointmentStatus;
    doctorId?: string;
};

export type CreateSchedulePayload = {
    doctorId: string;
    workDate: string;
    startTime: string;
    endTime: string;
    room: string;
};

export type UpdateSchedulePayload = CreateSchedulePayload & {
    id: string;
};

// Унифицированный апдейт записи (доступен админу): сменить врача,
// поправить причину, перевести в любой статус.
export type UpdateAppointmentPayload = {
    id: string;
    doctorId?: string;
    timeSlotId?: string;
    reason?: string;
    status?: AppointmentStatus;
};

// Карточка врача из таблицы doctors + связанные поля users.
// При создании задаём первичный пароль, который врач потом сменит сам.
export type CreateDoctorPayload = {
    fullName: string;
    email: string;
    phone: string;
    birth: string;
    password: string;
    specialization: DoctorSpecialization;
    qualification: string;
    price: number;
    avatar?: string;
};

export type UpdateDoctorPayload = {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    birth: string;
    specialization: DoctorSpecialization;
    qualification: string;
    price: number;
    avatar?: string;
};

export const adminApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getStats: build.query<ClinicStats, void>({
            query: () => '/admin/stats',
            providesTags: [{ type: 'Stats', id: 'CURRENT' }],
        }),

        listSchedules: build.query<DoctorSchedule[], void>({
            query: () => '/admin/schedules',
            providesTags: (result) =>
                result
                    ? [
                          ...result.map(({ id }) => ({
                              type: 'AdminSchedule' as const,
                              id,
                          })),
                          { type: 'AdminSchedule', id: 'LIST' },
                      ]
                    : [{ type: 'AdminSchedule', id: 'LIST' }],
        }),
        createSchedule: build.mutation<DoctorSchedule, CreateSchedulePayload>({
            query: (body) => ({
                url: '/admin/schedules',
                method: 'POST',
                body,
            }),
            invalidatesTags: [{ type: 'AdminSchedule', id: 'LIST' }],
        }),
        updateSchedule: build.mutation<DoctorSchedule, UpdateSchedulePayload>({
            query: ({ id, ...body }) => ({
                url: `/admin/schedules/${id}`,
                method: 'PUT',
                body,
            }),
            invalidatesTags: (_r, _e, { id }) => [
                { type: 'AdminSchedule', id },
                { type: 'AdminSchedule', id: 'LIST' },
            ],
        }),
        deleteSchedule: build.mutation<void, string>({
            query: (id) => ({
                url: `/admin/schedules/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'AdminSchedule', id: 'LIST' }],
        }),

        listAllAppointments: build.query<Appointment[], AdminAppointmentsFilter>({
            query: (filters) => {
                const params = new URLSearchParams();
                if (filters.status) params.set('status', filters.status);
                if (filters.doctorId) params.set('doctorId', filters.doctorId);
                const qs = params.toString();
                return `/admin/appointments${qs ? `?${qs}` : ''}`;
            },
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
        updateAppointment: build.mutation<Appointment, UpdateAppointmentPayload>({
            query: ({ id, ...body }) => ({
                url: `/admin/appointments/${id}`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (_r, _e, { id }) => [
                { type: 'Appointment', id },
                { type: 'Appointment', id: 'LIST' },
                { type: 'Stats', id: 'CURRENT' },
            ],
        }),

        listAdminDoctors: build.query<DoctorView[], void>({
            query: () => '/admin/doctors',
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
        getAdminDoctorById: build.query<DoctorView, string>({
            query: (id) => `/admin/doctors/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'Doctor', id }],
        }),
        createDoctor: build.mutation<DoctorView, CreateDoctorPayload>({
            query: (body) => ({
                url: '/admin/doctors',
                method: 'POST',
                body,
            }),
            invalidatesTags: [{ type: 'Doctor', id: 'LIST' }],
        }),
        updateDoctor: build.mutation<DoctorView, UpdateDoctorPayload>({
            query: ({ id, ...body }) => ({
                url: `/admin/doctors/${id}`,
                method: 'PUT',
                body,
            }),
            invalidatesTags: (_r, _e, { id }) => [
                { type: 'Doctor', id },
                { type: 'Doctor', id: 'LIST' },
            ],
        }),
        deleteDoctor: build.mutation<void, string>({
            query: (id) => ({
                url: `/admin/doctors/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'Doctor', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetStatsQuery,
    useListSchedulesQuery,
    useCreateScheduleMutation,
    useUpdateScheduleMutation,
    useDeleteScheduleMutation,
    useListAllAppointmentsQuery,
    useUpdateAppointmentMutation,
    useListAdminDoctorsQuery,
    useGetAdminDoctorByIdQuery,
    useCreateDoctorMutation,
    useUpdateDoctorMutation,
    useDeleteDoctorMutation,
} = adminApi;
