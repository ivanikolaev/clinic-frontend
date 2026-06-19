import type {
    DoctorShift,
    ShiftAppointment,
    ShiftAppointmentDetails,
    UpdateShiftAppointmentStatusPayload,
} from '@/types/doctorShift';

import { baseApi } from './baseApi';

export const doctorShiftApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getDoctorShift: build.query<DoctorShift, void>({
            query: () => '/doctor-shift',
            providesTags: [{ type: 'DoctorShift', id: 'CURRENT' }],
        }),
        getShiftAppointment: build.query<ShiftAppointmentDetails, string>({
            query: (appointmentId) =>
                `/doctor-shift/appointments/${appointmentId}`,
            providesTags: (_result, _error, appointmentId) => [
                { type: 'DoctorShift', id: appointmentId },
            ],
        }),
        updateShiftAppointmentStatus: build.mutation<
            ShiftAppointment,
            UpdateShiftAppointmentStatusPayload
        >({
            query: ({ appointmentId, ...body }) => ({
                url: `/doctor-shift/appointments/${appointmentId}`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (_result, _error, { appointmentId }) => [
                { type: 'DoctorShift', id: 'CURRENT' },
                { type: 'DoctorShift', id: appointmentId },
                { type: 'Appointment', id: 'LIST' },
                { type: 'MedicalRecord', id: 'LIST' },
            ],
        }),
    }),
});

export const {
    useGetDoctorShiftQuery,
    useGetShiftAppointmentQuery,
    useUpdateShiftAppointmentStatusMutation,
} = doctorShiftApi;
