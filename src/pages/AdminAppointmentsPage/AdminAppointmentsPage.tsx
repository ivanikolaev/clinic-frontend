import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { DatePicker } from '@gravity-ui/date-components';
import { type DateTime,dateTime } from '@gravity-ui/date-utils';
import {
    Alert,
    Button,
    Label,
    Loader,
    Modal,
    Select,
    Tab,
    Table,
    type TableColumnConfig,
    TabList,
    TabProvider,
    Text,
    TextArea,
    useToaster,
} from '@gravity-ui/uikit';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
    useListAllAppointmentsQuery,
    useUpdateAppointmentMutation,
} from '@/api/adminApi';
import { useGetDoctorsQuery } from '@/api/doctorsApi';
import { useGetAvailableSlotsQuery } from '@/api/scheduleApi';
import { getSpecializationLabel } from '@/mocks/data/specialties';
import type { Appointment, AppointmentStatus } from '@/types/appointment';

import styles from './AdminAppointmentsPage.module.css';

const STATUS_LABELS: Record<AppointmentStatus, string[]> = {
    scheduled: ['Новые', 'Новое'],
    approved: ['Подтверждённые', 'Подтверждено'],
    completed: ['Завершённые', 'Завершено'],
    cancelled: ['Отменённые', 'Отменено'],
    no_show: ['Неявки', 'Не явился'],
};

const STATUS_THEMES: Record<
    AppointmentStatus,
    'normal' | 'success' | 'danger' | 'warning' | 'info'
> = {
    scheduled: 'info',
    approved: 'normal',
    completed: 'success',
    cancelled: 'danger',
    no_show: 'warning',
};

const STATUS_ORDER: AppointmentStatus[] = [
    'scheduled',
    'approved',
    'completed',
    'cancelled',
    'no_show',
];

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

const editSchema = z.object({
    doctorId: z.string().min(1, 'Выберите врача'),
    scheduledDate: z
        .custom<DateTime | null>()
        .refine((value): value is DateTime => value !== null, {
            message: 'Укажите дату',
        }),
    slotId: z.string().min(1, 'Выберите время'),
    reason: z.string().min(3, 'Опишите причину').max(500, 'Не более 500 символов'),
});

type EditFormValues = z.input<typeof editSchema>;

