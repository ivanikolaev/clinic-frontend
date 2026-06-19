export type DoctorSpecialization =
    | 'therapist'
    | 'cardiologist'
    | 'neurologist'
    | 'pediatrician'
    | 'surgeon'
    | 'ophthalmologist'
    | 'dermatologist'
    | 'endocrinologist'
    | 'gynecologist'
    | 'urologist'
    | 'otolaryngologist'
    | 'dentist'
    | 'orthopedist'
    | 'psychiatrist';

// Сущность врача из БД (таблица doctors). Связана с users по user_id.
export type Doctor = {
    id: string;
    userId: string;
    specialization: DoctorSpecialization;
    qualification: string;
    price: number;
    avatar?: string;
};

// Денормализованный вид для UI: doctors + users.
// Возвращается API после join, чтобы фронт не делал лишний запрос.
export type DoctorView = Doctor & {
    fullName: string;
    email: string;
    phone: string;
    birth: string;
};
