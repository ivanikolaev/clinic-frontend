import type {
    DoctorShift,
    PatientDetails,
    ShiftAppointment,
    ShiftDoctor,
} from '@/types/doctorShift';

// Часы и длительность смены, используются для генерации слотов на сегодня
const SHIFT_START_HOUR = 9;
const SHIFT_END_HOUR = 18;
const SLOT_DURATION_MINUTES = 30;

const buildTodayAt = (hours: number, minutes: number): string => {
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
};

const buildPastDate = (daysAgo: number, hours = 10): string => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(hours, 0, 0, 0);
    return date.toISOString();
};

const shiftDoctorMock: ShiftDoctor = {
    id: 'doc-shift-001',
    fullName: 'Виноградова Анна Сергеевна',
    specialization: 'therapist',
    room: 'Кабинет 312',
    avatar: 'https://i.pravatar.cc/240?img=32',
};

// Подробности по пациентам — только то, что есть в БД (users + история).
export const patientDetailsStore: Record<string, PatientDetails> = {
    'pat-101': {
        id: 'pat-101',
        fullName: 'Соколов Андрей Викторович',
        email: 'sokolov.a@example.com',
        phone: '+7 (916) 220-31-15',
        birth: '1987-04-12',
        visitHistory: [
            {
                id: 'visit-101-1',
                visitedAt: buildPastDate(45, 11),
                doctorName: 'Виноградова Анна Сергеевна',
                doctorSpecialization: 'therapist',
                diagnosisIcd10: 'J06.9',
                complaints: 'Кашель, насморк, общая слабость',
                recommendations:
                    'Постельный режим 5 дней, обильное питьё, парацетамол при температуре выше 38.',
            },
            {
                id: 'visit-101-2',
                visitedAt: buildPastDate(180, 14),
                doctorName: 'Петров Александр Николаевич',
                doctorSpecialization: 'cardiologist',
                diagnosisIcd10: 'I10',
                complaints: 'Эпизоды повышения АД до 150/95',
                recommendations:
                    'Контроль АД 2 раза в день, ограничение соли, лизиноприл 5 мг утром.',
            },
        ],
    },
    'pat-102': {
        id: 'pat-102',
        fullName: 'Кравченко Ольга Ивановна',
        email: 'kravchenko.o@example.com',
        phone: '+7 (985) 412-77-09',
        birth: '1992-09-04',
        visitHistory: [
            {
                id: 'visit-102-1',
                visitedAt: buildPastDate(90, 9),
                doctorName: 'Виноградова Анна Сергеевна',
                doctorSpecialization: 'therapist',
                diagnosisIcd10: 'Z00.0',
                complaints: 'Жалоб нет, профосмотр',
                recommendations:
                    'Контрольный осмотр через 12 месяцев, общий анализ крови раз в год.',
            },
        ],
    },
    'pat-103': {
        id: 'pat-103',
        fullName: 'Лебедев Михаил Юрьевич',
        email: 'lebedev.m@example.com',
        phone: '+7 (903) 117-58-42',
        birth: '1965-12-21',
        visitHistory: [
            {
                id: 'visit-103-1',
                visitedAt: buildPastDate(30, 10),
                doctorName: 'Петров Александр Николаевич',
                doctorSpecialization: 'cardiologist',
                diagnosisIcd10: 'I11.9',
                complaints: 'АД до 170/100, головные боли',
                recommendations:
                    'Эналаприл 10 мг 2 раза в день, амлодипин 5 мг утром, контроль через 2 недели.',
            },
            {
                id: 'visit-103-2',
                visitedAt: buildPastDate(120, 13),
                doctorName: 'Виноградова Анна Сергеевна',
                doctorSpecialization: 'therapist',
                diagnosisIcd10: 'K29.5',
                complaints: 'Боли в эпигастрии после еды',
                recommendations:
                    'Диета №1, омепразол 20 мг утром натощак 4 недели.',
            },
            {
                id: 'visit-103-3',
                visitedAt: buildPastDate(365, 9),
                doctorName: 'Соколова Елена Викторовна',
                doctorSpecialization: 'neurologist',
                diagnosisIcd10: 'M42.16',
                complaints: 'Боли в пояснице при физических нагрузках',
                recommendations:
                    'ЛФК, плавание 2 раза в неделю, при болях — мелоксикам 7,5 мг.',
            },
        ],
    },
    'pat-104': {
        id: 'pat-104',
        fullName: 'Гусева Мария Александровна',
        email: 'guseva.m@example.com',
        phone: '+7 (926) 808-14-77',
        birth: '2001-06-30',
        visitHistory: [
            {
                id: 'visit-104-1',
                visitedAt: buildPastDate(14, 11),
                doctorName: 'Виноградова Анна Сергеевна',
                doctorSpecialization: 'therapist',
                diagnosisIcd10: 'J06.9',
                complaints: 'Боль в горле, заложенность носа',
                recommendations:
                    'Симптоматическая терапия, повторный осмотр через 10 дней.',
            },
        ],
    },
    'pat-105': {
        id: 'pat-105',
        fullName: 'Тимофеев Никита Дмитриевич',
        email: 'timofeev.n@example.com',
        phone: '+7 (965) 334-90-21',
        birth: '1979-02-18',
        visitHistory: [
            {
                id: 'visit-105-1',
                visitedAt: buildPastDate(60, 16),
                doctorName: 'Михайлова Светлана Борисовна',
                doctorSpecialization: 'orthopedist',
                diagnosisIcd10: 'M54.5',
                complaints: 'Боли в пояснице, ограничение подвижности',
                recommendations:
                    'Мидокалм 150 мг 2 раза в день, мовалис 7,5 мг 7 дней, ЛФК.',
            },
            {
                id: 'visit-105-2',
                visitedAt: buildPastDate(220, 10),
                doctorName: 'Виноградова Анна Сергеевна',
                doctorSpecialization: 'therapist',
                diagnosisIcd10: 'Z00.0',
                complaints: 'Жалоб нет, диспансерный осмотр',
                recommendations: 'Контрольный осмотр через год.',
            },
        ],
    },
};

