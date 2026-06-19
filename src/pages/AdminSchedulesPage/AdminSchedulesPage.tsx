import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { DatePicker } from '@gravity-ui/date-components';
import { type DateTime,dateTime } from '@gravity-ui/date-utils';
import { TrashBin } from '@gravity-ui/icons';
import {
    Alert,
    Button,
    Label,
    Loader,
    Modal,
    Select,
    Table,
    type TableColumnConfig,
    Text,
    TextInput,
    useToaster,
} from '@gravity-ui/uikit';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
    useCreateScheduleMutation,
    useDeleteScheduleMutation,
    useListSchedulesQuery,
    useUpdateScheduleMutation,
} from '@/api/adminApi';
import { useGetDoctorsQuery } from '@/api/doctorsApi';
import { getSpecializationLabel } from '@/mocks/data/specialties';
import type { DoctorSchedule } from '@/types/schedule';

import styles from './AdminSchedulesPage.module.css';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const scheduleSchema = z
    .object({
        doctorId: z.string().min(1, 'Выберите врача'),
        workDate: z
            .string()
            .regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат YYYY-MM-DD'),
        startTime: z.string().regex(TIME_REGEX, 'Формат ЧЧ:ММ'),
        endTime: z.string().regex(TIME_REGEX, 'Формат ЧЧ:ММ'),
        room: z.string().min(1, 'Укажите кабинет'),
    })
    .refine(
        (data) => {
            const [sh = 0, sm = 0] = data.startTime.split(':').map(Number);
            const [eh = 0, em = 0] = data.endTime.split(':').map(Number);
            return sh * 60 + sm < eh * 60 + em;
        },
        { message: 'Конец смены должен быть позже начала', path: ['endTime'] },
    );

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

type DialogState =
    | { mode: 'create' }
    | { mode: 'edit'; schedule: DoctorSchedule };