export const AdminAppointmentsPage = () => {
    const { add: addToast } = useToaster();
    const [tab, setTab] = useState<AppointmentStatus>('scheduled');
    const [viewing, setViewing] = useState<Appointment | null>(null);

    // Грузим все записи сразу — фильтры применяем на клиенте.
    const appointmentsQuery = useListAllAppointmentsQuery({});
    const doctorsQuery = useGetDoctorsQuery();
    const [updateAppointment, updateState] = useUpdateAppointmentMutation();

    const allAppointments = useMemo(
        () => appointmentsQuery.data ?? [],
        [appointmentsQuery.data],
    );

    const byStatus = useMemo(() => {
        const result: Record<AppointmentStatus, Appointment[]> = {
            scheduled: [],
            approved: [],
            completed: [],
            cancelled: [],
            no_show: [],
        };
        for (const item of allAppointments) {
            result[item.status].push(item);
        }
        return result;
    }, [allAppointments]);

    const doctorOptions = useMemo(
        () =>
            (doctorsQuery.data ?? []).map((d) => ({
                value: d.id,
                content: `${d.fullName} — ${getSpecializationLabel(
                    d.specialization,
                )}`,
            })),
        [doctorsQuery.data],
    );

    const editForm = useForm<EditFormValues>({
        resolver: zodResolver(editSchema),
        defaultValues: {
            doctorId: '',
            scheduledDate: null,
            slotId: '',
            reason: '',
        },
    });

    // Заполняем форму при открытии модалки.
    useEffect(() => {
        if (!viewing) return;
        editForm.reset({
            doctorId: viewing.doctorId,
            scheduledDate: dateTime({ input: viewing.scheduledAt }).startOf(
                'day',
            ),
            slotId: viewing.timeSlotId,
            reason: viewing.reason,
        });
    }, [viewing, editForm]);

    const watchedDoctorId = editForm.watch('doctorId');
    const watchedDate = editForm.watch('scheduledDate');
    const watchedSlot = editForm.watch('slotId');

    const slotsQuery = useGetAvailableSlotsQuery(
        watchedDoctorId && watchedDate
            ? {
                  doctorId: watchedDoctorId,
                  date: watchedDate.toISOString().slice(0, 10),
              }
            : { doctorId: '', date: '' },
        { skip: !watchedDoctorId || !watchedDate || !viewing },
    );

    // Слот текущей записи помечаем как free, чтобы admin мог его сохранить.
    const slotOptions = useMemo(() => {
        const list = slotsQuery.data ?? [];
        const currentSlot = viewing?.timeSlotId;
        const hasCurrent = list.some((s) => s.id === currentSlot);
        const base = list.map((slot) => ({
            value: slot.id,
            content: slot.startTime,
            disabled:
                slot.status === 'taken' && slot.id !== currentSlot,
        }));
        // Если текущий слот относится к другому дню/врачу и потому отсутствует,
        // подкинем его, чтобы Select не показывал пусто.
        if (!hasCurrent && currentSlot && viewing) {
            const time = new Date(viewing.scheduledAt).toLocaleTimeString(
                'ru-RU',
                { hour: '2-digit', minute: '2-digit' },
            );
            base.unshift({
                value: currentSlot,
                content: `${time} (текущий)`,
                disabled: false,
            });
        }
        return base;
    }, [slotsQuery.data, viewing]);

    // При смене врача/даты сбрасываем слот, если его больше нет среди опций.
    useEffect(() => {
        if (!watchedSlot) return;
        const exists = slotOptions.some((opt) => opt.value === watchedSlot);
        if (!exists) {
            editForm.setValue('slotId', '');
        }
    }, [slotOptions, watchedSlot, editForm]);

    // Подтверждать можно только новые (SCHEDULED) записи. Подтверждённые
    // повторно не подтверждаются — только отменяются.
    const canApprove = viewing?.status === 'scheduled';
    const canCancel =
        viewing?.status === 'scheduled' || viewing?.status === 'approved';
    // Редактировать поля имеет смысл только при подтверждении: для уже
    // подтверждённой записи разрешена лишь отмена, без правок.
    const fieldsDisabled = !canApprove;

    const closeModal = () => setViewing(null);

    const submitApprove = editForm.handleSubmit(async (values) => {
        if (!viewing) return;
        try {
            const scheduledDate = values.scheduledDate as DateTime;
            await updateAppointment({
                id: viewing.id,
                doctorId: values.doctorId,
                timeSlotId: values.slotId,
                reason: values.reason,
                status: 'approved',
            }).unwrap();
            // используем переменную, чтобы тс не ругался на неиспользованную
            void scheduledDate;
            addToast({
                name: 'appointment-approved',
                title:
                    viewing.status === 'scheduled'
                        ? 'Запись подтверждена'
                        : 'Запись обновлена',
                theme: 'success',
            });
            closeModal();
        } catch {
            addToast({
                name: 'appointment-approve-error',
                title: 'Не удалось сохранить',
                theme: 'danger',
            });
        }
    });

    const handleCancel = async () => {
        if (!viewing) return;
        const reasonInput = window.prompt(
            'Укажите причину отмены',
            viewing.reason,
        );
        if (reasonInput === null) return;
        const reason = reasonInput.trim();
        if (reason.length < 3) {
            addToast({
                name: 'appointment-cancel-validation',
                title: 'Укажите причину отмены',
                theme: 'danger',
            });
            return;
        }
        try {
            await updateAppointment({
                id: viewing.id,
                status: 'cancelled',
                reason,
            }).unwrap();
            addToast({
                name: 'appointment-cancelled',
                title: 'Запись отменена',
                theme: 'info',
            });
            closeModal();
        } catch {
            addToast({
                name: 'appointment-cancel-error',
                title: 'Не удалось отменить запись',
                theme: 'danger',
            });
        }
    };

    const columns: TableColumnConfig<Appointment>[] = [
        {
            id: 'scheduledAt',
            name: 'Дата и время',
            template: (item) =>
                dateTimeFormatter.format(new Date(item.scheduledAt)),
        },
        {
            id: 'doctor',
            name: 'Врач',
            template: (item) => (
                <div className={styles.doctorCell}>
                    <Text variant="body-2">{item.doctorName}</Text>
                    <Label theme="info" size="s">
                        {getSpecializationLabel(item.doctorSpecialization)}
                    </Label>
                </div>
            ),
        },
        {
            id: 'patient',
            name: 'Пациент',
            template: (item) => item.patientName,
        },
        {
            id: 'reason',
            name: 'Причина',
            template: (item) => (
                <Text variant="body-2" className={styles.reasonCell}>
                    {item.reason}
                </Text>
            ),
        },
        {
            id: 'status',
            name: 'Статус',
            template: (item) => (
                <Label theme={STATUS_THEMES[item.status]} size="s">
                    {STATUS_LABELS[item.status][1]}
                </Label>
            ),
        },
        {
            id: 'actions',
            name: '',
            template: (item) => (
                <Button view="flat" size="s" onClick={() => setViewing(item)}>
                    Посмотреть
                </Button>
            ),
        },
    ];

    const items = byStatus[tab];

    return (
        <div className={styles.root}>
            <header>
                <Text variant="display-2" as="h1">
                    Записи пациентов
                </Text>
                <Text variant="body-2" color="secondary">
                    Просмотр всех записей по статусам, подтверждение и отмена.
                </Text>
            </header>

            <TabProvider
                value={tab}
                onUpdate={(value) => setTab(value as AppointmentStatus)}
            >
                <TabList size="m">
                    {STATUS_ORDER.map((status) => (
                        <Tab
                            key={status}
                            value={status}
                            counter={byStatus[status].length}
                        >
                            {STATUS_LABELS[status][0]}
                        </Tab>
                    ))}
                </TabList>
            </TabProvider>

            {appointmentsQuery.isLoading ? (
                <div className={styles.center}>
                    <Loader size="l" />
                </div>
            ) : items.length === 0 ? (
                <Alert
                    theme="info"
                    message="В этой группе записей пока нет."
                />
            ) : (
                <Table
                    data={items}
                    columns={columns}
                    className={styles.table}
                />
            )}

            <Modal open={viewing !== null} onClose={closeModal}>
                <form className={styles.dialog} onSubmit={submitApprove}>
                    <Text variant="header-1" as="h2">
                        Запись на приём
                    </Text>

                    {viewing && (
                        <>
                            <section className={styles.patientBlock}>
                                <Text variant="subheader-2" as="h3">
                                    Пациент
                                </Text>
                                <dl className={styles.patientGrid}>
                                    <div className={styles.patientItem}>
                                        <dt>ФИО</dt>
                                        <dd>{viewing.patientName}</dd>
                                    </div>
                                    <div className={styles.patientItem}>
                                        <dt>Возраст</dt>
                                        <dd>
                                            {formatAge(
                                                calculateAge(viewing.patientBirth),
                                            )}{' '}
                                            ·{' '}
                                            {dateFormatter.format(
                                                new Date(viewing.patientBirth),
                                            )}
                                        </dd>
                                    </div>
                                    <div className={styles.patientItem}>
                                        <dt>Телефон</dt>
                                        <dd>{viewing.patientPhone}</dd>
                                    </div>
                                    <div className={styles.patientItem}>
                                        <dt>Email</dt>
                                        <dd>{viewing.patientEmail}</dd>
                                    </div>
                                </dl>
                            </section>

                            <section className={styles.patientBlock}>
                                <div className={styles.editHeader}>
                                    <Text variant="subheader-2" as="h3">
                                        Параметры записи
                                    </Text>
                                    <Label
                                        theme={STATUS_THEMES[viewing.status]}
                                        size="s"
                                    >
                                        {STATUS_LABELS[viewing.status][1]}
                                    </Label>
                                </div>

                                <Controller
                                    control={editForm.control}
                                    name="doctorId"
                                    render={({ field, fieldState }) => (
                                        <Select
                                            size="l"
                                            label="Врач"
                                            value={field.value ? [field.value] : []}
                                            onUpdate={(v) =>
                                                field.onChange(v[0] ?? '')
                                            }
                                            options={doctorOptions}
                                            filterable
                                            disabled={fieldsDisabled}
                                            errorMessage={fieldState.error?.message}
                                            validationState={
                                                fieldState.error
                                                    ? 'invalid'
                                                    : undefined
                                            }
                                            width="max"
                                        />
                                    )}
                                />

                                <div className={styles.row}>
                                    <Controller
                                        control={editForm.control}
                                        name="scheduledDate"
                                        render={({ field, fieldState }) => (
                                            <DatePicker
                                                size="l"
                                                label="Дата"
                                                format="DD.MM.YYYY"
                                                value={field.value ?? null}
                                                onUpdate={(value) =>
                                                    field.onChange(value)
                                                }
                                                disabled={fieldsDisabled}
                                                errorMessage={
                                                    fieldState.error?.message
                                                }
                                                validationState={
                                                    fieldState.error
                                                        ? 'invalid'
                                                        : undefined
                                                }
                                            />
                                        )}
                                    />
                                    <Controller
                                        control={editForm.control}
                                        name="slotId"
                                        render={({ field, fieldState }) => (
                                            <Select
                                                size="l"
                                                label="Время"
                                                value={
                                                    field.value
                                                        ? [field.value]
                                                        : []
                                                }
                                                onUpdate={(values) =>
                                                    field.onChange(
                                                        values[0] ?? '',
                                                    )
                                                }
                                                options={slotOptions}
                                                disabled={
                                                    fieldsDisabled ||
                                                    slotsQuery.isFetching ||
                                                    slotOptions.length === 0
                                                }
                                                loading={slotsQuery.isFetching}
                                                errorMessage={
                                                    fieldState.error?.message
                                                }
                                                validationState={
                                                    fieldState.error
                                                        ? 'invalid'
                                                        : undefined
                                                }
                                                width="max"
                                            />
                                        )}
                                    />
                                </div>

                                <Controller
                                    control={editForm.control}
                                    name="reason"
                                    render={({ field, fieldState }) => (
                                        <TextArea
                                            size="l"
                                            rows={3}
                                            placeholder="Причина обращения"
                                            value={field.value}
                                            onUpdate={field.onChange}
                                            disabled={fieldsDisabled}
                                            errorMessage={
                                                fieldState.error?.message
                                            }
                                            validationState={
                                                fieldState.error
                                                    ? 'invalid'
                                                    : undefined
                                            }
                                        />
                                    )}
                                />
                            </section>

                            <div className={styles.dialogActions}>
                                {!canApprove && !canCancel && (
                                    <Button
                                        view="flat"
                                        size="l"
                                        onClick={closeModal}
                                    >
                                        Закрыть
                                    </Button>
                                )}
                                {canCancel && (
                                    <Button
                                        view="outlined-danger"
                                        size="l"
                                        onClick={handleCancel}
                                        loading={updateState.isLoading}
                                    >
                                        Отменить
                                    </Button>
                                )}
                                {canApprove && (
                                    <Button
                                        type="submit"
                                        view="action"
                                        size="l"
                                        loading={updateState.isLoading}
                                    >
                                        Подтвердить
                                    </Button>
                                )}
                            </div>
                        </>
                    )}
                </form>
            </Modal>
        </div>
    );
};
