import { delay, http, HttpResponse } from 'msw';

import type {
    Appointment,
    AppointmentStatus,
    CreateAppointmentPayload,
} from '@/types/appointment';
import type { Doctor, DoctorView } from '@/types/doctor';
import type {
    ShiftAppointmentDetails,
    ShiftAppointmentStatus,
} from '@/types/doctorShift';
import type { MedicalRecord } from '@/types/medicalRecord';
import type { DoctorSchedule } from '@/types/schedule';
import type {
    AuthCredentials,
    AuthResponse,
    ChangePasswordPayload,
    RegisterPayload,
    UpdateProfilePayload,
} from '@/types/user';

import { doctorsMock, doctorViewsMock } from './data/doctors';
import { doctorShiftStore, patientDetailsStore } from './data/doctorShift';
import { medicalRecordsStore } from './data/medicalRecords';
import { appointmentsMock, userMock } from './data/profile';
import { schedulesStore } from './data/schedules';
import {
    DOCTOR_USER_TO_DOCTOR_ID,
    findUserByEmail,
    findUserById,
    usersStore,
} from './data/users';

const NETWORK_DELAY_MS = 350;

// Изменяемые копии моков для CRUD-операций
const doctorsStore: Doctor[] = [...doctorsMock];
const doctorViewsStore: DoctorView[] = [...doctorViewsMock];
const appointmentsStore: Appointment[] = [...appointmentsMock];

const minutesFromTime = (time: string): number => {
    const [h = 0, m = 0] = time.split(':').map(Number);
    return h * 60 + m;
};

const intervalsOverlap = (
    a: { startTime: string; endTime: string },
    b: { startTime: string; endTime: string },
): boolean => {
    const aStart = minutesFromTime(a.startTime);
    const aEnd = minutesFromTime(a.endTime);
    const bStart = minutesFromTime(b.startTime);
    const bEnd = minutesFromTime(b.endTime);
    return aStart < bEnd && bStart < aEnd;
};

const findRoomConflict = (
    candidate: DoctorSchedule,
    excludeId?: string,
): DoctorSchedule | undefined =>
    schedulesStore.find(
        (item) =>
            item.id !== excludeId &&
            item.workDate === candidate.workDate &&
            item.room === candidate.room &&
            intervalsOverlap(item, candidate),
    );

const buildToken = (userId: string): string =>
    `mock-token-${userId}-${Date.now()}`;

const userIdFromToken = (token: string | null): string | null => {
    if (!token) {
        return null;
    }
    const match = /^mock-token-([^-]+(?:-[^-]+)*)-\d+$/.exec(token);
    return match ? match[1] ?? null : null;
};

const getUserFromAuthHeader = (request: Request) => {
    const auth = request.headers.get('authorization');
    const token = auth?.replace(/^Bearer\s+/i, '') ?? null;
    const userId = userIdFromToken(token);
    if (!userId) {
        return null;
    }
    return findUserById(userId) ?? null;
};

const findDoctorView = (doctorId: string): DoctorView | undefined =>
    doctorViewsStore.find((d) => d.id === doctorId);

// timeSlotId генерируется фронтом как slot-{doctorId}-{YYYYMMDD}-{HHMM}.
// В реальном бэке time_slots — таблица; для мока достаточно распарсить id.
const scheduledAtFromSlotId = (slotId: string): string => {
    const match = /^slot-.+-(\d{8})-(\d{2})(\d{2})$/.exec(slotId);
    if (!match) {
        return new Date().toISOString();
    }
    const [, ymd, hh, mm] = match;
    if (!ymd) return new Date().toISOString();
    const year = Number(ymd.slice(0, 4));
    const month = Number(ymd.slice(4, 6)) - 1;
    const day = Number(ymd.slice(6, 8));
    const date = new Date(year, month, day, Number(hh), Number(mm), 0, 0);
    return date.toISOString();
};

// Хранилище паролей: в продакшене они хэшируются на бэке и сюда не приходят.
// В моке держим plain — пользователь может поменять, и логин начнёт проверять.
const passwordsStore: Record<string, string> = {};

