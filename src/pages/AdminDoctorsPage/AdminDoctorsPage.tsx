import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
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
    TextArea,
    TextInput,
    useToaster,
} from '@gravity-ui/uikit';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
    useDeleteDoctorMutation,
    useListAdminDoctorsQuery,
    useUpdateDoctorMutation,
} from '@/api/adminApi';
import { specializationLabels } from '@/mocks/data/specialties';
import type { DoctorSpecialization, DoctorView } from '@/types/doctor';

import styles from './AdminDoctorsPage.module.css';

const SPECIALIZATION_VALUES: DoctorSpecialization[] = Object.keys(
    specializationLabels,
) as DoctorSpecialization[];

const doctorSchema = z.object({
    fullName: z.string().min(3, 'ФИО обязательно'),
    email: z.string().email('Некорректный email'),
    phone: z.string().min(5, 'Укажите телефон'),
    birth: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Укажите дату рождения'),
    specialization: z.enum(
        SPECIALIZATION_VALUES as [
            DoctorSpecialization,
            ...DoctorSpecialization[],
        ],
    ),
    qualification: z
        .string()
        .min(10, 'Опишите квалификацию (стаж + описание)'),
    price: z
        .string()
        .regex(/^\d+$/, 'Введите целую сумму в рублях'),
    avatar: z
        .string()
        .url('Укажите URL фото')
        .or(z.literal(''))
        .optional(),
});

type DoctorFormValues = z.infer<typeof doctorSchema>;

