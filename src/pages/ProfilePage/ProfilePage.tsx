import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { DatePicker } from '@gravity-ui/date-components';
import { type DateTime,dateTime } from '@gravity-ui/date-utils';
import {
    Alert,
    Avatar,
    Button,
    Card,
    Loader,
    Modal,
    Tab,
    TabList,
    TabProvider,
    Text,
    TextInput,
    useToaster,
} from '@gravity-ui/uikit';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
    useCancelMyAppointmentMutation,
    useGetMyAppointmentsQuery,
} from '@/api/appointmentsApi';
import {
    useChangePasswordMutation,
    useGetProfileQuery,
    useUpdateProfileMutation,
} from '@/api/profileApi';
import { AppointmentCard } from '@/components/AppointmentCard/AppointmentCard';
import { selectCurrentRole } from '@/store/authSlice';
import { useAppSelector } from '@/store/hooks';
import type { Appointment } from '@/types/appointment';

import styles from './ProfilePage.module.css';

const profileSchema = z.object({
    fullName: z.string().min(3, 'Введите ФИО'),
    email: z.string().email('Некорректный email'),
    phone: z.string().min(5, 'Введите телефон'),
    birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Укажите дату рождения'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const passwordSchema = z
    .object({
        currentPassword: z.string().min(1, 'Введите текущий пароль'),
        newPassword: z.string().min(6, 'Минимум 6 символов'),
        confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: 'Пароли не совпадают',
        path: ['confirmPassword'],
    });

type PasswordFormValues = z.infer<typeof passwordSchema>;

const isUpcoming = (appointment: Appointment): boolean =>
    appointment.status === 'scheduled' || appointment.status === 'approved';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

type TabValue = 'upcoming' | 'past';

type DialogKind = 'edit-profile' | 'change-password' | null;

export const ProfilePage = () => {
    const role = useAppSelector(selectCurrentRole);
    const { add: addToast } = useToaster();
    const profileQuery = useGetProfileQuery();
    const [updateProfile, updateState] = useUpdateProfileMutation();
    const [changePassword, changePasswordState] = useChangePasswordMutation();
    const [cancelAppointment, cancelState] = useCancelMyAppointmentMutation();

    const appointmentsQuery = useGetMyAppointmentsQuery(undefined, {
        skip: role !== 'patient',
    });

    const [activeTab, setActiveTab] = useState<TabValue>('upcoming');
    const [dialog, setDialog] = useState<DialogKind>(null);

    const profileForm = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: { fullName: '', email: '', phone: '', birth: '' },
    });

    const passwordForm = useForm<PasswordFormValues>({
        resolver: zodResolver(passwordSchema),
        defaultValues: {
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
        },
    });

    const { upcoming, past } = useMemo(() => {
        const items = appointmentsQuery.data ?? [];
        const upcomingList: Appointment[] = [];
        const pastList: Appointment[] = [];
        for (const item of items) {
            if (isUpcoming(item)) {
                upcomingList.push(item);
            } else {
                pastList.push(item);
            }
        }
        upcomingList.sort(
            (a, b) =>
                new Date(a.scheduledAt).getTime() -
                new Date(b.scheduledAt).getTime(),
        );
        pastList.sort(
            (a, b) =>
                new Date(b.scheduledAt).getTime() -
                new Date(a.scheduledAt).getTime(),
        );
        return { upcoming: upcomingList, past: pastList };
    }, [appointmentsQuery.data]);

    const canEditProfile = role === 'patient' || role === 'admin';

    const openEditProfile = () => {
        if (!profileQuery.data) return;
        profileForm.reset({
            fullName: profileQuery.data.fullName,
            email: profileQuery.data.email,
            phone: profileQuery.data.phone,
            birth: profileQuery.data.birth,
        });
        setDialog('edit-profile');
    };

    const openChangePassword = () => {
        passwordForm.reset({
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
        });
        setDialog('change-password');
    };

    const closeDialog = () => setDialog(null);

    const handleProfileSubmit = profileForm.handleSubmit(async (values) => {
        try {
            await updateProfile(values).unwrap();
            addToast({
                name: 'profile-saved',
                title: 'Профиль обновлён',
                theme: 'success',
            });
            closeDialog();
        } catch {
            addToast({
                name: 'profile-error',
                title: 'Не удалось обновить профиль',
                theme: 'danger',
            });
        }
    });

    const handlePasswordSubmit = passwordForm.handleSubmit(async (values) => {
        try {
            await changePassword({
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
            }).unwrap();
            addToast({
                name: 'password-saved',
                title: 'Пароль обновлён',
                theme: 'success',
            });
            closeDialog();
        } catch (err) {
            const message =
                err && typeof err === 'object' && 'data' in err
                    ? ((err as { data?: { message?: string } }).data
                          ?.message ?? 'Не удалось сменить пароль')
                    : 'Не удалось сменить пароль';
            addToast({
                name: 'password-error',
                title: 'Ошибка',
                content: message,
                theme: 'danger',
            });
        }
    });

    const handleCancelAppointment = async (appointment: Appointment) => {
        if (
            !window.confirm(
                `Отменить запись к ${appointment.doctorName}?`,
            )
        ) {
            return;
        }
        try {
            await cancelAppointment({ id: appointment.id }).unwrap();
            addToast({
                name: 'appointment-cancelled',
                title: 'Запись отменена',
                theme: 'info',
            });
        } catch {
            addToast({
                name: 'appointment-cancel-error',
                title: 'Не удалось отменить',
                theme: 'danger',
            });
        }
    };

    useEffect(() => {
        if (dialog !== 'edit-profile' || !profileQuery.data) return;
        profileForm.reset({
            fullName: profileQuery.data.fullName,
            email: profileQuery.data.email,
            phone: profileQuery.data.phone,
            birth: profileQuery.data.birth,
        });
    }, [dialog, profileQuery.data, profileForm]);

    if (profileQuery.isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (profileQuery.isError || !profileQuery.data) {
        return (
            <Alert
                theme="danger"
                title="Не удалось загрузить профиль"
                message="Попробуйте обновить страницу."
            />
        );
    }

    const profile = profileQuery.data;
    const visible = activeTab === 'upcoming' ? upcoming : past;

    return (
        <div className={styles.root}>
            <Card view="filled" className={styles.profileCard}>
                <div className={styles.profileHeader}>
                    <Avatar text={profile.fullName} size="xl" theme="brand" />
                    <Text variant="display-2" as="h1">
                        {profile.fullName}
                    </Text>
                </div>

                <dl className={styles.fields}>
                    <div className={styles.field}>
                        <Text variant="caption-2" color="secondary" as="dt">
                            Email
                        </Text>
                        <Text variant="body-2" as="dd">
                            {profile.email}
                        </Text>
                    </div>
                    <div className={styles.field}>
                        <Text variant="caption-2" color="secondary" as="dt">
                            Телефон
                        </Text>
                        <Text variant="body-2" as="dd">
                            {profile.phone}
                        </Text>
                    </div>
                    <div className={styles.field}>
                        <Text variant="caption-2" color="secondary" as="dt">
                            Дата рождения
                        </Text>
                        <Text variant="body-2" as="dd">
                            {dateFormatter.format(new Date(profile.birth))}
                        </Text>
                    </div>
                </dl>

                <div className={styles.profileActions}>
                    {canEditProfile && (
                        <Button view="outlined" size="l" onClick={openEditProfile}>
                            Редактировать
                        </Button>
                    )}
                    <Button view="outlined" size="l" onClick={openChangePassword}>
                        Сменить пароль
                    </Button>
                </div>

                {!canEditProfile && (
                    <Alert
                        theme="info"
                        message="Изменения в личные данные вносит администратор клиники."
                    />
                )}
            </Card>

            {role === 'patient' && (
                <section className={styles.appointmentsSection}>
                    <Text variant="header-1" as="h2">
                        Мои записи
                    </Text>
                    <TabProvider
                        value={activeTab}
                        onUpdate={(value) => setActiveTab(value as TabValue)}
                    >
                        <TabList size="m">
                            <Tab value="upcoming" counter={upcoming.length}>
                                Предстоящие
                            </Tab>
                            <Tab value="past" counter={past.length}>
                                Прошедшие
                            </Tab>
                        </TabList>
                    </TabProvider>

                    {visible.length === 0 ? (
                        <Alert
                            theme="info"
                            message={
                                activeTab === 'upcoming'
                                    ? 'Предстоящих записей нет. Запишитесь к врачу из главного меню.'
                                    : 'Прошедших записей пока нет.'
                            }
                        />
                    ) : (
                        <div className={styles.appointmentsGrid}>
                            {visible.map((appointment) => (
                                <AppointmentCard
                                    key={appointment.id}
                                    appointment={appointment}
                                    onCancel={
                                        activeTab === 'upcoming'
                                            ? () =>
                                                  handleCancelAppointment(
                                                      appointment,
                                                  )
                                            : undefined
                                    }
                                    cancelLoading={
                                        cancelState.isLoading &&
                                        cancelState.originalArgs?.id ===
                                            appointment.id
                                    }
                                    recordHref={
                                        activeTab === 'past' &&
                                        appointment.status === 'completed'
                                            ? `/profile/records?appointment=${appointment.id}`
                                            : undefined
                                    }
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}

            <Modal open={dialog === 'edit-profile'} onClose={closeDialog}>
                <form
                    className={styles.dialogForm}
                    onSubmit={handleProfileSubmit}
                    noValidate
                >
                    <Text variant="header-1" as="h2">
                        Редактирование профиля
                    </Text>

                    <Controller
                        control={profileForm.control}
                        name="fullName"
                        render={({ field, fieldState }) => (
                            <TextInput
                                size="l"
                                label="ФИО"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={fieldState.error?.message}
                                validationState={
                                    fieldState.error ? 'invalid' : undefined
                                }
                            />
                        )}
                    />
                    <Controller
                        control={profileForm.control}
                        name="email"
                        render={({ field, fieldState }) => (
                            <TextInput
                                size="l"
                                label="Email"
                                type="email"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={fieldState.error?.message}
                                validationState={
                                    fieldState.error ? 'invalid' : undefined
                                }
                            />
                        )}
                    />
                    <Controller
                        control={profileForm.control}
                        name="phone"
                        render={({ field, fieldState }) => (
                            <TextInput
                                size="l"
                                label="Телефон"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={fieldState.error?.message}
                                validationState={
                                    fieldState.error ? 'invalid' : undefined
                                }
                            />
                        )}
                    />
                    <Controller
                        control={profileForm.control}
                        name="birth"
                        render={({ field, fieldState }) => {
                            const value: DateTime | null = field.value
                                ? dateTime({ input: field.value })
                                : null;
                            return (
                                <DatePicker
                                    size="l"
                                    label="Дата рождения"
                                    placeholder="дд.мм.гггг"
                                    format="DD.MM.YYYY"
                                    value={value}
                                    onUpdate={(next) =>
                                        field.onChange(
                                            next
                                                ? next
                                                      .toISOString()
                                                      .slice(0, 10)
                                                : '',
                                        )
                                    }
                                    errorMessage={fieldState.error?.message}
                                    validationState={
                                        fieldState.error ? 'invalid' : undefined
                                    }
                                />
                            );
                        }}
                    />

                    <div className={styles.dialogActions}>
                        <Button view="flat" size="l" onClick={closeDialog}>
                            Отмена
                        </Button>
                        <Button
                            type="submit"
                            view="action"
                            size="l"
                            loading={updateState.isLoading}
                        >
                            Сохранить
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal open={dialog === 'change-password'} onClose={closeDialog}>
                <form
                    className={styles.dialogForm}
                    onSubmit={handlePasswordSubmit}
                    noValidate
                >
                    <Text variant="header-1" as="h2">
                        Смена пароля
                    </Text>

                    <Controller
                        control={passwordForm.control}
                        name="currentPassword"
                        render={({ field, fieldState }) => (
                            <TextInput
                                size="l"
                                label="Текущий пароль"
                                type="password"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={fieldState.error?.message}
                                validationState={
                                    fieldState.error ? 'invalid' : undefined
                                }
                            />
                        )}
                    />
                    <Controller
                        control={passwordForm.control}
                        name="newPassword"
                        render={({ field, fieldState }) => (
                            <TextInput
                                size="l"
                                label="Новый пароль"
                                type="password"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={fieldState.error?.message}
                                validationState={
                                    fieldState.error ? 'invalid' : undefined
                                }
                            />
                        )}
                    />
                    <Controller
                        control={passwordForm.control}
                        name="confirmPassword"
                        render={({ field, fieldState }) => (
                            <TextInput
                                size="l"
                                label="Повторите пароль"
                                type="password"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={fieldState.error?.message}
                                validationState={
                                    fieldState.error ? 'invalid' : undefined
                                }
                            />
                        )}
                    />

                    <div className={styles.dialogActions}>
                        <Button view="flat" size="l" onClick={closeDialog}>
                            Отмена
                        </Button>
                        <Button
                            type="submit"
                            view="action"
                            size="l"
                            loading={changePasswordState.isLoading}
                        >
                            Сменить пароль
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
