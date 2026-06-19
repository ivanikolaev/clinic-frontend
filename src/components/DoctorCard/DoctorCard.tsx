import { useNavigate } from 'react-router-dom';
import { CirclePlus } from '@gravity-ui/icons';
import { Avatar, Button, Card, Icon, Label, Text } from '@gravity-ui/uikit';

import { getSpecializationLabel } from '@/mocks/data/specialties';
import { selectCurrentRole } from '@/store/authSlice';
import { useAppSelector } from '@/store/hooks';
import type { DoctorView } from '@/types/doctor';

import styles from './DoctorCard.module.css';

type DoctorCardProps = {
    doctor: DoctorView;
};

const priceFormatter = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
});

export const DoctorCard = ({ doctor }: DoctorCardProps) => {
    const navigate = useNavigate();
    const role = useAppSelector(selectCurrentRole);
    const canBook = role === 'guest' || role === 'patient';

    const handleBook = () => {
        if (role === 'guest') {
            navigate('/login', {
                state: { from: `/appointments/new?doctorId=${doctor.id}` },
            });
            return;
        }
        navigate(`/appointments/new?doctorId=${doctor.id}`);
    };

    return (
        <Card view="filled" className={styles.root}>
            <div className={styles.header}>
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
                        aria-label={doctor.fullName}
                    />
                )}
                <div className={styles.headerInfo}>
                    <Text variant="subheader-2" as="h3">
                        {doctor.fullName}
                    </Text>
                    <Label theme="info" size="s">
                        {getSpecializationLabel(doctor.specialization)}
                    </Label>
                </div>
            </div>

            <Text variant="body-2" color="secondary" className={styles.bio}>
                {doctor.qualification}
            </Text>

            <div className={styles.footer}>
                <Text variant="subheader-1">
                    {priceFormatter.format(doctor.price)}
                </Text>
                {canBook && (
                    <Button view="action" onClick={handleBook}>
                        <Icon data={CirclePlus} />
                        Записаться
                    </Button>
                )}
            </div>
        </Card>
    );
};
