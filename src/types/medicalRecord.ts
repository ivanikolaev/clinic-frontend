export type MedicalRecord = {
    id: string;
    appointmentId: string;
    patientId: string;
    doctorId: string;
    doctorName: string;
    doctorSpecialization: string;
    completedAt: string;
    diagnosisIcd10: string;
    complaints: string;
    recommendations: string;
};
