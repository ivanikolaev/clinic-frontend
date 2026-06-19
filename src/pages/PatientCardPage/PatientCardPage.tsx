import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    CircleCheck,
    CircleXmark,
    Clock,
    Envelope,
    HeartPulse,
    Person,
} from '@gravity-ui/icons';
import {
    Alert,
    Avatar,
    Button,
    Card,
    Icon,
    Label,
    Loader,
    Text,
    TextArea,
    TextInput,
    useToaster,
} from '@gravity-ui/uikit';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
    useGetShiftAppointmentQuery,
    useUpdateShiftAppointmentStatusMutation,
} from '@/api/doctorShiftApi';
import { getSpecializationLabel } from '@/mocks/data/specialties';
import type { ShiftAppointmentStatus } from '@/types/doctorShift';

import styles from './PatientCardPage.module.css';

const ICD10_REGEX = /^[A-Z]\d{2}(\.\d{1,2})?$/;

const conclusionSchema = z.object({
    complaints: z
        .string()
        .min(3, 'Опишите жалобы пациента')
        .max(1000, 'Не более 1000 символов'),
    diagnosisIcd10: z
        .string()
        .min(2, 'Укажите код по МКБ-10')
        .regex(ICD10_REGEX, 'Формат МКБ-10, например J06.9'),
    recommendations: z
        .string()
        .min(3, 'Опишите рекомендации')
        .max(1000, 'Не более 1000 символов'),
});

type ConclusionFormValues = z.infer<typeof conclusionSchema>;

const statusLabels: Record<ShiftAppointmentStatus, string> = {
    approved: 'Ожидает',
    completed: 'Приём завершён',
    no_show: 'Не явился',
    cancelled: 'Отменён',
};

const statusThemes: Record<
    ShiftAppointmentStatus,
    'normal' | 'success' | 'danger' | 'warning'
> = {
    approved: 'normal',
    completed: 'success',
    no_show: 'warning',
    cancelled: 'danger',
};

const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
});

const calculateAge = (birth: string): number => {
    const b = new Date(birth);
    const today = new Date();
    let age = today.getFullYear() - b.getFullYear();
    const monthDiff = today.getMonth() - b.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < b.getDate())) {
        age -= 1;
    }
    return age;
};

const formatAge = (age: number): string => {
    const lastTwo = age % 100;
    const lastDigit = age % 10;
    if (lastTwo >= 11 && lastTwo <= 14) return `${age} лет`;
    if (lastDigit === 1) return `${age} год`;
    if (lastDigit >= 2 && lastDigit <= 4) return `${age} года`;
    return `${age} лет`;
};