type SlotSeed = {
    startHour: number;
    startMinute: number;
    status: ShiftAppointment['status'];
    reason: string;
    patientId: string;
};

const slotSeeds: SlotSeed[] = [
    {
        startHour: 9,
        startMinute: 0,
        status: 'completed',
        reason: 'Жалобы на головную боль и повышенную утомляемость',
        patientId: 'pat-101',
    },
    {
        startHour: 10,
        startMinute: 0,
        status: 'completed',
        reason: 'Профилактический осмотр, оформление справки',
        patientId: 'pat-102',
    },
    {
        startHour: 11,
        startMinute: 30,
        status: 'approved',
        reason: 'Повышенное давление, подбор терапии',
        patientId: 'pat-103',
    },
    {
        startHour: 13,
        startMinute: 0,
        status: 'approved',
        reason: 'Контроль анализов после ОРВИ',
        patientId: 'pat-104',
    },
    {
        startHour: 15,
        startMinute: 30,
        status: 'approved',
        reason: 'Боли в области поясницы, направление на УЗИ',
        patientId: 'pat-105',
    },
];

const buildAppointments = (): ShiftAppointment[] =>
    slotSeeds.map((seed, index) => {
        const patient = patientDetailsStore[seed.patientId];
        if (!patient) {
            throw new Error(`Patient ${seed.patientId} not found in mock data`);
        }
        const appointment: ShiftAppointment = {
            id: `shift-apt-${index + 1}`,
            scheduledAt: buildTodayAt(seed.startHour, seed.startMinute),
            durationMinutes: SLOT_DURATION_MINUTES,
            status: seed.status,
            reason: seed.reason,
            patient: {
                id: patient.id,
                fullName: patient.fullName,
                email: patient.email,
                phone: patient.phone,
                birth: patient.birth,
            },
        };
        if (seed.status === 'completed') {
            appointment.complaints =
                index === 0
                    ? 'Сильная головная боль с пульсацией в висках'
                    : 'Жалоб нет, плановый осмотр';
            appointment.diagnosisIcd10 = index === 0 ? 'G43.0' : 'Z00.0';
            appointment.recommendations =
                index === 0
                    ? 'Суматриптан 50 мг при приступе, режим сна, ведение дневника.'
                    : 'Контрольный осмотр через 12 месяцев.';
        }
        return appointment;
    });

export const doctorShiftStore: DoctorShift = {
    doctor: shiftDoctorMock,
    shiftStart: buildTodayAt(SHIFT_START_HOUR, 0),
    shiftEnd: buildTodayAt(SHIFT_END_HOUR, 0),
    appointments: buildAppointments(),
};
