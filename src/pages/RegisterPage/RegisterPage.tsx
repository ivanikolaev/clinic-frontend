import { Controller, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import {
    Alert,
    Button,
    Card,
    PasswordInput,
    Text,
    TextInput,
    useToaster,
} from '@gravity-ui/uikit';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { useRegisterMutation } from '@/api/authApi';
import { baseApi } from '@/api/baseApi';
import { authenticated } from '@/store/authSlice';
import { useAppDispatch } from '@/store/hooks';

import styles from './RegisterPage.module.css';

const registerSchema = z
    .object({
        fullName: z.string().min(2, 'Введите ФИО'),
        email: z.email('Неверный формат email'),
        phone: z
            .string()
            .min(10, 'Введите корректный номер телефона')
            .max(20, 'Слишком длинный номер'),
        password: z
            .string()
            .min(6, 'Пароль должен содержать минимум 6 символов'),
        passwordConfirm: z.string(),
    })
    .refine((data) => data.password === data.passwordConfirm, {
        message: 'Пароли не совпадают',
        path: ['passwordConfirm'],
    });

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [registerRequest, registerState] = useRegisterMutation();
    const { add: addToast } = useToaster();

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            fullName: '',
            email: '',
            phone: '',
            password: '',
            passwordConfirm: '',
        },
    });

    const handleFormSubmit = handleSubmit(async (values) => {
        try {
            const response = await registerRequest({
                fullName: values.fullName,
                email: values.email,
                phone: values.phone,
                password: values.password,
            }).unwrap();
            dispatch(baseApi.util.resetApiState());
            dispatch(authenticated(response));
            addToast({
                name: 'register-success',
                title: 'Аккаунт создан',
                content: 'Добро пожаловать в личный кабинет.',
                theme: 'success',
            });
            navigate('/', { replace: true });
        } catch {
            addToast({
                name: 'register-error',
                title: 'Не удалось зарегистрироваться',
                content: 'Попробуйте ещё раз или используйте другой email.',
                theme: 'danger',
            });
        }
    });

    return (
        <div className={styles.root}>
            <Card view="filled" className={styles.card}>
                <Text variant="display-2" as="h1">
                    Регистрация
                </Text>
                <Text variant="body-2" color="secondary">
                    Создайте аккаунт, чтобы записываться к врачам и хранить
                    историю визитов.
                </Text>

                {registerState.isError && (
                    <Alert
                        theme="danger"
                        message="Не удалось создать аккаунт. Попробуйте снова."
                    />
                )}

                <form
                    className={styles.form}
                    onSubmit={handleFormSubmit}
                    noValidate
                >
                    <Controller
                        control={control}
                        name="fullName"
                        render={({ field }) => (
                            <TextInput
                                size="l"
                                label="ФИО"
                                placeholder="Иванов Иван Иванович"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={errors.fullName?.message}
                                validationState={
                                    errors.fullName ? 'invalid' : undefined
                                }
                                autoComplete="name"
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="email"
                        render={({ field }) => (
                            <TextInput
                                size="l"
                                type="email"
                                label="Email"
                                placeholder="you@example.com"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={errors.email?.message}
                                validationState={
                                    errors.email ? 'invalid' : undefined
                                }
                                autoComplete="email"
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="phone"
                        render={({ field }) => (
                            <TextInput
                                size="l"
                                type="tel"
                                label="Телефон"
                                placeholder="+7 (999) 123-45-67"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={errors.phone?.message}
                                validationState={
                                    errors.phone ? 'invalid' : undefined
                                }
                                autoComplete="tel"
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="password"
                        render={({ field }) => (
                            <PasswordInput
                                size="l"
                                label="Пароль"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={errors.password?.message}
                                validationState={
                                    errors.password ? 'invalid' : undefined
                                }
                                autoComplete="new-password"
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="passwordConfirm"
                        render={({ field }) => (
                            <PasswordInput
                                size="l"
                                label="Повторите пароль"
                                value={field.value}
                                onUpdate={field.onChange}
                                errorMessage={errors.passwordConfirm?.message}
                                validationState={
                                    errors.passwordConfirm
                                        ? 'invalid'
                                        : undefined
                                }
                                autoComplete="new-password"
                            />
                        )}
                    />
                    <Button
                        type="submit"
                        view="action"
                        size="l"
                        width="max"
                        loading={isSubmitting || registerState.isLoading}
                    >
                        Зарегистрироваться
                    </Button>
                </form>

                <Text variant="body-2" color="secondary">
                    Уже есть аккаунт? <Link to="/login">Войти</Link>
                </Text>
            </Card>
        </div>
    );
};
