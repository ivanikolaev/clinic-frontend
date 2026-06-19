import type { AvailableSlot, DoctorSchedule } from '@/types/schedule';

import { baseApi } from './baseApi';

export type AvailableSlotsArgs = {
    doctorId: string;
    date: string; // YYYY-MM-DD
};

export const scheduleApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getMySchedule: build.query<DoctorSchedule[], void>({
            query: () => '/doctor/schedule',
            providesTags: [{ type: 'AdminSchedule', id: 'MY' }],
        }),
        getAvailableSlots: build.query<AvailableSlot[], AvailableSlotsArgs>({
            query: ({ doctorId, date }) =>
                `/doctors/${doctorId}/slots?date=${date}`,
        }),
    }),
});

export const { useGetMyScheduleQuery, useGetAvailableSlotsQuery } = scheduleApi;
