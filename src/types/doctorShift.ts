// Типы экрана «Кабинет врача» — UI-проекция данных, собранных сервером из
// appointments + users + medical_records. Поля строго соответствуют ER:
// у пациента есть только то, что есть в таблице users.

import type { AppointmentStatus } from './appointment';

export type ShiftPatient = {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    birth: string;
};

export type PatientVisit = {
    id: string;
    visitedAt: string;
    doctorName: string;
    doctorSpecialization: string;
    diagnosisIcd10: string;
    complaints?: string;
    recommendations?: string;
};

// PatientDetails отличается от ShiftPatient только тем, что подгружается
// история визитов из medical_records.
export type PatientDetails = ShiftPatient & {
    visitHistory: PatientVisit[];
};

// Видимые врачу статусы: APPROVED, CANCELLED, NO_SHOW, COMPLETED.
// SCHEDULED исключён — пока запись не подтверждена админом, врач её не видит.
export type ShiftAppointmentStatus = Exclude<AppointmentStatus, 'scheduled'>;

export type ShiftAppointment = {
    id: string;
    scheduledAt: string;
    durationMinutes: number;
    status: ShiftAppointmentStatus;
    reason: string;
    patient: ShiftPatient;
    complaints?: string;
    diagnosisIcd10?: string;
    recommendations?: string;
};

export type ShiftAppointmentDetails = Omit<ShiftAppointment, 'patient'> & {
    patient: PatientDetails;
};

export type ShiftDoctor = {
    id: string;
    fullName: string;
    specialization: string;
    room: string;
    avatar?: string;
};

export type DoctorShift = {
    doctor: ShiftDoctor;
    shiftStart: string;
    shiftEnd: string;
    appointments: ShiftAppointment[];
};

// Завершение приёма: статус COMPLETED + полная карточка медзаключения.
// Либо NO_SHOW без медзаключения.
export type UpdateShiftAppointmentStatusPayload = {
    appointmentId: string;
    status: 'completed' | 'no_show';
    complaints?: string;
    diagnosisIcd10?: string;
    recommendations?: string;
};
