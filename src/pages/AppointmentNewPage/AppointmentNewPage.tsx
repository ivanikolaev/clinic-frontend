import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DatePicker } from '@gravity-ui/date-components';
import { type DateTime,dateTime } from '@gravity-ui/date-utils';
import {
    Alert,
    Button,
    Loader,
    Select,
    Text,
    TextArea,
    useToaster,
} from '@gravity-ui/uikit';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { useCreateAppointmentMutation } from '@/api/appointmentsApi';
import { useGetDoctorsQuery } from '@/api/doctorsApi';
import { useGetAvailableSlotsQuery } from '@/api/scheduleApi';
import { getSpecializationLabel } from '@/mocks/data/specialties';

import styles from './AppointmentNewPage.module.css';

const appointmentSchema = z.object({
    doctorId: z.string().min(1, 'Выберите врача'),
    scheduledDate: z
        .custom<DateTime | null>()
        .refine((value): value is DateTime => value !== null, {
            message: 'Укажите дату',
        }),
    slotId: z.string().min(1, 'Выберите время'),
    reason: z
        .string()
        .min(3, 'Опишите причину визита')
        .max(500, 'Не более 500 символов'),
});

type AppointmentFormValues = z.input<typeof appointmentSchema>;

const today = () => dateTime().startOf('day');

const formatDateForApi = (value: DateTime): string =>
    value.toISOString().slice(0, 10);

export const AppointmentNewPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const preselectedDoctorId = searchParams.get('doctorId') ?? '';
    const { add: addToast } = useToaster();

    const doctorsQuery = useGetDoctorsQuery();
    const [createAppointment, createAppointmentState] =
        useCreateAppointmentMutation();

    const {
        control,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<AppointmentFormValues>({
        resolver: zodResolver(appointmentSchema),
        defaultValues: {
            doctorId: preselectedDoctorId,
            scheduledDate: today(),
            slotId: '',
            reason: '',
        },
    });

    useEffect(() => {
        if (preselectedDoctorId) {
            reset((prev) => ({ ...prev, doctorId: preselectedDoctorId }));
        }
    }, [preselectedDoctorId, reset]);

    const watchedDoctorId = watch('doctorId');
    const watchedDate = watch('scheduledDate');

    const slotsQuery = useGetAvailableSlotsQuery(
        watchedDoctorId && watchedDate
            ? {
                  doctorId: watchedDoctorId,
                  date: formatDateForApi(watchedDate),
              }
            : { doctorId: '', date: '' },
        { skip: !watchedDoctorId || !watchedDate },
    );

    // Если выбранный слот стал недоступен или сменились врач/дата — сбрасываем.
    useEffect(() => {
        setValue('slotId', '');
    }, [watchedDoctorId, watchedDate, setValue]);

    const doctorOptions = useMemo(
        () =>
            doctorsQuery.data?.map((doctor) => ({
                value: doctor.id,
                content: `${doctor.fullName} — ${getSpecializationLabel(
                    doctor.specialization,
                )}`,
            })) ?? [],
        [doctorsQuery.data],
    );

    const slotOptions = useMemo(
        () =>
            (slotsQuery.data ?? []).map((slot) => ({
                value: slot.id,
                content: slot.startTime,
                disabled: slot.status === 'taken',
            })),
        [slotsQuery.data],
    );

    const hasSlots = slotOptions.length > 0;
    const slotsLoading = slotsQuery.isFetching;

    const handleFormSubmit = handleSubmit(async (values) => {
        try {
            await createAppointment({
                doctorId: values.doctorId,
                timeSlotId: values.slotId,
                reason: values.reason.trim(),
            }).unwrap();

            addToast({
                name: 'appointment-created',
                title: 'Запись создана',
                content:
                    'Администратор подтвердит её в ближайшее время. Статус виден в личном кабинете.',
                theme: 'success',
            });
            navigate('/profile');
        } catch {
            addToast({
                name: 'appointment-error',
                title: 'Не удалось создать запись',
                content: 'Попробуйте ещё раз или выберите другое время.',
                theme: 'danger',
            });
        }
    });

    if (doctorsQuery.isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (doctorsQuery.isError) {
        return (
            <Alert
                theme="danger"
                title="Не удалось загрузить список врачей"
                message="Попробуйте обновить страницу."
            />
        );
    }

    const slotPlaceholder = !watchedDoctorId
        ? 'Сначала выберите врача'
        : slotsLoading
          ? 'Загрузка слотов…'
          : hasSlots
            ? 'Выберите время'
            : 'Свободных слотов нет';

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <Text variant="display-2" as="h1">
                    Запись на приём
                </Text>
                <Text variant="body-2" color="secondary">
                    Заполните форму — мы подтвердим запись в течение нескольких
                    минут.
                </Text>
            </header>

            <form className={styles.form} onSubmit={handleFormSubmit} noValidate>
                <Controller
                    control={control}
                    name="doctorId"
                    render={({ field }) => (
                        <Select
                            size="l"
                            label="Врач"
                            placeholder="Выберите специалиста"
                            value={field.value ? [field.value] : []}
                            onUpdate={(values) => field.onChange(values[0] ?? '')}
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

                <div className={styles.row}>
                    <Controller
                        control={control}
                        name="scheduledDate"
                        render={({ field }) => (
                            <DatePicker
                                size="l"
                                label="Дата"
                                placeholder="дд.мм.гггг"
                                format="DD.MM.YYYY"
                                hasClear
                                value={field.value ?? null}
                                onUpdate={(value) => field.onChange(value)}
                                onBlur={field.onBlur}
                                minValue={today()}
                                errorMessage={errors.scheduledDate?.message}
                                validationState={
                                    errors.scheduledDate ? 'invalid' : undefined
                                }
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="slotId"
                        render={({ field }) => (
                            <Select
                                size="l"
                                label="Время"
                                placeholder={slotPlaceholder}
                                value={field.value ? [field.value] : []}
                                onUpdate={(values) =>
                                    field.onChange(values[0] ?? '')
                                }
                                options={slotOptions}
                                disabled={
                                    !watchedDoctorId || !hasSlots || slotsLoading
                                }
                                loading={slotsLoading}
                                errorMessage={errors.slotId?.message}
                                validationState={
                                    errors.slotId ? 'invalid' : undefined
                                }
                                width="max"
                            />
                        )}
                    />
                </div>

                <Controller
                    control={control}
                    name="reason"
                    render={({ field }) => (
                        <TextArea
                            size="l"
                            rows={4}
                            placeholder="Опишите жалобы или цель визита"
                            value={field.value ?? ''}
                            onUpdate={field.onChange}
                            errorMessage={errors.reason?.message}
                            validationState={
                                errors.reason ? 'invalid' : undefined
                            }
                        />
                    )}
                />

                <Button
                    type="submit"
                    view="action"
                    size="l"
                    loading={isSubmitting || createAppointmentState.isLoading}
                >
                    Записаться
                </Button>
            </form>
        </div>
    );
};
