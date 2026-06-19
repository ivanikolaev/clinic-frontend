import { useMemo, useState } from 'react';
import {
    Alert,
    Loader,
    Select,
    Text,
    TextInput,
} from '@gravity-ui/uikit';

import { useGetDoctorsQuery } from '@/api/doctorsApi';
import { DoctorCard } from '@/components/DoctorCard/DoctorCard';
import { specializationLabels } from '@/mocks/data/specialties';
import type { DoctorSpecialization } from '@/types/doctor';

import styles from './DoctorsPage.module.css';

const ALL_SPECIALIZATIONS = 'all';

const specializationOptions = [
    { value: ALL_SPECIALIZATIONS, content: 'Все специальности' },
    ...(
        Object.entries(specializationLabels) as [DoctorSpecialization, string][]
    ).map(([value, content]) => ({ value, content })),
];

export const DoctorsPage = () => {
    const { data, isLoading, isError } = useGetDoctorsQuery();
    const [searchQuery, setSearchQuery] = useState('');
    const [specialization, setSpecialization] =
        useState<string>(ALL_SPECIALIZATIONS);

    const filteredDoctors = useMemo(() => {
        if (!data) {
            return [];
        }
        const normalizedQuery = searchQuery.trim().toLowerCase();
        return data.filter((doctor) => {
            const matchesQuery =
                normalizedQuery.length === 0 ||
                doctor.fullName.toLowerCase().includes(normalizedQuery);
            const matchesSpec =
                specialization === ALL_SPECIALIZATIONS ||
                doctor.specialization === specialization;
            return matchesQuery && matchesSpec;
        });
    }, [data, searchQuery, specialization]);

    if (isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (isError || !data) {
        return (
            <Alert
                theme="danger"
                title="Не удалось загрузить врачей"
                message="Попробуйте обновить страницу или вернитесь позже."
            />
        );
    }

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <Text variant="display-2" as="h1">
                    Наши врачи
                </Text>
                <Text variant="body-2" color="secondary">
                    Выберите специалиста и запишитесь на удобное время.
                </Text>
            </header>

            <div className={styles.filters}>
                <TextInput
                    size="l"
                    placeholder="Поиск по фамилии"
                    value={searchQuery}
                    onUpdate={setSearchQuery}
                    hasClear
                />
                <Select
                    size="l"
                    value={[specialization]}
                    onUpdate={(value) =>
                        setSpecialization(value[0] ?? ALL_SPECIALIZATIONS)
                    }
                    options={specializationOptions}
                    width="max"
                />
            </div>

            {filteredDoctors.length === 0 ? (
                <Alert
                    theme="info"
                    message="По заданным фильтрам никого не нашлось. Попробуйте изменить запрос."
                />
            ) : (
                <div className={styles.grid}>
                    {filteredDoctors.map((doctor) => (
                        <DoctorCard key={doctor.id} doctor={doctor} />
                    ))}
                </div>
            )}
        </div>
    );
};
