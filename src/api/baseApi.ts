import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { RootState } from '@/store/store';

// Базовый API. Конкретные эндпоинты подключаются через injectEndpoints
// в отдельных файлах (doctorsApi, profileApi и тд).
export const baseApi = createApi({
    reducerPath: 'baseApi',
    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env['VITE_API_URL'] ?? '/api',
        prepareHeaders: (headers, { getState }) => {
            const token = (getState() as RootState).auth.token;
            if (token) {
                headers.set('Authorization', `Bearer ${token}`);
            }
            return headers;
        },
    }),
    tagTypes: [
        'Doctor',
        'Appointment',
        'Profile',
        'DoctorShift',
        'AdminSchedule',
        'Stats',
        'MedicalRecord',
    ],
    endpoints: () => ({}),
});
