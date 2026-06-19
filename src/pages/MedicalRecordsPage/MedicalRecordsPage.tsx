import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert, Card, Loader, Text } from '@gravity-ui/uikit';

import { useGetMyRecordsQuery } from '@/api/medicalRecordsApi';
import { getSpecializationLabel } from '@/mocks/data/specialties';

import styles from './MedicalRecordsPage.module.css';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

export const MedicalRecordsPage = () => {
    const [searchParams] = useSearchParams();
    const focusedAppointment = searchParams.get('appointment');
    const focusedRef = useRef<HTMLDivElement | null>(null);

    const recordsQuery = useGetMyRecordsQuery();

    useEffect(() => {
        if (focusedAppointment && focusedRef.current) {
            focusedRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, [focusedAppointment, recordsQuery.data]);

    if (recordsQuery.isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (recordsQuery.isError) {
        return (
            <Alert
                theme="danger"
                title="Не удалось загрузить медкарты"
                message="Попробуйте обновить страницу."
            />
        );
    }

    const records = recordsQuery.data ?? [];

    return (
        <div className={styles.root}>
            <header>
                <Text variant="display-2" as="h1">
                    Мои медицинские карты
                </Text>
                <Text variant="body-2" color="secondary">
                    Заключения врачей по завершённым приёмам.
                </Text>
            </header>

            {records.length === 0 ? (
                <Alert
                    theme="info"
                    message="Записи появятся после первого завершённого приёма."
                />
            ) : (
                <div className={styles.list}>
                    {records.map((record) => {
                        const isFocused =
                            focusedAppointment === record.appointmentId;
                        return (
                            <div
                                key={record.id}
                                ref={isFocused ? focusedRef : null}
                                className={
                                    isFocused ? styles.focused : undefined
                                }
                            >
                                <Card
                                    view="filled"
                                    className={styles.card}
                                >
                                    <header className={styles.cardHeader}>
                                        <Text variant="subheader-2" as="h3">
                                            {dateFormatter.format(
                                                new Date(record.completedAt),
                                            )}
                                        </Text>
                                        <Text
                                            variant="body-2"
                                            color="secondary"
                                        >
                                            {record.doctorName} ·{' '}
                                            {getSpecializationLabel(
                                                record.doctorSpecialization,
                                            )}
                                        </Text>
                                    </header>

                                    <dl className={styles.fields}>
                                        <div className={styles.field}>
                                            <dt className={styles.label}>
                                                Жалобы
                                            </dt>
                                            <dd className={styles.value}>
                                                {record.complaints || '—'}
                                            </dd>
                                        </div>
                                        <div className={styles.field}>
                                            <dt className={styles.label}>
                                                МКБ-10
                                            </dt>
                                            <dd className={styles.value}>
                                                <strong>
                                                    {record.diagnosisIcd10}
                                                </strong>
                                            </dd>
                                        </div>
                                        {record.recommendations && (
                                            <div className={styles.field}>
                                                <dt className={styles.label}>
                                                    Рекомендации
                                                </dt>
                                                <dd className={styles.value}>
                                                    {record.recommendations}
                                                </dd>
                                            </div>
                                        )}
                                    </dl>
                                </Card>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
