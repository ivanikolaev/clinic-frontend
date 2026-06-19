import type { MedicalRecord } from '@/types/medicalRecord';

export const medicalRecordsStore: MedicalRecord[] = [
    {
        id: 'rec-001',
        appointmentId: 'apt-003',
        patientId: 'user-001',
        doctorId: 'doc-001',
        doctorName: 'Иванова Мария Сергеевна',
        doctorSpecialization: 'therapist',
        completedAt: '2026-03-02T09:30:00.000Z',
        complaints: 'Жалоб нет, профилактический приём.',
        diagnosisIcd10: 'Z00.0',
        recommendations:
            'Контрольный осмотр через 12 месяцев, сдать общий анализ крови.',
    },
    {
        id: 'rec-002',
        appointmentId: 'apt-004',
        patientId: 'user-001',
        doctorId: 'doc-003',
        doctorName: 'Соколова Елена Викторовна',
        doctorSpecialization: 'neurologist',
        completedAt: '2026-02-15T11:30:00.000Z',
        complaints:
            'Периодические головные боли в височных областях после рабочего дня.',
        diagnosisIcd10: 'G44.2',
        recommendations:
            'Режим сна 7-8 часов, ограничить экранное время вечером, при болях парацетамол 500 мг.',
    },
];
