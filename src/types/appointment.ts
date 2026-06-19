export type AppointmentStatus =
    | 'scheduled'
    | 'approved'
    | 'cancelled'
    | 'no_show'
    | 'completed';

// Запись на приём. Из БД приходит ровно (id, patient_id, doctor_id,
// time_slot_id, status, reason). Остальные поля — join из users / doctors /
// time_slots — отдаются API в денормализованном виде для UI.
export type Appointment = {
    id: string;
    patientId: string;
    patientName: string;
    patientBirth: string;
    patientPhone: string;
    patientEmail: string;
    doctorId: string;
    doctorName: string;
    doctorSpecialization: string;
    timeSlotId: string;
    scheduledAt: string;
    status: AppointmentStatus;
    reason: string;
};

export type CreateAppointmentPayload = {
    doctorId: string;
    timeSlotId: string;
    reason: string;
};
