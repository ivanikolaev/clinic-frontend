import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleCheck, CircleXmark, Clock, Person } from '@gravity-ui/icons';
import {
    Alert,
    Avatar,
    Button,
    Card,
    Icon,
    Label,
    Loader,
    Text,
    useToaster,
} from '@gravity-ui/uikit';

import {
    useGetDoctorShiftQuery,
    useUpdateShiftAppointmentStatusMutation,
} from '@/api/doctorShiftApi';
import { getSpecializationLabel } from '@/mocks/data/specialties';
import type {
    ShiftAppointment,
    ShiftAppointmentStatus,
} from '@/types/doctorShift';

import styles from './DoctorCabinetPage.module.css';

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

const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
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

const formatTimeRange = (startIso: string, durationMinutes: number): string => {
    const start = new Date(startIso);
    const end = new Date(start.getTime() + durationMinutes * 60_000);
    return `${timeFormatter.format(start)} — ${timeFormatter.format(end)}`;
};

export const DoctorCabinetPage = () => {
    const navigate = useNavigate();
    const { add: addToast } = useToaster();
    const shiftQuery = useGetDoctorShiftQuery();
    const [updateStatus, updateState] =
        useUpdateShiftAppointmentStatusMutation();

    const stats = useMemo(() => {
        const appointments = shiftQuery.data?.appointments ?? [];
        return {
            total: appointments.length,
            completed: appointments.filter(
                (item) => item.status === 'completed',
            ).length,
            noShow: appointments.filter((item) => item.status === 'no_show')
                .length,
            approved: appointments.filter((item) => item.status === 'approved')
                .length,
        };
    }, [shiftQuery.data]);

    if (shiftQuery.isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (shiftQuery.isError || !shiftQuery.data) {
        return (
            <Alert
                theme="danger"
                title="Не удалось загрузить расписание"
                message="Попробуйте обновить страницу позже."
            />
        );
    }

    const { doctor, shiftStart, shiftEnd, appointments } = shiftQuery.data;

    const handleStatusChange = async (
        appointment: ShiftAppointment,
        nextStatus: 'completed' | 'no_show',
    ): Promise<void> => {
        try {
            await updateStatus({
                appointmentId: appointment.id,
                status: nextStatus,
            }).unwrap();
            addToast({
                name: `shift-status-${appointment.id}`,
                title:
                    nextStatus === 'completed'
                        ? 'Приём завершён'
                        : 'Отмечено отсутствие пациента',
                content: appointment.patient.fullName,
                theme: nextStatus === 'completed' ? 'success' : 'warning',
            });
        } catch {
            addToast({
                name: `shift-status-error-${appointment.id}`,
                title: 'Не удалось обновить статус',
                content: 'Попробуйте ещё раз через пару секунд.',
                theme: 'danger',
            });
        }
    };

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <div className={styles.doctorBlock}>
                    {doctor.avatar ? (
                        <Avatar
                            imgUrl={doctor.avatar}
                            size="xl"
                            aria-label={doctor.fullName}
                        />
                    ) : (
                        <Avatar
                            text={doctor.fullName}
                            size="xl"
                            theme="brand"
                        />
                    )}
                    <div className={styles.doctorMeta}>
                        <Text variant="header-1">{doctor.fullName}</Text>
                        <Text variant="body-2" color="secondary">
                            {getSpecializationLabel(doctor.specialization)} ·{' '}
                            {doctor.room}
                        </Text>
                    </div>
                </div>
                <Card view="filled" className={styles.shiftCard}>
                    <Text variant="caption-2" color="secondary">
                        Текущая смена
                    </Text>
                    <Text variant="subheader-2">
                        {dateFormatter.format(new Date(shiftStart))}
                    </Text>
                    <Text variant="body-2" color="secondary">
                        {timeFormatter.format(new Date(shiftStart))} —{' '}
                        {timeFormatter.format(new Date(shiftEnd))}
                    </Text>
                </Card>
            </header>

            <section className={styles.stats}>
                <Card view="outlined" className={styles.statCard}>
                    <Text variant="caption-2" color="secondary">
                        Всего пациентов
                    </Text>
                    <Text variant="display-1">{stats.total}</Text>
                </Card>
                <Card view="outlined" className={styles.statCard}>
                    <Text variant="caption-2" color="secondary">
                        Завершено
                    </Text>
                    <Text variant="display-1" color="positive">
                        {stats.completed}
                    </Text>
                </Card>
                <Card view="outlined" className={styles.statCard}>
                    <Text variant="caption-2" color="secondary">
                        Ожидают
                    </Text>
                    <Text variant="display-1">{stats.approved}</Text>
                </Card>
                <Card view="outlined" className={styles.statCard}>
                    <Text variant="caption-2" color="secondary">
                        Не явились
                    </Text>
                    <Text variant="display-1" color="danger">
                        {stats.noShow}
                    </Text>
                </Card>
            </section>

            <section className={styles.timeline}>
                <ul className={styles.slotList}>
                    {appointments.map((appointment) => {
                        const isFinal = appointment.status !== 'approved';
                        const isUpdating =
                            updateState.isLoading &&
                            updateState.originalArgs?.appointmentId ===
                                appointment.id;

                        const handleOpenCard = () => {
                            navigate(
                                `/doctor-cabinet/appointments/${appointment.id}`,
                            );
                        };

                        return (
                            <li key={appointment.id}>
                                <Card
                                    type="action"
                                    view="outlined"
                                    className={styles.slotCard}
                                    onClick={handleOpenCard}
                                >
                                    <div className={styles.slotTime}>
                                        <Icon data={Clock} size={18} />
                                        <Text variant="subheader-2">
                                            {formatTimeRange(
                                                appointment.scheduledAt,
                                                appointment.durationMinutes,
                                            )}
                                        </Text>
                                    </div>

                                    <div className={styles.slotPatient}>
                                        <Avatar
                                            text={appointment.patient.fullName}
                                            size="l"
                                        />
                                        <div className={styles.patientMeta}>
                                            <Text variant="subheader-2">
                                                {appointment.patient.fullName}
                                            </Text>
                                            <div className={styles.patientRow}>
                                                <Icon data={Person} size={14} />
                                                <Text
                                                    variant="body-2"
                                                    color="secondary"
                                                >
                                                    {formatAge(
                                                        calculateAge(
                                                            appointment.patient
                                                                .birth,
                                                        ),
                                                    )}{' '}
                                                    ·{' '}
                                                    {appointment.patient.phone}
                                                </Text>
                                            </div>
                                            <Text
                                                variant="body-2"
                                                className={styles.reason}
                                            >
                                                {appointment.reason}
                                            </Text>
                                        </div>
                                    </div>

                                    <div className={styles.slotFooter}>
                                        <Label
                                            theme={
                                                statusThemes[appointment.status]
                                            }
                                            size="m"
                                        >
                                            {statusLabels[appointment.status]}
                                        </Label>
                                        {!isFinal && (
                                            <div
                                                className={styles.actions}
                                                onClick={(event) =>
                                                    event.stopPropagation()
                                                }
                                                onKeyDown={(event) =>
                                                    event.stopPropagation()
                                                }
                                                role="presentation"
                                            >
                                                <Button
                                                    view="outlined-danger"
                                                    size="m"
                                                    loading={isUpdating}
                                                    onClick={() =>
                                                        handleStatusChange(
                                                            appointment,
                                                            'no_show',
                                                        )
                                                    }
                                                >
                                                    <Icon data={CircleXmark} />
                                                    Не явился
                                                </Button>
                                                <Button
                                                    view="action"
                                                    size="m"
                                                    loading={isUpdating}
                                                    onClick={() =>
                                                        handleStatusChange(
                                                            appointment,
                                                            'completed',
                                                        )
                                                    }
                                                >
                                                    <Icon data={CircleCheck} />
                                                    Завершить приём
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </Card>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </div>
    );
};
