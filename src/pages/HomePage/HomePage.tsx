import { useNavigate } from 'react-router-dom';
import { CirclePlus, HeartPulse, Person, Persons } from '@gravity-ui/icons';
import { Button, Card, Icon, Text } from '@gravity-ui/uikit';

import { selectCurrentRole } from '@/store/authSlice';
import { useAppSelector } from '@/store/hooks';

import styles from './HomePage.module.css';

type CtaConfig = { label: string; path: string };

const PRIMARY_CTA: Record<'guest' | 'patient' | 'doctor' | 'admin', CtaConfig> =
    {
        guest: { label: 'Зарегистрироваться', path: '/register' },
        patient: { label: 'Записаться на приём', path: '/appointments/new' },
        doctor: { label: 'Перейти в кабинет', path: '/doctor-cabinet' },
        admin: { label: 'Открыть админ-панель', path: '/admin' },
    };

const features = [
    {
        icon: CirclePlus,
        title: 'Удобная онлайн-запись',
        description:
            'Выберите врача и удобное время за пару кликов — без звонков и очередей в регистратуре.',
    },
    {
        icon: Persons,
        title: 'Врачи высшей категории',
        description:
            'Терапевты, кардиологи, неврологи и узкие специалисты с опытом от 5 до 25 лет.',
    },
    {
        icon: HeartPulse,
        title: 'Полная история приёмов',
        description:
            'Все ваши визиты, рекомендации и результаты собраны в одном личном кабинете.',
    },
    {
        icon: Person,
        title: 'Индивидуальный подход',
        description:
            'Персональные программы наблюдения для пациентов с хроническими заболеваниями.',
    },
];

const steps = [
    {
        title: 'Выберите врача',
        description:
            'Откройте список специалистов и фильтруйте по профилю, опыту или цене консультации.',
    },
    {
        title: 'Подберите время',
        description:
            'В форме записи укажите удобную дату и время — мы покажем только свободные слоты.',
    },
    {
        title: 'Получите подтверждение',
        description:
            'Запись появится в личном кабинете, а за день до визита мы пришлём напоминание.',
    },
    {
        title: 'Приходите на приём',
        description:
            'Возьмите паспорт и полис ОМС. Планы изменятся — отмените запись в один клик.',
    },
];

export const HomePage = () => {
    const navigate = useNavigate();
    const role = useAppSelector(selectCurrentRole);
    const cta = PRIMARY_CTA[role];

    const handlePrimary = () => {
        navigate(cta.path);
    };

    const handleGoToDoctors = () => {
        navigate('/doctors');
    };

    return (
        <div className={styles.root}>
            <section className={styles.hero}>
                <div className={styles.heroContent}>
                    <Text variant="display-3" as="h1" className={styles.title}>
                        Современная клиника, которая ценит ваше время
                    </Text>
                    <Text
                        variant="body-3"
                        color="secondary"
                        className={styles.subtitle}
                    >
                        Записывайтесь к врачам онлайн, отслеживайте историю
                        приёмов и получайте напоминания о визитах. Всё, что
                        нужно для заботы о здоровье — в одном кабинете.
                    </Text>
                    <div className={styles.actions}>
                        <Button
                            view="action"
                            size="xl"
                            onClick={handlePrimary}
                        >
                            <Icon data={CirclePlus} />
                            {cta.label}
                        </Button>
                        <Button
                            view="outlined"
                            size="xl"
                            onClick={handleGoToDoctors}
                        >
                            Посмотреть врачей
                        </Button>
                    </div>
                </div>
                <Card className={styles.heroCard} view="raised">
                    <div className={styles.heroCardInner}>
                        <Icon
                            data={HeartPulse}
                            size={64}
                            className={styles.heroIcon}
                        />
                        <Text variant="header-1" as="p">
                            Ваше здоровье под контролем
                        </Text>
                        <Text variant="body-2" color="secondary">
                            Большой выбор профильных специалистов, удобные слоты для
                            записи и единая электронная карта.
                        </Text>
                    </div>
                </Card>
            </section>

            <section className={styles.featuresSection}>
                <Text
                    variant="header-2"
                    as="h2"
                    className={styles.sectionTitle}
                >
                    Почему выбирают нас
                </Text>
                <div className={styles.features}>
                    {features.map((feature) => (
                        <Card
                            key={feature.title}
                            view="filled"
                            className={styles.featureCard}
                        >
                            <div className={styles.featureIconWrapper}>
                                <Icon data={feature.icon} size={28} />
                            </div>
                            <Text variant="subheader-2" as="h3">
                                {feature.title}
                            </Text>
                            <Text variant="body-2" color="secondary">
                                {feature.description}
                            </Text>
                        </Card>
                    ))}
                </div>
            </section>

            <section className={styles.howItWorks}>
                <header className={styles.howItWorksHeader}>
                    <Text variant="header-2" as="h2">
                        Как это работает
                    </Text>
                </header>
                <ol className={styles.steps}>
                    {steps.map((step, index) => (
                        <li key={step.title} className={styles.step}>
                            <div className={styles.stepNumber}>{index + 1}</div>
                            <Text variant="subheader-2" as="h3">
                                {step.title}
                            </Text>
                            <Text variant="body-2" color="secondary">
                                {step.description}
                            </Text>
                        </li>
                    ))}
                </ol>
            </section>
        </div>
    );
};
