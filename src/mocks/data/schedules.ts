import type { DoctorSchedule } from '@/types/schedule';

const futureDate = (daysAhead: number): string => {
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    return date.toISOString().slice(0, 10);
};

export const schedulesStore: DoctorSchedule[] = [
    {
        id: 'sch-001',
        doctorId: 'doc-001',
        doctorName: 'Иванова Мария Сергеевна',
        doctorSpecialization: 'therapist',
        workDate: futureDate(1),
        startTime: '08:00',
        endTime: '14:00',
        room: '312',
    },
    {
        id: 'sch-002',
        doctorId: 'doc-001',
        doctorName: 'Иванова Мария Сергеевна',
        doctorSpecialization: 'therapist',
        workDate: futureDate(3),
        startTime: '14:00',
        endTime: '20:00',
        room: '312',
    },
    {
        id: 'sch-003',
        doctorId: 'doc-002',
        doctorName: 'Петров Александр Николаевич',
        doctorSpecialization: 'cardiologist',
        workDate: futureDate(1),
        startTime: '09:00',
        endTime: '15:00',
        room: '305',
    },
    {
        id: 'sch-004',
        doctorId: 'doc-002',
        doctorName: 'Петров Александр Николаевич',
        doctorSpecialization: 'cardiologist',
        workDate: futureDate(4),
        startTime: '08:00',
        endTime: '14:00',
        room: '305',
    },
    {
        id: 'sch-005',
        doctorId: 'doc-003',
        doctorName: 'Соколова Елена Викторовна',
        doctorSpecialization: 'neurologist',
        workDate: futureDate(2),
        startTime: '10:00',
        endTime: '16:00',
        room: '208',
    },
    {
        id: 'sch-006',
        doctorId: 'doc-shift-001',
        doctorName: 'Виноградова Анна Сергеевна',
        doctorSpecialization: 'therapist',
        workDate: futureDate(1),
        startTime: '09:00',
        endTime: '18:00',
        room: '312',
    },
    {
        id: 'sch-007',
        doctorId: 'doc-shift-001',
        doctorName: 'Виноградова Анна Сергеевна',
        doctorSpecialization: 'therapist',
        workDate: futureDate(2),
        startTime: '09:00',
        endTime: '18:00',
        room: '312',
    },
    {
        id: 'sch-008',
        doctorId: 'doc-shift-001',
        doctorName: 'Виноградова Анна Сергеевна',
        doctorSpecialization: 'therapist',
        workDate: futureDate(4),
        startTime: '12:00',
        endTime: '20:00',
        room: '312',
    },
];
