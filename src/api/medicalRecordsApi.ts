import type { MedicalRecord } from '@/types/medicalRecord';

import { baseApi } from './baseApi';

export const medicalRecordsApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getMyRecords: build.query<MedicalRecord[], void>({
            query: () => '/me/medical-records',
            providesTags: (result) =>
                result
                    ? [
                          ...result.map(({ id }) => ({
                              type: 'MedicalRecord' as const,
                              id,
                          })),
                          { type: 'MedicalRecord', id: 'LIST' },
                      ]
                    : [{ type: 'MedicalRecord', id: 'LIST' }],
        }),
        getMyRecord: build.query<MedicalRecord, string>({
            query: (id) => `/me/medical-records/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'MedicalRecord', id }],
        }),
    }),
});

export const { useGetMyRecordsQuery, useGetMyRecordQuery } = medicalRecordsApi;
