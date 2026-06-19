import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { DatePicker } from '@gravity-ui/date-components';
import { type DateTime,dateTime } from '@gravity-ui/date-utils';
import { ArrowLeft } from '@gravity-ui/icons';
import {
    Button,
    Icon,
    Select,
    Text,
    TextArea,
    TextInput,
    useToaster,
} from '@gravity-ui/uikit';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { useCreateDoctorMutation } from '@/api/adminApi';
import { specializationLabels } from '@/mocks/data/specialties';
import type { DoctorSpecialization } from '@/types/doctor';

import styles from './AdminDoctorAddPage.module.css';

const SPECIALIZATION_VALUES: DoctorSpecialization[] = Object.keys(
    specializationLabels,
) as DoctorSpecialization[];

const newDoctorSchema = z.object({
    fullName: z.string().min(3, 'ФИО обязательно'),
    email: z.string().email('Некорректный email'),
    phone: z.string().min(5, 'Укажите телефон'),
    birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Укажите дату рождения'),
    password: z.string().min(6, 'Минимум 6 символов'),
    specialization: z.enum(
        SPECIALIZATION_VALUES as [
            DoctorSpecialization,
            ...DoctorSpecialization[],
        ],
    ),
    qualification: z
        .string()
        .min(10, 'Опишите квалификацию (стаж + описание)'),
    price: z.string().regex(/^\d+$/, 'Введите целую сумму в рублях'),
    avatar: z
        .string()
        .url('Укажите URL фото')
        .or(z.literal(''))
        .optional(),
});

type FormValues = z.infer<typeof newDoctorSchema>;

export const AdminDoctorAddPage = () => {
    const navigate = useNavigate();
    const { add: addToast } = useToaster();
    const [createDoctor, createState] = useCreateDoctorMutation();

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(newDoctorSchema),
        defaultValues: {
            fullName: '',
            email: '',
            phone: '',
            birth: '',
            password: '',
            specialization: 'therapist',
            qualification: '',
            price: '2500',
            avatar: '',
        },
    });

    const onSubmit = handleSubmit(async (values) => {
        try {
            await createDoctor({
                fullName: values.fullName,
                email: values.email,
                phone: values.phone,
                birth: values.birth,
                password: values.password,
                specialization: values.specialization,
                qualification: values.qualification,
                price: Number(values.price),
                avatar: values.avatar || undefined,
            }).unwrap();
            addToast({
                name: 'doctor-created',
                title: 'Врач добавлен',
                content: 'Передайте врачу первичный пароль, он сможет его сменить.',
                theme: 'success',
            });
            navigate('/admin/doctors');
        } catch (err) {
            const message =
                err && typeof err === 'object' && 'data' in err
                    ? ((err as { data?: { message?: string } }).data
                          ?.message ?? 'Не удалось создать врача')
                    : 'Не удалось создать врача';
            addToast({
                name: 'doctor-create-error',
                title: 'Ошибка',
                content: message,
                theme: 'danger',
            });
        }
    });

    return (
        <div className={styles.root}>
            <Button
                view="flat"
                size="m"
                onClick={() => navigate('/admin/doctors')}
            >
                <Icon data={ArrowLeft} />
                Назад к списку
            </Button>

            <header>
                <Text variant="display-2" as="h1">
                    Новый врач
                </Text>
                <Text variant="body-2" color="secondary">
                    Заполните данные и задайте первичный пароль — врач сможет
                    сменить его в своём кабинете.
                </Text>
            </header>

            <form className={styles.form} onSubmit={onSubmit} noValidate>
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

                <Controller
                    control={control}
                    name="password"
                    render={({ field }) => (
                        <TextInput
                            size="l"
                            label="Первичный пароль"
                            type="password"
                            value={field.value}
                            onUpdate={field.onChange}
                            errorMessage={errors.password?.message}
                            validationState={
                                errors.password ? 'invalid' : undefined
                            }
                        />
                    )}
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
                                options={SPECIALIZATION_VALUES.map((value) => ({
                                    value,
                                    content: specializationLabels[value],
                                }))}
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
                                label="Цена консультации, ₽"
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

                <div className={styles.actions}>
                    <Button
                        view="flat"
                        size="l"
                        onClick={() => navigate('/admin/doctors')}
                    >
                        Отмена
                    </Button>
                    <Button
                        type="submit"
                        view="action"
                        size="l"
                        loading={createState.isLoading}
                    >
                        Создать врача
                    </Button>
                </div>
            </form>
        </div>
    );
};
