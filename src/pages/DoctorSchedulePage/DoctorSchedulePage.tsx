import { useMemo } from 'react';
import { Alert, Card, Loader, Text } from '@gravity-ui/uikit';

import { useGetMyScheduleQuery } from '@/api/scheduleApi';
import type { DoctorSchedule } from '@/types/schedule';

import styles from './DoctorSchedulePage.module.css';

const dayFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
});

type GroupedSchedule = {
    date: string;
    items: DoctorSchedule[];
};

const groupByDate = (items: DoctorSchedule[]): GroupedSchedule[] => {
    const map = new Map<string, DoctorSchedule[]>();
    for (const item of items) {
        const list = map.get(item.workDate) ?? [];
        list.push(item);
        map.set(item.workDate, list);
    }
    return Array.from(map.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, list]) => ({
            date,
            items: list.sort((a, b) => a.startTime.localeCompare(b.startTime)),
        }));
};

export const DoctorSchedulePage = () => {
    const scheduleQuery = useGetMyScheduleQuery();

    const grouped = useMemo(
        () => groupByDate(scheduleQuery.data ?? []),
        [scheduleQuery.data],
    );

    if (scheduleQuery.isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (scheduleQuery.isError) {
        return (
            <Alert
                theme="danger"
                title="Не удалось загрузить расписание"
                message="Попробуйте обновить страницу."
            />
        );
    }

    return (
        <div className={styles.root}>
            <header>
                <Text variant="display-2" as="h1">
                    Моё расписание
                </Text>
                <Text variant="body-2" color="secondary">
                    Список ваших смен в клинике.
                </Text>
            </header>

            <Alert
                theme="info"
                message="Изменить расписание может только администратор."
            />

            {grouped.length === 0 ? (
                <Alert
                    theme="info"
                    message="Назначенных смен пока нет. Обратитесь к администратору."
                />
            ) : (
                <div className={styles.grid}>
                    {grouped.map(({ date, items }) => (
                        <Card
                            key={date}
                            view="filled"
                            className={styles.dayCard}
                        >
                            <Text variant="subheader-2" as="h3">
                                {dayFormatter.format(new Date(date))}
                            </Text>
                            <ul className={styles.shiftList}>
                                {items.map((shift) => (
                                    <li
                                        key={shift.id}
                                        className={styles.shiftItem}
                                    >
                                        <Text variant="body-2">
                                            {shift.startTime} – {shift.endTime}
                                        </Text>
                                        <Text
                                            variant="caption-2"
                                            color="secondary"
                                        >
                                            Кабинет {shift.room}
                                        </Text>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};
