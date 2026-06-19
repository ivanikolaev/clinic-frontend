import { Alert, Card, Loader, Text } from '@gravity-ui/uikit';

import { useGetStatsQuery } from '@/api/adminApi';
import { getSpecializationLabel } from '@/mocks/data/specialties';
import type { AppointmentStatus } from '@/types/appointment';

import styles from './AdminDashboardPage.module.css';

const STATUS_LABELS: Record<AppointmentStatus, string> = {
    scheduled: 'Ожидают подтверждения',
    approved: 'Подтверждены',
    completed: 'Завершены',
    cancelled: 'Отменены',
    no_show: 'Не явились',
};

const STATUS_ORDER: AppointmentStatus[] = [
    'scheduled',
    'approved',
    'completed',
    'cancelled',
    'no_show',
];

export const AdminDashboardPage = () => {
    const statsQuery = useGetStatsQuery();

    if (statsQuery.isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (statsQuery.isError || !statsQuery.data) {
        return (
            <Alert
                theme="danger"
                title="Не удалось загрузить статистику"
                message="Попробуйте обновить страницу."
            />
        );
    }

    const { totalAppointments, byStatus, bySpecialization } = statsQuery.data;

    return (
        <div className={styles.root}>
            <header>
                <Text variant="display-2" as="h1">
                    Панель администратора
                </Text>
                <Text variant="body-2" color="secondary">
                    Сводная статистика по работе клиники.
                </Text>
            </header>

            <section className={styles.section}>
                <Text variant="header-1" as="h2">
                    Записи
                </Text>
                <div className={styles.grid}>
                    <Card view="filled" className={styles.tile}>
                        <Text variant="caption-2" color="secondary">
                            Всего записей
                        </Text>
                        <Text variant="display-2" as="p">
                            {totalAppointments}
                        </Text>
                    </Card>
                    {STATUS_ORDER.map((status) => (
                        <Card key={status} view="filled" className={styles.tile}>
                            <Text variant="caption-2" color="secondary">
                                {STATUS_LABELS[status]}
                            </Text>
                            <Text variant="display-2" as="p">
                                {byStatus[status] ?? 0}
                            </Text>
                        </Card>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <Text variant="header-1" as="h2">
                    Топ специальностей
                </Text>
                {bySpecialization.length === 0 ? (
                    <Alert theme="info" message="Записей пока нет." />
                ) : (
                    <div className={styles.specialtyGrid}>
                        {bySpecialization.slice(0, 6).map((item) => (
                            <Card
                                key={item.specialization}
                                view="outlined"
                                className={styles.specialtyTile}
                            >
                                <Text variant="subheader-2">
                                    {getSpecializationLabel(item.specialization)}
                                </Text>
                                <Text variant="header-1" color="primary">
                                    {item.count}
                                </Text>
                            </Card>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};
