export type DoctorSchedule = {
    id: string;
    doctorId: string;
    doctorName: string;
    doctorSpecialization: string;
    workDate: string;
    startTime: string;
    endTime: string;
    room: string;
};

export type TimeSlotStatus = 'free' | 'taken';

export type TimeSlot = {
    id: string;
    scheduleId: string;
    startTime: string;
    endTime: string;
    status: TimeSlotStatus;
};

// Слот, отдаваемый эндпоинтом доступности на конкретную дату конкретного
// врача. Поле status показывает фронту, что выбирать можно только free.
export type AvailableSlot = {
    id: string;
    startTime: string;
    endTime: string;
    status: TimeSlotStatus;
};
