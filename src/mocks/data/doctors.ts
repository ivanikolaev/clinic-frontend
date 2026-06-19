import type { Doctor, DoctorSpecialization, DoctorView } from '@/types/doctor';
import type { User } from '@/types/user';

type DoctorSeed = {
    id: string;
    userId: string;
    fullName: string;
    email: string;
    phone: string;
    birth: string;
    specialization: DoctorSpecialization;
    qualification: string;
    price: number;
    avatar: string;
};

// Сидовый список врачей. Каждый seed разворачивается в две записи:
// User (роль 'doctor') и Doctor (FK на user). Первое предложение
// qualification — это стаж, далее идёт описание специалиста.
const seeds: DoctorSeed[] = [
    {
        id: 'doc-001',
        userId: 'user-doc-001',
        fullName: 'Иванова Мария Сергеевна',
        email: 'ivanova.m@clinic.ru',
        phone: '+7 (495) 100-00-01',
        birth: '1983-04-12',
        specialization: 'therapist',
        qualification:
            '12 лет опыта. Врач-терапевт высшей категории. Ведёт диагностику и лечение заболеваний внутренних органов у взрослых.',
        price: 2500,
        avatar: 'https://i.pravatar.cc/240?img=1',
    },
    {
        id: 'doc-002',
        userId: 'user-doc-002',
        fullName: 'Петров Александр Николаевич',
        email: 'petrov.a@clinic.ru',
        phone: '+7 (495) 100-00-02',
        birth: '1978-09-23',
        specialization: 'cardiologist',
        qualification:
            '18 лет опыта. Кандидат медицинских наук. Специализируется на нарушениях ритма сердца и артериальной гипертензии.',
        price: 3500,
        avatar: 'https://i.pravatar.cc/240?img=12',
    },
    {
        id: 'doc-003',
        userId: 'user-doc-003',
        fullName: 'Соколова Елена Викторовна',
        email: 'sokolova.e@clinic.ru',
        phone: '+7 (495) 100-00-03',
        birth: '1981-02-17',
        specialization: 'neurologist',
        qualification:
            '15 лет опыта. Невролог-эпилептолог. Ведёт пациентов с головными болями, нарушениями сна и неврологическими расстройствами.',
        price: 3200,
        avatar: 'https://i.pravatar.cc/240?img=5',
    },
    {
        id: 'doc-004',
        userId: 'user-doc-004',
        fullName: 'Кузнецов Дмитрий Олегович',
        email: 'kuznetsov.d@clinic.ru',
        phone: '+7 (495) 100-00-04',
        birth: '1987-11-30',
        specialization: 'pediatrician',
        qualification:
            '9 лет опыта. Педиатр, аллерголог. Наблюдает детей с рождения до 18 лет. Сертифицирован по вакцинопрофилактике.',
        price: 2200,
        avatar: 'https://i.pravatar.cc/240?img=14',
    },
    {
        id: 'doc-005',
        userId: 'user-doc-005',
        fullName: 'Морозова Анастасия Игоревна',
        email: 'morozova.a@clinic.ru',
        phone: '+7 (495) 100-00-05',
        birth: '1989-06-04',
        specialization: 'dermatologist',
        qualification:
            '7 лет опыта. Дерматовенеролог, косметолог. Лечение акне, экзем и хронических кожных заболеваний.',
        price: 2800,
        avatar: 'https://i.pravatar.cc/240?img=9',
    },
    {
        id: 'doc-006',
        userId: 'user-doc-006',
        fullName: 'Васильев Сергей Андреевич',
        email: 'vasilev.s@clinic.ru',
        phone: '+7 (495) 100-00-06',
        birth: '1974-01-19',
        specialization: 'surgeon',
        qualification:
            '22 года опыта. Хирург общей практики, врач высшей категории. Опыт малоинвазивных операций более 1500 случаев.',
        price: 4000,
        avatar: 'https://i.pravatar.cc/240?img=15',
    },
    {
        id: 'doc-007',
        userId: 'user-doc-007',
        fullName: 'Новикова Ольга Дмитриевна',
        email: 'novikova.o@clinic.ru',
        phone: '+7 (495) 100-00-07',
        birth: '1984-07-21',
        specialization: 'ophthalmologist',
        qualification:
            '11 лет опыта. Офтальмолог. Подбор очков и контактных линз, лечение синдрома сухого глаза.',
        price: 2700,
        avatar: 'https://i.pravatar.cc/240?img=20',
    },
    {
        id: 'doc-008',
        userId: 'user-doc-008',
        fullName: 'Андреев Илья Викторович',
        email: 'andreev.i@clinic.ru',
        phone: '+7 (495) 100-00-08',
        birth: '1982-03-05',
        specialization: 'endocrinologist',
        qualification:
            '14 лет опыта. Эндокринолог-диабетолог. Ведение пациентов с сахарным диабетом, заболеваниями щитовидной железы.',
        price: 3000,
        avatar: 'https://i.pravatar.cc/240?img=33',
    },
    {
        id: 'doc-009',
        userId: 'user-doc-009',
        fullName: 'Лебедева Татьяна Александровна',
        email: 'lebedeva.t@clinic.ru',
        phone: '+7 (495) 100-00-09',
        birth: '1976-10-29',
        specialization: 'gynecologist',
        qualification:
            '19 лет опыта. Акушер-гинеколог высшей категории. Ведение беременности, лечение воспалительных заболеваний.',
        price: 3300,
        avatar: 'https://i.pravatar.cc/240?img=23',
    },
    {
        id: 'doc-010',
        userId: 'user-doc-010',
        fullName: 'Фёдоров Артём Валерьевич',
        email: 'fedorov.a@clinic.ru',
        phone: '+7 (495) 100-00-10',
        birth: '1983-12-08',
        specialization: 'urologist',
        qualification:
            '13 лет опыта. Уролог-андролог. Диагностика и лечение заболеваний мочеполовой системы у мужчин.',
        price: 3000,
        avatar: 'https://i.pravatar.cc/240?img=52',
    },
    {
        id: 'doc-011',
        userId: 'user-doc-011',
        fullName: 'Захарова Юлия Павловна',
        email: 'zaharova.y@clinic.ru',
        phone: '+7 (495) 100-00-11',
        birth: '1988-05-14',
        specialization: 'otolaryngologist',
        qualification:
            '8 лет опыта. ЛОР-врач. Лечение хронических заболеваний уха, горла, носа. Промывания, аудиометрия.',
        price: 2500,
        avatar: 'https://i.pravatar.cc/240?img=25',
    },
    {
        id: 'doc-012',
        userId: 'user-doc-012',
        fullName: 'Романов Михаил Юрьевич',
        email: 'romanov.m@clinic.ru',
        phone: '+7 (495) 100-00-12',
        birth: '1980-08-02',
        specialization: 'dentist',
        qualification:
            '16 лет опыта. Стоматолог-терапевт, гигиенист. Лечение кариеса, профессиональная чистка.',
        price: 2000,
        avatar: 'https://i.pravatar.cc/240?img=60',
    },
    {
        id: 'doc-013',
        userId: 'user-doc-013',
        fullName: 'Михайлова Светлана Борисовна',
        email: 'mihaylova.s@clinic.ru',
        phone: '+7 (495) 100-00-13',
        birth: '1979-03-27',
        specialization: 'orthopedist',
        qualification:
            '17 лет опыта. Ортопед-травматолог. Лечение заболеваний суставов, плоскостопия, посттравматическая реабилитация.',
        price: 3100,
        avatar: 'https://i.pravatar.cc/240?img=44',
    },
    {
        id: 'doc-014',
        userId: 'user-doc-014',
        fullName: 'Григорьев Павел Романович',
        email: 'grigoriev.p@clinic.ru',
        phone: '+7 (495) 100-00-14',
        birth: '1975-09-09',
        specialization: 'psychiatrist',
        qualification:
            '21 год опыта. Психиатр, психотерапевт. Терапия тревожных и депрессивных расстройств, психотерапия.',
        price: 4500,
        avatar: 'https://i.pravatar.cc/240?img=68',
    },
    {
        id: 'doc-015',
        userId: 'user-doc-015',
        fullName: 'Алексеева Виктория Михайловна',
        email: 'alekseeva.v@clinic.ru',
        phone: '+7 (495) 100-00-15',
        birth: '1990-11-18',
        specialization: 'therapist',
        qualification:
            '6 лет опыта. Терапевт. Профилактические осмотры, оформление больничных, направление к узким специалистам.',
        price: 2200,
        avatar: 'https://i.pravatar.cc/240?img=49',
    },
    {
        id: 'doc-016',
        userId: 'user-doc-016',
        fullName: 'Смирнов Никита Андреевич',
        email: 'smirnov.n@clinic.ru',
        phone: '+7 (495) 100-00-16',
        birth: '1986-04-22',
        specialization: 'cardiologist',
        qualification:
            '10 лет опыта. Кардиолог. ЭКГ, холтер-мониторинг, эхокардиография, подбор гипотензивной терапии.',
        price: 3000,
        avatar: 'https://i.pravatar.cc/240?img=11',
    },
    {
        id: 'doc-017',
        userId: 'user-doc-017',
        fullName: 'Орлова Дарья Константиновна',
        email: 'orlova.d@clinic.ru',
        phone: '+7 (495) 100-00-17',
        birth: '1992-02-11',
        specialization: 'pediatrician',
        qualification:
            '5 лет опыта. Педиатр, неонатолог. Наблюдение детей раннего возраста, патронаж новорождённых.',
        price: 2000,
        avatar: 'https://i.pravatar.cc/240?img=47',
    },
    {
        id: 'doc-018',
        userId: 'user-doc-018',
        fullName: 'Белов Константин Дмитриевич',
        email: 'belov.k@clinic.ru',
        phone: '+7 (495) 100-00-18',
        birth: '1969-07-15',
        specialization: 'neurologist',
        qualification:
            '24 года опыта. Невролог, доктор медицинских наук. Лечение последствий инсультов, нейродегенеративных заболеваний.',
        price: 4200,
        avatar: 'https://i.pravatar.cc/240?img=8',
    },
    // Виноградова — врач, под которым логинится doctor@clinic.ru
    {
        id: 'doc-shift-001',
        userId: 'user-doctor-001',
        fullName: 'Виноградова Анна Сергеевна',
        email: 'doctor@clinic.ru',
        phone: '+7 (495) 765-43-21',
        birth: '1985-06-14',
        specialization: 'therapist',
        qualification:
            '15 лет опыта. Врач-терапевт, ведёт смены в кабинете 312. Профилактические осмотры и сопровождение хронических пациентов.',
        price: 2500,
        avatar: 'https://i.pravatar.cc/240?img=32',
    },
];

export const doctorUsersMock: User[] = seeds.map((seed) => ({
    id: seed.userId,
    fullName: seed.fullName,
    email: seed.email,
    phone: seed.phone,
    birth: seed.birth,
    role: 'doctor',
}));

export const doctorsMock: Doctor[] = seeds.map((seed) => ({
    id: seed.id,
    userId: seed.userId,
    specialization: seed.specialization,
    qualification: seed.qualification,
    price: seed.price,
    avatar: seed.avatar,
}));

export const doctorViewsMock: DoctorView[] = seeds.map((seed) => ({
    id: seed.id,
    userId: seed.userId,
    specialization: seed.specialization,
    qualification: seed.qualification,
    price: seed.price,
    avatar: seed.avatar,
    fullName: seed.fullName,
    email: seed.email,
    phone: seed.phone,
    birth: seed.birth,
}));
