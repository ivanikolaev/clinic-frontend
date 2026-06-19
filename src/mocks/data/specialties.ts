import type { DoctorSpecialization } from '@/types/doctor';

export const specializationLabels: Record<DoctorSpecialization, string> = {
    therapist: 'Терапевт',
    cardiologist: 'Кардиолог',
    neurologist: 'Невролог',
    pediatrician: 'Педиатр',
    surgeon: 'Хирург',
    ophthalmologist: 'Офтальмолог',
    dermatologist: 'Дерматолог',
    endocrinologist: 'Эндокринолог',
    gynecologist: 'Гинеколог',
    urologist: 'Уролог',
    otolaryngologist: 'Лор',
    dentist: 'Стоматолог',
    orthopedist: 'Ортопед',
    psychiatrist: 'Психиатр',
};

export const getSpecializationLabel = (key: string): string =>
    key in specializationLabels
        ? specializationLabels[key as DoctorSpecialization]
        : key;
