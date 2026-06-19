import type { Appointment } from '@/types/appointment';
import type { User } from '@/types/user';

export const userMock: User = {
    id: 'user-001',
    fullName: 'Николаев Иван Олегович',
    email: 'patient@clinic.ru',
    phone: '+7 (977) 123-45-67',
    birth: '2004-03-29',
    role: 'patient',
};

// Минимальные сидовые поля пациента, чтобы все записи имели одинаковый патиента.
const patientDenorm = {
    patientId: userMock.id,
    patientName: userMock.fullName,
    patientBirth: userMock.birth,
    patientPhone: userMock.phone,
    patientEmail: userMock.email,
} as const;

export const appointmentsMock: Appointment[] = [
    {
        id: 'apt-001',
        ...patientDenorm,
        doctorId: 'doc-002',
        timeSlotId: 'slot-apt-001',
        scheduledAt: '2026-05-12T10:30:00.000Z',
        doctorName: 'Петров Александр Николаевич',
        doctorSpecialization: 'cardiologist',
        status: 'approved',
        reason: 'Плановый осмотр и контроль давления',
    },
    {
        id: 'apt-002',
        ...patientDenorm,
        doctorId: 'doc-005',
        timeSlotId: 'slot-apt-002',
        scheduledAt: '2026-05-20T14:00:00.000Z',
        doctorName: 'Морозова Анастасия Игоревна',
        doctorSpecialization: 'dermatologist',
        status: 'scheduled',
        reason: 'Консультация по поводу высыпаний',
    },
    {
        id: 'apt-003',
        ...patientDenorm,
        doctorId: 'doc-001',
        timeSlotId: 'slot-apt-003',
        scheduledAt: '2026-03-02T09:00:00.000Z',
        doctorName: 'Иванова Мария Сергеевна',
        doctorSpecialization: 'therapist',
        status: 'completed',
        reason: 'Профилактический приём',
    },
    {
        id: 'apt-004',
        ...patientDenorm,
        doctorId: 'doc-003',
        timeSlotId: 'slot-apt-004',
        scheduledAt: '2026-02-15T11:00:00.000Z',
        doctorName: 'Соколова Елена Викторовна',
        doctorSpecialization: 'neurologist',
        status: 'completed',
        reason: 'Головные боли',
    },
    {
        id: 'apt-005',
        ...patientDenorm,
        doctorId: 'doc-004',
        timeSlotId: 'slot-apt-005',
        scheduledAt: '2026-04-10T15:30:00.000Z',
        doctorName: 'Кузнецов Дмитрий Олегович',
        doctorSpecialization: 'pediatrician',
        status: 'cancelled',
        reason: 'Отменено пациентом',
    },
    {
        id: 'apt-006',
        ...patientDenorm,
        doctorId: 'doc-shift-001',
        timeSlotId: 'slot-apt-006',
        scheduledAt: '2026-04-22T08:30:00.000Z',
        doctorName: 'Виноградова Анна Сергеевна',
        doctorSpecialization: 'therapist',
        status: 'no_show',
        reason: 'Запись пропущена',
    },
];
