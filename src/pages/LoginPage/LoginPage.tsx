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

import { useLoginMutation } from '@/api/authApi';
import { baseApi } from '@/api/baseApi';
import { authenticated } from '@/store/authSlice';
import { useAppDispatch } from '@/store/hooks';

import styles from './LoginPage.module.css';

const loginSchema = z.object({
    email: z.email('Неверный формат email'),
    password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [login, loginState] = useLoginMutation();
    const { add: addToast } = useToaster();

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '' },
    });

    const handleFormSubmit = handleSubmit(async (values) => {
        try {
            const response = await login(values).unwrap();
            // Сначала очищаем весь кеш RTK Query, потом ставим нового
            // пользователя — иначе хвосты данных предыдущего видны.
            dispatch(baseApi.util.resetApiState());
            dispatch(authenticated(response));
            navigate('/', { replace: true });
        } catch {
            addToast({
                name: 'login-error',
                title: 'Не удалось войти',
                content: 'Проверьте правильность email и пароля.',
                theme: 'danger',
            });
        }
    });

    return (
        <div className={styles.root}>
            <Card view="filled" className={styles.card}>
                <Text variant="display-2" as="h1">
                    Вход в аккаунт
                </Text>
                <Text variant="body-2" color="secondary">
                    Войдите, чтобы записываться к врачам и просматривать историю
                    приёмов.
                </Text>

                {loginState.isError && (
                    <Alert
                        theme="danger"
                        message="Не удалось войти. Проверьте данные и попробуйте снова."
                    />
                )}

                <form
                    className={styles.form}
                    onSubmit={handleFormSubmit}
                    noValidate
                >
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
                                autoComplete="current-password"
                            />
                        )}
                    />
                    <Button
                        type="submit"
                        view="action"
                        size="l"
                        width="max"
                        loading={isSubmitting || loginState.isLoading}
                    >
                        Войти
                    </Button>
                </form>

                <Text variant="body-2" color="secondary">
                    Нет аккаунта? <Link to="/register">Зарегистрируйтесь</Link>
                </Text>
            </Card>
        </div>
    );
};
