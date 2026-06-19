import type { User } from '@/types/user';

import { doctorUsersMock } from './doctors';
import { userMock } from './profile';

export const adminUserMock: User = {
    id: 'user-admin-001',
    fullName: 'Орлова Татьяна Викторовна',
    email: 'admin@clinic.ru',
    phone: '+7 (495) 765-00-00',
    birth: '1980-11-02',
    role: 'admin',
};

// Идентификатор врача из doctorShift, к которому привязан doctor user.
// Используется handler-ом /api/doctor-shift, чтобы вернуть нужную смену.
export const DOCTOR_USER_TO_DOCTOR_ID: Record<string, string> = {
    'user-doctor-001': 'doc-shift-001',
};

// Изменяемое хранилище пользователей. Включает пациента, всех врачей
// (доктор-пользователей) и админа.
export const usersStore: User[] = [
    userMock,
    ...doctorUsersMock,
    adminUserMock,
];

export const findUserByEmail = (email: string): User | undefined =>
    usersStore.find(
        (user) => user.email.toLowerCase() === email.trim().toLowerCase(),
    );

export const findUserById = (id: string): User | undefined =>
    usersStore.find((user) => user.id === id);
