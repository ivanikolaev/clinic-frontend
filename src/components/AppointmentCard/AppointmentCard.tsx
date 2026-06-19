import { Link } from 'react-router-dom';
import { Calendar, HeartPulse } from '@gravity-ui/icons';
import { Button, Card, Icon, Label, Text } from '@gravity-ui/uikit';

import { getSpecializationLabel } from '@/mocks/data/specialties';
import type { Appointment, AppointmentStatus } from '@/types/appointment';

import styles from './AppointmentCard.module.css';

type AppointmentCardProps = {
    appointment: Appointment;
    onCancel?: () => void;
    cancelLoading?: boolean;
    recordHref?: string;
};

const statusLabels: Record<AppointmentStatus, string> = {
    scheduled: 'Ожидает подтверждения',
    approved: 'Подтверждена',
    completed: 'Завершена',
    cancelled: 'Отменена',
    no_show: 'Не явился',
};

const statusThemes: Record<
    AppointmentStatus,
    'normal' | 'success' | 'danger' | 'warning' | 'info'
> = {
    scheduled: 'info',
    approved: 'normal',
    completed: 'success',
    cancelled: 'danger',
    no_show: 'warning',
};

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});

const formatScheduledAt = (iso: string): string => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return dateFormatter.format(date);
};

export const AppointmentCard = ({
    appointment,
    onCancel,
    cancelLoading,
    recordHref,
}: AppointmentCardProps) => {
    const body = (
        <Card view="filled" className={styles.root}>
            <div className={styles.header}>
                <Text variant="subheader-2" as="h3">
                    {appointment.doctorName}
                </Text>
                <Label theme={statusThemes[appointment.status]} size="s">
                    {statusLabels[appointment.status]}
                </Label>
            </div>

            <div className={styles.row}>
                <Icon data={HeartPulse} size={16} />
                <Text variant="body-2" color="secondary">
                    {getSpecializationLabel(appointment.doctorSpecialization)}
                </Text>
            </div>

            <div className={styles.row}>
                <Icon data={Calendar} size={16} />
                <Text variant="body-2">
                    {formatScheduledAt(appointment.scheduledAt)}
                </Text>
            </div>

            {appointment.reason && (
                <Text variant="body-2" color="secondary" className={styles.notes}>
                    {appointment.reason}
                </Text>
            )}

            {onCancel && (
                <div className={styles.actions}>
                    <Button
                        view="outlined-danger"
                        size="m"
                        loading={cancelLoading}
                        onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            onCancel();
                        }}
                    >
                        Отменить
                    </Button>
                </div>
            )}
        </Card>
    );

    if (recordHref) {
        return (
            <Link to={recordHref} className={styles.link}>
                {body}
            </Link>
        );
    }

    return body;
};
