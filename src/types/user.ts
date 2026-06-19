export type UserRole = 'patient' | 'doctor' | 'admin';

export type User = {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    birth: string;
    role: UserRole;
};

export type AuthCredentials = {
    email: string;
    password: string;
};

export type RegisterPayload = AuthCredentials & {
    fullName: string;
    phone: string;
};

export type AuthResponse = {
    token: string;
    user: User;
};

export type UpdateProfilePayload = {
    fullName: string;
    email: string;
    phone: string;
    birth: string;
};

export type ChangePasswordPayload = {
    currentPassword: string;
    newPassword: string;
};