export const AdminDoctorsPage = () => {
    const navigate = useNavigate();
    const { add: addToast } = useToaster();
    const doctorsQuery = useListAdminDoctorsQuery();
    const [updateDoctor, updateState] = useUpdateDoctorMutation();
    const [deleteDoctor] = useDeleteDoctorMutation();

    const [editing, setEditing] = useState<DoctorView | null>(null);

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<DoctorFormValues>({
        resolver: zodResolver(doctorSchema),
        defaultValues: {
            fullName: '',
            email: '',
            phone: '',
            birth: '',
            specialization: 'therapist',
            qualification: '',
            price: '2500',
            avatar: '',
        },
    });

    const openEdit = (doctor: DoctorView) => {
        reset({
            fullName: doctor.fullName,
            email: doctor.email,
            phone: doctor.phone,
            birth: doctor.birth,
            specialization: doctor.specialization,
            qualification: doctor.qualification,
            price: String(doctor.price),
            avatar: doctor.avatar ?? '',
        });
        setEditing(doctor);
    };

    const onSubmit = handleSubmit(async (values) => {
        if (!editing) return;
        try {
            await updateDoctor({
                id: editing.id,
                fullName: values.fullName,
                email: values.email,
                phone: values.phone,
                birth: values.birth,
                specialization: values.specialization,
                qualification: values.qualification,
                price: Number(values.price),
                avatar: values.avatar || undefined,
            }).unwrap();
            addToast({
                name: 'doctor-updated',
                title: 'Врач обновлён',
                theme: 'success',
            });
            setEditing(null);
        } catch {
            addToast({
                name: 'doctor-error',
                title: 'Не удалось сохранить врача',
                theme: 'danger',
            });
        }
    });

    const handleDelete = async (doctor: DoctorView) => {
        if (!window.confirm(`Удалить врача ${doctor.fullName}?`)) return;
        try {
            await deleteDoctor(doctor.id).unwrap();
            addToast({
                name: 'doctor-deleted',
                title: 'Врач удалён',
                theme: 'info',
            });
        } catch {
            addToast({
                name: 'doctor-delete-error',
                title: 'Не удалось удалить',
                theme: 'danger',
            });
        }
    };

    const columns: TableColumnConfig<DoctorView>[] = [
        { id: 'fullName', name: 'ФИО' },
        {
            id: 'specialization',
            name: 'Специальность',
            template: (item) => (
                <Label theme="info" size="s">
                    {specializationLabels[item.specialization]}
                </Label>
            ),
        },
        { id: 'email', name: 'Email' },
        { id: 'phone', name: 'Телефон' },
        {
            id: 'price',
            name: 'Цена',
            template: (item) => `${item.price} ₽`,
        },
        {
            id: 'actions',
            name: '',
            template: (item) => (
                <div className={styles.rowActions}>
                    <Button view="flat" size="s" onClick={() => openEdit(item)}>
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

    if (doctorsQuery.isLoading) {
        return (
            <div className={styles.center}>
                <Loader size="l" />
            </div>
        );
    }

    if (doctorsQuery.isError) {
        return <Alert theme="danger" title="Не удалось загрузить врачей" />;
    }

    const items = doctorsQuery.data ?? [];

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <div>
                    <Text variant="display-2" as="h1">
                        Управление врачами
                    </Text>
                    <Text variant="body-2" color="secondary">
                        Редактируйте профили специалистов или добавьте нового
                        врача.
                    </Text>
                </div>
                <Button
                    view="action"
                    size="l"
                    onClick={() => navigate('/admin/doctors/new')}
                >
                    Добавить врача
                </Button>
            </header>

            {items.length === 0 ? (
                <Alert theme="info" message="Врачей пока нет." />
            ) : (
                <Table
                    data={items}
                    columns={columns}
                    className={styles.table}
                />
            )}

            <Modal open={editing !== null} onClose={() => setEditing(null)}>
                <form className={styles.dialogForm} onSubmit={onSubmit} noValidate>
                    <Text variant="header-1" as="h2">
                        Редактировать врача
                    </Text>

                    <Controller
                        control={control}
                        name="fullName"
                        render={({ field }) => (
                            <TextInput
                                size="l"
                                label="ФИО"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={errors.fullName?.message}
                                validationState={
                                    errors.fullName ? 'invalid' : undefined
                                }
                            />
                        )}
                    />

                    <div className={styles.row}>
                        <Controller
                            control={control}
                            name="email"
                            render={({ field }) => (
                                <TextInput
                                    size="l"
                                    label="Email"
                                    type="email"
                                    value={field.value}
                                    onUpdate={field.onChange}
                                    errorMessage={errors.email?.message}
                                    validationState={
                                        errors.email ? 'invalid' : undefined
                                    }
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="phone"
                            render={({ field }) => (
                                <TextInput
                                    size="l"
                                    label="Телефон"
                                    value={field.value}
                                    onUpdate={field.onChange}
                                    errorMessage={errors.phone?.message}
                                    validationState={
                                        errors.phone ? 'invalid' : undefined
                                    }
                                />
                            )}
                        />
                    </div>

                    <Controller
                        control={control}
                        name="birth"
                        render={({ field }) => {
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
                                                ? next.toISOString().slice(0, 10)
                                                : '',
                                        )
                                    }
                                    errorMessage={errors.birth?.message}
                                    validationState={
                                        errors.birth ? 'invalid' : undefined
                                    }
                                />
                            );
                        }}
                    />

                    <div className={styles.row}>
                        <Controller
                            control={control}
                            name="specialization"
                            render={({ field }) => (
                                <Select
                                    size="l"
                                    label="Специальность"
                                    value={[field.value]}
                                    onUpdate={(values) =>
                                        field.onChange(values[0] ?? 'therapist')
                                    }
                                    options={SPECIALIZATION_VALUES.map(
                                        (value) => ({
                                            value,
                                            content:
                                                specializationLabels[value],
                                        }),
                                    )}
                                    width="max"
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="price"
                            render={({ field }) => (
                                <TextInput
                                    size="l"
                                    label="Цена, ₽"
                                    type="number"
                                    value={field.value}
                                    onUpdate={field.onChange}
                                    errorMessage={errors.price?.message}
                                />
                            )}
                        />
                    </div>

                    <Controller
                        control={control}
                        name="avatar"
                        render={({ field }) => (
                            <TextInput
                                size="l"
                                label="URL фото"
                                placeholder="https://…"
                                value={field.value ?? ''}
                                onUpdate={field.onChange}
                                errorMessage={errors.avatar?.message}
                                validationState={
                                    errors.avatar ? 'invalid' : undefined
                                }
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="qualification"
                        render={({ field }) => (
                            <TextArea
                                size="l"
                                rows={4}
                                placeholder="Стаж первым предложением, затем описание специалиста"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={errors.qualification?.message}
                                validationState={
                                    errors.qualification ? 'invalid' : undefined
                                }
                            />
                        )}
                    />

                    <div className={styles.dialogActions}>
                        <Button
                            view="flat"
                            size="l"
                            onClick={() => setEditing(null)}
                        >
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
        </div>
    );
};
