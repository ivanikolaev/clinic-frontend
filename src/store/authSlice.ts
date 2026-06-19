import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AuthResponse, User, UserRole } from '@/types/user';

const STORAGE_KEY = 'clinic.auth';

type AuthState = {
    token: string | null;
    user: User | null;
};

type StoredAuth = {
    token: string;
    user: User;
};

const isValidStoredUser = (user: unknown): user is User => {
    if (!user || typeof user !== 'object') {
        return false;
    }
    const candidate = user as Partial<User>;
    return (
        candidate.role === 'patient' ||
        candidate.role === 'doctor' ||
        candidate.role === 'admin'
    );
};

const loadInitialState = (): AuthState => {
    if (typeof window === 'undefined') {
        return { token: null, user: null };
    }
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return { token: null, user: null };
        }
        const parsed = JSON.parse(raw) as StoredAuth;
        if (!isValidStoredUser(parsed.user)) {
            window.localStorage.removeItem(STORAGE_KEY);
            return { token: null, user: null };
        }
        return { token: parsed.token, user: parsed.user };
    } catch {
        return { token: null, user: null };
    }
};

const persist = (state: AuthState): void => {
    if (typeof window === 'undefined') {
        return;
    }
    if (state.token && state.user) {
        const data: StoredAuth = { token: state.token, user: state.user };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return;
    }
    window.localStorage.removeItem(STORAGE_KEY);
};

const authSlice = createSlice({
    name: 'auth',
    initialState: loadInitialState(),
    reducers: {
        authenticated: (state, action: PayloadAction<AuthResponse>) => {
            state.token = action.payload.token;
            state.user = action.payload.user;
            persist(state);
        },
        loggedOut: (state) => {
            state.token = null;
            state.user = null;
            persist(state);
        },
    },
    selectors: {
        selectIsAuthenticated: (state) => state.token !== null,
        selectCurrentUser: (state) => state.user,
        selectAuthToken: (state) => state.token,
        selectCurrentRole: (state): UserRole | 'guest' =>
            state.user?.role ?? 'guest',
    },
});

export const { authenticated, loggedOut } = authSlice.actions;
export const {
    selectIsAuthenticated,
    selectCurrentUser,
    selectAuthToken,
    selectCurrentRole,
} = authSlice.selectors;

export const authReducer = authSlice.reducer;
export const authSliceName = authSlice.name;