export const handlers = [
    // ============================ Public catalog ============================

    http.get('/api/doctors', async () => {
        await delay(NETWORK_DELAY_MS);
        return HttpResponse.json(doctorViewsStore);
    }),

    http.get('/api/doctors/:id', async ({ params }) => {
        await delay(NETWORK_DELAY_MS);
        const doctor = doctorViewsStore.find(
            (item) => item.id === params['id'],
        );
        if (!doctor) {
            return new HttpResponse(null, { status: 404 });
        }
        return HttpResponse.json(doctor);
    }),

    // Доступные 30-минутные слоты конкретного врача на конкретный день.
    http.get('/api/doctors/:id/slots', async ({ params, request }) => {
        await delay(NETWORK_DELAY_MS);
        const url = new URL(request.url);
        const date = url.searchParams.get('date');
        const doctorId = String(params['id']);
        if (!date) {
            return HttpResponse.json([], { status: 200 });
        }
        const doctorSchedules = schedulesStore.filter(
            (s) => s.doctorId === doctorId && s.workDate === date,
        );
        // Занятые HH:MM слоты этого врача на эту дату (по appointmentsStore).
        const takenStarts = new Set<string>();
        for (const apt of appointmentsStore) {
            if (apt.doctorId !== doctorId) continue;
            if (apt.status === 'cancelled') continue;
            const dt = new Date(apt.scheduledAt);
            if (Number.isNaN(dt.getTime())) continue;
            if (dt.toISOString().slice(0, 10) !== date) continue;
            const hh = String(dt.getHours()).padStart(2, '0');
            const mm = String(dt.getMinutes()).padStart(2, '0');
            takenStarts.add(`${hh}:${mm}`);
        }
        const dateCompact = date.replace(/-/g, '');
        const slots = [];
        for (const sched of doctorSchedules) {
            const startMin = minutesFromTime(sched.startTime);
            const endMin = minutesFromTime(sched.endTime);
            for (let m = startMin; m + 30 <= endMin; m += 30) {
                const sh = String(Math.floor(m / 60)).padStart(2, '0');
                const sm = String(m % 60).padStart(2, '0');
                const eh = String(Math.floor((m + 30) / 60)).padStart(2, '0');
                const em = String((m + 30) % 60).padStart(2, '0');
                const startTime = `${sh}:${sm}`;
                const endTime = `${eh}:${em}`;
                // Детерминированно занимаем часть слотов, чтобы фронт показал
                // реалистичную картину даже на «пустой» дате.
                const hash =
                    [...(doctorId + dateCompact + startTime)].reduce(
                        (acc, ch) => acc + ch.charCodeAt(0),
                        0,
                    ) % 5;
                const taken = takenStarts.has(startTime) || hash === 0;
                slots.push({
                    id: `slot-${doctorId}-${dateCompact}-${sh}${sm}`,
                    startTime,
                    endTime,
                    status: taken ? 'taken' : 'free',
                });
            }
        }
        return HttpResponse.json(slots);
    }),

    // ============================ Profile ===================================

    http.get('/api/profile', async ({ request }) => {
        await delay(NETWORK_DELAY_MS);
        const user = getUserFromAuthHeader(request);
        if (!user) {
            return new HttpResponse(null, { status: 401 });
        }
        return HttpResponse.json(user);
    }),

    http.patch<never, UpdateProfilePayload>(
        '/api/profile',
        async ({ request }) => {
            await delay(NETWORK_DELAY_MS);
            const user = getUserFromAuthHeader(request);
            if (!user) {
                return new HttpResponse(null, { status: 401 });
            }
            // Врач не может редактировать профиль.
            if (user.role === 'doctor') {
                return HttpResponse.json(
                    { message: 'Доступ запрещён' },
                    { status: 403 },
                );
            }
            const body = await request.json();
            user.fullName = body.fullName;
            user.email = body.email;
            user.phone = body.phone;
            user.birth = body.birth;
            return HttpResponse.json(user);
        },
    ),

    http.post<never, ChangePasswordPayload>(
        '/api/profile/password',
        async ({ request }) => {
            await delay(NETWORK_DELAY_MS);
            const user = getUserFromAuthHeader(request);
            if (!user) {
                return new HttpResponse(null, { status: 401 });
            }
            const body = await request.json();
            const expected = passwordsStore[user.id];
            if (
                expected !== undefined &&
                expected !== body.currentPassword
            ) {
                return HttpResponse.json(
                    { message: 'Текущий пароль введён неверно' },
                    { status: 400 },
                );
            }
            if (!body.newPassword || body.newPassword.length < 6) {
                return HttpResponse.json(
                    { message: 'Новый пароль слишком короткий' },
                    { status: 400 },
                );
            }
            passwordsStore[user.id] = body.newPassword;
            return new HttpResponse(null, { status: 204 });
        },
    ),

    // ============================ Patient: appointments =====================

    http.get('/api/appointments/me', async ({ request }) => {
        await delay(NETWORK_DELAY_MS);
        const user = getUserFromAuthHeader(request);
        if (!user) {
            return new HttpResponse(null, { status: 401 });
        }
        const items = appointmentsStore.filter(
            (item) => item.patientId === user.id,
        );
        return HttpResponse.json(items);
    }),

    http.post<never, CreateAppointmentPayload>(
        '/api/appointments',
        async ({ request }) => {
            await delay(NETWORK_DELAY_MS);
            const user = getUserFromAuthHeader(request);
            if (!user) {
                return new HttpResponse(null, { status: 401 });
            }
            const payload = await request.json();
            const doctor = findDoctorView(payload.doctorId);
            if (!doctor) {
                return HttpResponse.json(
                    { message: 'Врач не найден' },
                    { status: 400 },
                );
            }
            if (!payload.reason || payload.reason.trim().length < 3) {
                return HttpResponse.json(
                    { message: 'Укажите причину визита' },
                    { status: 400 },
                );
            }
            const created: Appointment = {
                id: `apt-${Date.now()}`,
                patientId: user.id,
                patientName: user.fullName,
                patientBirth: user.birth,
                patientPhone: user.phone,
                patientEmail: user.email,
                doctorId: payload.doctorId,
                timeSlotId: payload.timeSlotId,
                scheduledAt: scheduledAtFromSlotId(payload.timeSlotId),
                doctorName: doctor.fullName,
                doctorSpecialization: doctor.specialization,
                status: 'scheduled',
                reason: payload.reason.trim(),
            };
            appointmentsStore.unshift(created);
            return HttpResponse.json(created, { status: 201 });
        },
    ),

    // Пациент отменяет свою запись (SCHEDULED/APPROVED → CANCELLED).
    http.patch<{ id: string }, { reason?: string }>(
        '/api/appointments/:id/cancel',
        async ({ params, request }) => {
            await delay(NETWORK_DELAY_MS);
            const user = getUserFromAuthHeader(request);
            if (!user) {
                return new HttpResponse(null, { status: 401 });
            }
            const item = appointmentsStore.find((a) => a.id === params.id);
            if (!item || item.patientId !== user.id) {
                return new HttpResponse(null, { status: 404 });
            }
            if (item.status !== 'scheduled' && item.status !== 'approved') {
                return HttpResponse.json(
                    { message: 'Запись нельзя отменить в текущем статусе' },
                    { status: 409 },
                );
            }
            const body = await request
                .json()
                .catch(() => ({ reason: undefined }));
            item.status = 'cancelled';
            if (body.reason) item.reason = body.reason;
            return HttpResponse.json(item);
        },
    ),

    // ============================ Auth ======================================

    http.post<never, AuthCredentials>('/api/auth/login', async ({ request }) => {
        await delay(NETWORK_DELAY_MS);
        const { email, password } = await request.json();
        if (!email || !password) {
            return HttpResponse.json(
                { message: 'Введите email и пароль' },
                { status: 400 },
            );
        }
        const user = findUserByEmail(email);
        if (!user) {
            return HttpResponse.json(
                { message: 'Пользователь не найден' },
                { status: 401 },
            );
        }
        // Если пользователь когда-либо менял пароль — проверяем.
        const expected = passwordsStore[user.id];
        if (expected !== undefined && expected !== password) {
            return HttpResponse.json(
                { message: 'Неверный пароль' },
                { status: 401 },
            );
        }
        const response: AuthResponse = {
            token: buildToken(user.id),
            user,
        };
        return HttpResponse.json(response);
    }),

    http.post<never, RegisterPayload>(
        '/api/auth/register',
        async ({ request }) => {
            await delay(NETWORK_DELAY_MS);
            const payload = await request.json();
            if (!payload.email || !payload.password || !payload.fullName) {
                return HttpResponse.json(
                    { message: 'Заполните все обязательные поля' },
                    { status: 400 },
                );
            }
            // Регистрация всегда создаёт пациента; роль фиксированная.
            const response: AuthResponse = {
                token: buildToken(userMock.id),
                user: {
                    ...userMock,
                    email: payload.email,
                    fullName: payload.fullName,
                    phone: payload.phone,
                    role: 'patient',
                },
            };
            return HttpResponse.json(response, { status: 201 });
        },
    ),

    http.post('/api/auth/logout', async () => {
        await delay(NETWORK_DELAY_MS);
        return new HttpResponse(null, { status: 204 });
    }),

    // ============================ Doctor cabinet =============================

    http.get('/api/doctor-shift', async ({ request }) => {
        await delay(NETWORK_DELAY_MS);
        const user = getUserFromAuthHeader(request);
        if (!user || user.role !== 'doctor') {
            return new HttpResponse(null, { status: 403 });
        }
        if (!DOCTOR_USER_TO_DOCTOR_ID[user.id]) {
            return HttpResponse.json(
                { message: 'У пользователя нет привязанного профиля врача' },
                { status: 404 },
            );
        }
        return HttpResponse.json(doctorShiftStore);
    }),

    http.get('/api/doctor-shift/appointments/:id', async ({ params }) => {
        await delay(NETWORK_DELAY_MS);
        const appointment = doctorShiftStore.appointments.find(
            (item) => item.id === params.id,
        );
        if (!appointment) {
            return HttpResponse.json(
                { message: 'Запись не найдена' },
                { status: 404 },
            );
        }
        const patient = patientDetailsStore[appointment.patient.id];
        if (!patient) {
            return HttpResponse.json(
                { message: 'Карточка пациента не найдена' },
                { status: 404 },
            );
        }
        const details: ShiftAppointmentDetails = {
            ...appointment,
            patient,
        };
        return HttpResponse.json(details);
    }),

    http.patch<
        { id: string },
        {
            status: ShiftAppointmentStatus;
            complaints?: string;
            diagnosisIcd10?: string;
            recommendations?: string;
        }
    >('/api/doctor-shift/appointments/:id', async ({ params, request }) => {
        await delay(NETWORK_DELAY_MS);
        const body = await request.json();
        const appointment = doctorShiftStore.appointments.find(
            (item) => item.id === params.id,
        );
        if (!appointment) {
            return HttpResponse.json(
                { message: 'Запись не найдена' },
                { status: 404 },
            );
        }
        appointment.status = body.status;
        if (body.complaints !== undefined) {
            appointment.complaints = body.complaints;
        }
        if (body.diagnosisIcd10 !== undefined) {
            appointment.diagnosisIcd10 = body.diagnosisIcd10;
        }
        if (body.recommendations !== undefined) {
            appointment.recommendations = body.recommendations;
        }

        // Транзакционно: при completed создаём medical_record.
        if (body.status === 'completed') {
            const existing = medicalRecordsStore.find(
                (item) => item.appointmentId === appointment.id,
            );
            const record: MedicalRecord = {
                id: existing?.id ?? `rec-${Date.now()}`,
                appointmentId: appointment.id,
                patientId: appointment.patient.id,
                doctorId: doctorShiftStore.doctor.id,
                doctorName: doctorShiftStore.doctor.fullName,
                doctorSpecialization: doctorShiftStore.doctor.specialization,
                completedAt: new Date().toISOString(),
                complaints: body.complaints ?? appointment.complaints ?? '',
                diagnosisIcd10:
                    body.diagnosisIcd10 ?? appointment.diagnosisIcd10 ?? '',
                recommendations:
                    body.recommendations ?? appointment.recommendations ?? '',
            };
            if (existing) {
                Object.assign(existing, record);
            } else {
                medicalRecordsStore.unshift(record);
            }
        }

        return HttpResponse.json(appointment);
    }),

    // ====================== Patient: medical records ========================

    http.get('/api/me/medical-records', async ({ request }) => {
        await delay(NETWORK_DELAY_MS);
        const user = getUserFromAuthHeader(request);
        if (!user) {
            return new HttpResponse(null, { status: 401 });
        }
        const items = medicalRecordsStore.filter(
            (item) => item.patientId === user.id,
        );
        return HttpResponse.json(items);
    }),

    http.get('/api/me/medical-records/:id', async ({ params, request }) => {
        await delay(NETWORK_DELAY_MS);
        const user = getUserFromAuthHeader(request);
        if (!user) {
            return new HttpResponse(null, { status: 401 });
        }
        const item = medicalRecordsStore.find((r) => r.id === params.id);
        if (!item || item.patientId !== user.id) {
            return new HttpResponse(null, { status: 404 });
        }
        return HttpResponse.json(item);
    }),

    // ====================== Doctor: read-only schedule ======================

    http.get('/api/doctor/schedule', async ({ request }) => {
        await delay(NETWORK_DELAY_MS);
        const user = getUserFromAuthHeader(request);
        if (!user || user.role !== 'doctor') {
            return new HttpResponse(null, { status: 403 });
        }
        const doctorId = DOCTOR_USER_TO_DOCTOR_ID[user.id];
        if (!doctorId) {
            return HttpResponse.json([]);
        }
        const items = schedulesStore.filter((s) => s.doctorId === doctorId);
        return HttpResponse.json(items);
    }),

    // ============================ Admin endpoints ============================

    http.get('/api/admin/stats', async () => {
        await delay(NETWORK_DELAY_MS);
        const byStatus: Record<AppointmentStatus, number> = {
            scheduled: 0,
            approved: 0,
            completed: 0,
            cancelled: 0,
            no_show: 0,
        };
        const specializationCounts: Record<string, number> = {};
        for (const item of appointmentsStore) {
            byStatus[item.status] = (byStatus[item.status] ?? 0) + 1;
            specializationCounts[item.doctorSpecialization] =
                (specializationCounts[item.doctorSpecialization] ?? 0) + 1;
        }
        const bySpecialization = Object.entries(specializationCounts)
            .map(([specialization, count]) => ({ specialization, count }))
            .sort((a, b) => b.count - a.count);
        return HttpResponse.json({
            totalAppointments: appointmentsStore.length,
            byStatus,
            bySpecialization,
        });
    }),

    http.get('/api/admin/schedules', async () => {
        await delay(NETWORK_DELAY_MS);
        return HttpResponse.json(schedulesStore);
    }),

    http.post<
        never,
        Omit<DoctorSchedule, 'id' | 'doctorName' | 'doctorSpecialization'>
    >('/api/admin/schedules', async ({ request }) => {
        await delay(NETWORK_DELAY_MS);
        const body = await request.json();
        const doctor = findDoctorView(body.doctorId);
        if (!doctor) {
            return HttpResponse.json(
                { message: 'Врач не найден' },
                { status: 400 },
            );
        }
        const candidate: DoctorSchedule = {
            id: `sch-${Date.now()}`,
            doctorId: body.doctorId,
            doctorName: doctor.fullName,
            doctorSpecialization: doctor.specialization,
            workDate: body.workDate,
            startTime: body.startTime,
            endTime: body.endTime,
            room: body.room,
        };
        const conflict = findRoomConflict(candidate);
        if (conflict) {
            return HttpResponse.json(
                {
                    message: `Конфликт кабинета №${conflict.room} с ${conflict.doctorName} (${conflict.startTime}–${conflict.endTime})`,
                },
                { status: 409 },
            );
        }
        schedulesStore.unshift(candidate);
        return HttpResponse.json(candidate, { status: 201 });
    }),

    http.put<
        { id: string },
        Omit<DoctorSchedule, 'id' | 'doctorName' | 'doctorSpecialization'>
    >('/api/admin/schedules/:id', async ({ params, request }) => {
        await delay(NETWORK_DELAY_MS);
        const body = await request.json();
        const idx = schedulesStore.findIndex((s) => s.id === params.id);
        if (idx === -1) {
            return new HttpResponse(null, { status: 404 });
        }
        const doctor = findDoctorView(body.doctorId);
        if (!doctor) {
            return HttpResponse.json(
                { message: 'Врач не найден' },
                { status: 400 },
            );
        }
        const updated: DoctorSchedule = {
            id: params.id,
            doctorId: body.doctorId,
            doctorName: doctor.fullName,
            doctorSpecialization: doctor.specialization,
            workDate: body.workDate,
            startTime: body.startTime,
            endTime: body.endTime,
            room: body.room,
        };
        const conflict = findRoomConflict(updated, params.id);
        if (conflict) {
            return HttpResponse.json(
                {
                    message: `Конфликт кабинета №${conflict.room} с ${conflict.doctorName} (${conflict.startTime}–${conflict.endTime})`,
                },
                { status: 409 },
            );
        }
        schedulesStore[idx] = updated;
        return HttpResponse.json(updated);
    }),

    http.delete('/api/admin/schedules/:id', async ({ params }) => {
        await delay(NETWORK_DELAY_MS);
        const idx = schedulesStore.findIndex((s) => s.id === params.id);
        if (idx === -1) {
            return new HttpResponse(null, { status: 404 });
        }
        schedulesStore.splice(idx, 1);
        return new HttpResponse(null, { status: 204 });
    }),

    http.get('/api/admin/appointments', async ({ request }) => {
        await delay(NETWORK_DELAY_MS);
        const url = new URL(request.url);
        const status = url.searchParams.get('status');
        const doctorId = url.searchParams.get('doctorId');
        let items = [...appointmentsStore];
        if (status) {
            items = items.filter((a) => a.status === status);
        }
        if (doctorId) {
            items = items.filter((a) => a.doctorId === doctorId);
        }
        return HttpResponse.json(items);
    }),

    http.patch<
        { id: string },
        {
            doctorId?: string;
            timeSlotId?: string;
            reason?: string;
            status?: AppointmentStatus;
        }
    >('/api/admin/appointments/:id', async ({ params, request }) => {
        await delay(NETWORK_DELAY_MS);
        const body = await request.json();
        const item = appointmentsStore.find((a) => a.id === params.id);
        if (!item) {
            return new HttpResponse(null, { status: 404 });
        }
        if (body.doctorId !== undefined) {
            const doctor = findDoctorView(body.doctorId);
            if (!doctor) {
                return HttpResponse.json(
                    { message: 'Врач не найден' },
                    { status: 400 },
                );
            }
            item.doctorId = body.doctorId;
            item.doctorName = doctor.fullName;
            item.doctorSpecialization = doctor.specialization;
        }
        if (body.timeSlotId !== undefined) {
            item.timeSlotId = body.timeSlotId;
            item.scheduledAt = scheduledAtFromSlotId(body.timeSlotId);
        }
        if (body.reason !== undefined) {
            item.reason = body.reason;
        }
        if (body.status !== undefined) {
            item.status = body.status;
        }
        return HttpResponse.json(item);
    }),

    // ============================ Admin: doctors ============================

    http.get('/api/admin/doctors', async () => {
        await delay(NETWORK_DELAY_MS);
        return HttpResponse.json(doctorViewsStore);
    }),

    http.get('/api/admin/doctors/:id', async ({ params }) => {
        await delay(NETWORK_DELAY_MS);
        const doctor = doctorViewsStore.find((d) => d.id === params['id']);
        if (!doctor) {
            return new HttpResponse(null, { status: 404 });
        }
        return HttpResponse.json(doctor);
    }),

    http.post<
        never,
        {
            fullName: string;
            email: string;
            phone: string;
            birth: string;
            password: string;
            specialization: DoctorView['specialization'];
            qualification: string;
            price: number;
            avatar?: string;
        }
    >('/api/admin/doctors', async ({ request }) => {
        await delay(NETWORK_DELAY_MS);
        const body = await request.json();
        if (
            !body.fullName ||
            !body.email ||
            !body.phone ||
            !body.birth ||
            !body.password ||
            !body.specialization ||
            !body.qualification
        ) {
            return HttpResponse.json(
                { message: 'Заполните все поля врача' },
                { status: 400 },
            );
        }
        if (findUserByEmail(body.email)) {
            return HttpResponse.json(
                { message: 'Пользователь с таким email уже существует' },
                { status: 409 },
            );
        }
        const userId = `user-doc-${Date.now()}`;
        const doctorId = `doc-${Date.now()}`;
        usersStore.push({
            id: userId,
            fullName: body.fullName,
            email: body.email,
            phone: body.phone,
            birth: body.birth,
            role: 'doctor',
        });
        passwordsStore[userId] = body.password;
        const doctor: Doctor = {
            id: doctorId,
            userId,
            specialization: body.specialization,
            qualification: body.qualification,
            price: body.price,
            ...(body.avatar ? { avatar: body.avatar } : {}),
        };
        doctorsStore.unshift(doctor);
        const view: DoctorView = {
            ...doctor,
            fullName: body.fullName,
            email: body.email,
            phone: body.phone,
            birth: body.birth,
        };
        doctorViewsStore.unshift(view);
        return HttpResponse.json(view, { status: 201 });
    }),

    http.put<
        { id: string },
        {
            fullName: string;
            email: string;
            phone: string;
            birth: string;
            specialization: DoctorView['specialization'];
            qualification: string;
            price: number;
            avatar?: string;
        }
    >('/api/admin/doctors/:id', async ({ params, request }) => {
        await delay(NETWORK_DELAY_MS);
        const body = await request.json();
        const idx = doctorsStore.findIndex((d) => d.id === params.id);
        const viewIdx = doctorViewsStore.findIndex(
            (d) => d.id === params.id,
        );
        if (idx === -1 || viewIdx === -1) {
            return new HttpResponse(null, { status: 404 });
        }
        const existing = doctorsStore[idx];
        if (!existing) {
            return new HttpResponse(null, { status: 404 });
        }
        const user = findUserById(existing.userId);
        if (user) {
            user.fullName = body.fullName;
            user.email = body.email;
            user.phone = body.phone;
            user.birth = body.birth;
        }
        const updatedDoctor: Doctor = {
            id: existing.id,
            userId: existing.userId,
            specialization: body.specialization,
            qualification: body.qualification,
            price: body.price,
            ...(body.avatar !== undefined
                ? { avatar: body.avatar }
                : existing.avatar
                  ? { avatar: existing.avatar }
                  : {}),
        };
        doctorsStore[idx] = updatedDoctor;
        const updatedView: DoctorView = {
            ...updatedDoctor,
            fullName: body.fullName,
            email: body.email,
            phone: body.phone,
            birth: body.birth,
        };
        doctorViewsStore[viewIdx] = updatedView;
        return HttpResponse.json(updatedView);
    }),

    http.delete('/api/admin/doctors/:id', async ({ params }) => {
        await delay(NETWORK_DELAY_MS);
        const idx = doctorsStore.findIndex((d) => d.id === params.id);
        if (idx === -1) {
            return new HttpResponse(null, { status: 404 });
        }
        const doctor = doctorsStore[idx];
        if (!doctor) {
            return new HttpResponse(null, { status: 404 });
        }
        doctorsStore.splice(idx, 1);
        const viewIdx = doctorViewsStore.findIndex(
            (d) => d.id === params.id,
        );
        if (viewIdx !== -1) doctorViewsStore.splice(viewIdx, 1);
        const userIdx = usersStore.findIndex((u) => u.id === doctor.userId);
        if (userIdx !== -1) usersStore.splice(userIdx, 1);
        return new HttpResponse(null, { status: 204 });
    }),
];