export const PatientCardPage = () => {
    const navigate = useNavigate();
    const { appointmentId = '' } = useParams<{ appointmentId: string }>();
    const { add: addToast } = useToaster();

    const appointmentQuery = useGetShiftAppointmentQuery(appointmentId, {
        skip: !appointmentId,
    });
    const [updateStatus, updateState] =
        useUpdateShiftAppointmentStatusMutation();

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ConclusionFormValues>({
        resolver: zodResolver(conclusionSchema),
        defaultValues: {
            complaints: '',
            diagnosisIcd10: '',
            recommendations: '',
        },
    });

    useEffect(() => {
        if (!appointmentQuery.data) return;
        reset({
            complaints: appointmentQuery.data.complaints ?? '',
            diagnosisIcd10: appointmentQuery.data.diagnosisIcd10 ?? '',
            recommendations: appointmentQuery.data.recommendations ?? '',
        });
    }, [appointmentQuery.data, reset]);

    if (appointmentQuery.isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (appointmentQuery.isError || !appointmentQuery.data) {
        return (
            <div className={styles.root}>
                <Button
                    view="flat"
                    size="m"
                    onClick={() => navigate('/doctor-cabinet')}
                >
                    <Icon data={ArrowLeft} />
                    Назад в кабинет
                </Button>
                <Alert
                    theme="danger"
                    title="Не удалось загрузить карточку"
                    message="Запись не найдена или произошла ошибка."
                />
            </div>
        );
    }

    const appointment = appointmentQuery.data;
    const { patient } = appointment;
    const isFinal = appointment.status !== 'approved';

    const handleCompleteSubmit = handleSubmit(async (values) => {
        try {
            await updateStatus({
                appointmentId: appointment.id,
                status: 'completed',
                complaints: values.complaints,
                diagnosisIcd10: values.diagnosisIcd10.toUpperCase(),
                recommendations: values.recommendations,
            }).unwrap();
            addToast({
                name: `complete-${appointment.id}`,
                title: 'Приём завершён',
                content: patient.fullName,
                theme: 'success',
            });
            navigate('/doctor-cabinet');
        } catch {
            addToast({
                name: `complete-error-${appointment.id}`,
                title: 'Не удалось сохранить заключение',
                content: 'Попробуйте ещё раз через пару секунд.',
                theme: 'danger',
            });
        }
    });

    const handleNoShow = async (): Promise<void> => {
        try {
            await updateStatus({
                appointmentId: appointment.id,
                status: 'no_show',
            }).unwrap();
            addToast({
                name: `no-show-${appointment.id}`,
                title: 'Отмечено отсутствие пациента',
                content: patient.fullName,
                theme: 'warning',
            });
            navigate('/doctor-cabinet');
        } catch {
            addToast({
                name: `no-show-error-${appointment.id}`,
                title: 'Не удалось обновить статус',
                content: 'Попробуйте ещё раз через пару секунд.',
                theme: 'danger',
            });
        }
    };

    return (
        <div className={styles.root}>
            <div className={styles.topBar}>
                <Button
                    view="flat"
                    size="m"
                    onClick={() => navigate('/doctor-cabinet')}
                >
                    <Icon data={ArrowLeft} />
                    Назад в кабинет
                </Button>
                <Label theme={statusThemes[appointment.status]} size="m">
                    {statusLabels[appointment.status]}
                </Label>
            </div>

            <Card view="filled" className={styles.patientCard}>
                <div className={styles.patientHeader}>
                    <Avatar text={patient.fullName} size="xl" theme="brand" />
                    <div className={styles.patientHeaderMeta}>
                        <Text variant="display-2" as="h1">
                            {patient.fullName}
                        </Text>
                        <Text variant="body-2" color="secondary">
                            {formatAge(calculateAge(patient.birth))}
                        </Text>
                    </div>
                </div>

                <dl className={styles.detailsGrid}>
                    <div className={styles.detailItem}>
                        <dt className={styles.detailLabel}>Дата рождения</dt>
                        <dd className={styles.detailValue}>
                            {dateFormatter.format(new Date(patient.birth))}
                        </dd>
                    </div>
                    <div className={styles.detailItem}>
                        <dt className={styles.detailLabel}>Телефон</dt>
                        <dd className={styles.detailValue}>{patient.phone}</dd>
                    </div>
                    <div className={styles.detailItem}>
                        <dt className={styles.detailLabel}>Email</dt>
                        <dd className={styles.detailValue}>{patient.email}</dd>
                    </div>
                </dl>
            </Card>

            <Card view="outlined" className={styles.appointmentInfo}>
                <Text variant="caption-2" color="secondary">
                    Текущий приём
                </Text>
                <div className={styles.appointmentInfoRow}>
                    <Icon data={Clock} size={16} />
                    <Text variant="body-2">
                        {dateTimeFormatter.format(
                            new Date(appointment.scheduledAt),
                        )}
                        {' · '}
                        {appointment.durationMinutes} мин
                    </Text>
                </div>
                <div className={styles.appointmentInfoRow}>
                    <Icon data={Envelope} size={16} />
                    <Text variant="body-2">{appointment.reason}</Text>
                </div>
            </Card>

            <section className={styles.section}>
                <Text variant="header-2" as="h2">
                    История визитов
                </Text>
                {patient.visitHistory.length === 0 ? (
                    <Text variant="body-2" color="secondary">
                        Записей о предыдущих визитах нет.
                    </Text>
                ) : (
                    <ul className={styles.historyList}>
                        {patient.visitHistory.map((visit) => (
                            <li key={visit.id}>
                                <Card
                                    view="outlined"
                                    className={styles.historyCard}
                                >
                                    <div className={styles.historyHeader}>
                                        <Text variant="subheader-2">
                                            {dateFormatter.format(
                                                new Date(visit.visitedAt),
                                            )}
                                            {' · '}
                                            {timeFormatter.format(
                                                new Date(visit.visitedAt),
                                            )}
                                        </Text>
                                        <Text
                                            variant="body-2"
                                            color="secondary"
                                        >
                                            {visit.doctorName} ·{' '}
                                            {getSpecializationLabel(
                                                visit.doctorSpecialization,
                                            )}
                                        </Text>
                                    </div>
                                    {visit.complaints && (
                                        <div className={styles.historyRow}>
                                            <Icon data={Person} size={16} />
                                            <Text variant="body-2">
                                                <strong>Жалобы: </strong>
                                                {visit.complaints}
                                            </Text>
                                        </div>
                                    )}
                                    <div className={styles.historyRow}>
                                        <Icon data={HeartPulse} size={16} />
                                        <Text variant="body-2">
                                            <strong>МКБ-10: </strong>
                                            {visit.diagnosisIcd10}
                                        </Text>
                                    </div>
                                    {visit.recommendations && (
                                        <div className={styles.historyRow}>
                                            <Icon data={Person} size={16} />
                                            <Text variant="body-2">
                                                <strong>Рекомендации: </strong>
                                                {visit.recommendations}
                                            </Text>
                                        </div>
                                    )}
                                </Card>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className={styles.section}>
                <Text variant="header-2" as="h2">
                    Медицинское заключение
                </Text>
                <form
                    className={styles.conclusionForm}
                    onSubmit={handleCompleteSubmit}
                    noValidate
                >
                    <Controller
                        control={control}
                        name="complaints"
                        render={({ field }) => (
                            <TextArea
                                size="l"
                                rows={3}
                                placeholder="Жалобы со слов пациента"
                                value={field.value}
                                onUpdate={field.onChange}
                                onBlur={field.onBlur}
                                disabled={isFinal}
                                errorMessage={errors.complaints?.message}
                                validationState={
                                    errors.complaints ? 'invalid' : undefined
                                }
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="diagnosisIcd10"
                        render={({ field }) => (
                            <TextInput
                                size="l"
                                label="Код МКБ-10"
                                placeholder="Например, J06.9"
                                value={field.value}
                                onUpdate={field.onChange}
                                onBlur={field.onBlur}
                                disabled={isFinal}
                                errorMessage={errors.diagnosisIcd10?.message}
                                validationState={
                                    errors.diagnosisIcd10
                                        ? 'invalid'
                                        : undefined
                                }
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="recommendations"
                        render={({ field }) => (
                            <TextArea
                                size="l"
                                rows={4}
                                placeholder="Назначения, режим, повторный осмотр"
                                value={field.value}
                                onUpdate={field.onChange}
                                onBlur={field.onBlur}
                                disabled={isFinal}
                                errorMessage={errors.recommendations?.message}
                                validationState={
                                    errors.recommendations
                                        ? 'invalid'
                                        : undefined
                                }
                            />
                        )}
                    />

                    {!isFinal && (
                        <div className={styles.actions}>
                            <Button
                                type="button"
                                view="outlined-danger"
                                size="l"
                                loading={
                                    updateState.isLoading &&
                                    updateState.originalArgs?.status ===
                                        'no_show'
                                }
                                onClick={handleNoShow}
                            >
                                <Icon data={CircleXmark} />
                                Не явился
                            </Button>
                            <Button
                                type="submit"
                                view="action"
                                size="l"
                                loading={
                                    updateState.isLoading &&
                                    updateState.originalArgs?.status ===
                                        'completed'
                                }
                            >
                                <Icon data={CircleCheck} />
                                Завершить приём
                            </Button>
                        </div>
                    )}

                    {isFinal && appointment.status === 'completed' && (
                        <Alert
                            theme="success"
                            title="Заключение сохранено"
                            message="Приём отмечен как завершённый."
                        />
                    )}
                    {isFinal && appointment.status === 'no_show' && (
                        <Alert
                            theme="warning"
                            title="Пациент не явился"
                            message="Приём отмечен как пропущенный."
                        />
                    )}
                    {isFinal && appointment.status === 'cancelled' && (
                        <Alert
                            theme="danger"
                            title="Запись отменена"
                            message="Приём не состоится."
                        />
                    )}
                </form>
            </section>
        </div>
    );
};