export const AdminSchedulesPage = () => {
    const { add: addToast } = useToaster();
    const schedulesQuery = useListSchedulesQuery();
    const doctorsQuery = useGetDoctorsQuery();
    const [createSchedule, createState] = useCreateScheduleMutation();
    const [updateSchedule, updateState] = useUpdateScheduleMutation();
    const [deleteSchedule] = useDeleteScheduleMutation();

    const [dialog, setDialog] = useState<DialogState | null>(null);

    const doctorOptions = useMemo(
        () =>
            (doctorsQuery.data ?? []).map((d) => ({
                value: d.id,
                content: `${d.fullName} — ${getSpecializationLabel(d.specialization)}`,
            })),
        [doctorsQuery.data],
    );

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ScheduleFormValues>({
        resolver: zodResolver(scheduleSchema),
        defaultValues: {
            doctorId: '',
            workDate: '',
            startTime: '09:00',
            endTime: '18:00',
            room: '',
        },
    });

    const openCreate = () => {
        reset({
            doctorId: '',
            workDate: '',
            startTime: '09:00',
            endTime: '18:00',
            room: '',
        });
        setDialog({ mode: 'create' });
    };

    const openEdit = (schedule: DoctorSchedule) => {
        reset({
            doctorId: schedule.doctorId,
            workDate: schedule.workDate,
            startTime: schedule.startTime,
            endTime: schedule.endTime,
            room: schedule.room,
        });
        setDialog({ mode: 'edit', schedule });
    };

    const onSubmit = handleSubmit(async (values) => {
        try {
            if (dialog?.mode === 'edit') {
                await updateSchedule({
                    id: dialog.schedule.id,
                    ...values,
                }).unwrap();
                addToast({
                    name: 'schedule-updated',
                    title: 'Смена обновлена',
                    theme: 'success',
                });
            } else {
                await createSchedule(values).unwrap();
                addToast({
                    name: 'schedule-created',
                    title: 'Смена создана',
                    theme: 'success',
                });
            }
            setDialog(null);
        } catch (err) {
            const message =
                err && typeof err === 'object' && 'data' in err
                    ? ((err as { data?: { message?: string } }).data?.message ??
                      'Не удалось сохранить смену')
                    : 'Не удалось сохранить смену';
            addToast({
                name: 'schedule-error',
                title: 'Ошибка',
                content: message,
                theme: 'danger',
            });
        }
    });

    const handleDelete = async (schedule: DoctorSchedule) => {
        if (
            !window.confirm(
                `Удалить смену ${schedule.doctorName} ${schedule.workDate} ${schedule.startTime}–${schedule.endTime}?`,
            )
        ) {
            return;
        }
        try {
            await deleteSchedule(schedule.id).unwrap();
            addToast({
                name: 'schedule-deleted',
                title: 'Смена удалена',
                theme: 'info',
            });
        } catch {
            addToast({
                name: 'schedule-delete-error',
                title: 'Не удалось удалить смену',
                theme: 'danger',
            });
        }
    };

    const columns: TableColumnConfig<DoctorSchedule>[] = [
        { id: 'workDate', name: 'Дата' },
        {
            id: 'doctorName',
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
            id: 'time',
            name: 'Время',
            template: (item) => `${item.startTime} – ${item.endTime}`,
        },
        { id: 'room', name: 'Кабинет' },
        {
            id: 'actions',
            name: '',
            template: (item) => (
                <div className={styles.rowActions}>
                    <Button
                        view="flat"
                        size="s"
                        onClick={() => openEdit(item)}
                    >
                        Редактировать
                    </Button>
                    <Button
                        view="flat-danger"
                        size="s"
                        onClick={() => handleDelete(item)}
                    >
                        <TrashBin />
                    </Button>
                </div>
            ),
        },
    ];

    if (schedulesQuery.isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (schedulesQuery.isError) {
        return (
            <Alert
                theme="danger"
                title="Не удалось загрузить расписания"
                message="Попробуйте обновить страницу."
            />
        );
    }

    const items = schedulesQuery.data ?? [];

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <div>
                    <Text variant="display-2" as="h1">
                        Расписания врачей
                    </Text>
                    <Text variant="body-2" color="secondary">
                        Создавайте и редактируйте смены. Кабинет не может
                        пересекаться с другой сменой.
                    </Text>
                </div>
                <Button view="action" size="l" onClick={openCreate}>
                    Добавить смену
                </Button>
            </header>

            {items.length === 0 ? (
                <Alert
                    theme="info"
                    message="Смен пока нет. Нажмите «Добавить смену»."
                />
            ) : (
                <Table
                    data={items}
                    columns={columns}
                    className={styles.table}
                />
            )}

            <Modal open={dialog !== null} onClose={() => setDialog(null)}>
                <form className={styles.dialogForm} onSubmit={onSubmit} noValidate>
                    <Text variant="header-1" as="h2">
                        {dialog?.mode === 'edit'
                            ? 'Редактировать смену'
                            : 'Новая смена'}
                    </Text>

                    <Controller
                        control={control}
                        name="doctorId"
                        render={({ field }) => (
                            <Select
                                size="l"
                                label="Врач"
                                placeholder="Выберите врача"
                                value={field.value ? [field.value] : []}
                                onUpdate={(values) =>
                                    field.onChange(values[0] ?? '')
                                }
                                options={doctorOptions}
                                filterable
                                errorMessage={errors.doctorId?.message}
                                validationState={
                                    errors.doctorId ? 'invalid' : undefined
                                }
                                width="max"
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="workDate"
                        render={({ field }) => {
                            const value: DateTime | null = field.value
                                ? dateTime({ input: field.value })
                                : null;
                            return (
                                <DatePicker
                                    size="l"
                                    label="Дата"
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
                                    errorMessage={errors.workDate?.message}
                                    validationState={
                                        errors.workDate ? 'invalid' : undefined
                                    }
                                />
                            );
                        }}
                    />

                    <div className={styles.row}>
                        <Controller
                            control={control}
                            name="startTime"
                            render={({ field }) => (
                                <TextInput
                                    size="l"
                                    label="Начало"
                                    placeholder="09:00"
                                    value={field.value}
                                    onUpdate={field.onChange}
                                    errorMessage={errors.startTime?.message}
                                    validationState={
                                        errors.startTime
                                            ? 'invalid'
                                            : undefined
                                    }
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="endTime"
                            render={({ field }) => (
                                <TextInput
                                    size="l"
                                    label="Конец"
                                    placeholder="18:00"
                                    value={field.value}
                                    onUpdate={field.onChange}
                                    errorMessage={errors.endTime?.message}
                                    validationState={
                                        errors.endTime ? 'invalid' : undefined
                                    }
                                />
                            )}
                        />
                    </div>

                    <Controller
                        control={control}
                        name="room"
                        render={({ field }) => (
                            <TextInput
                                size="l"
                                label="Кабинет"
                                placeholder="312"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={errors.room?.message}
                                validationState={
                                    errors.room ? 'invalid' : undefined
                                }
                            />
                        )}
                    />

                    <div className={styles.dialogActions}>
                        <Button
                            view="flat"
                            size="l"
                            onClick={() => setDialog(null)}
                        >
                            Отмена
                        </Button>
                        <Button
                            type="submit"
                            view="action"
                            size="l"
                            loading={createState.isLoading || updateState.isLoading}
                        >
                            Сохранить
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
