import { useState } from 'react';
import { matchPath, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    ArrowRightFromSquare,
    ArrowRightToSquare,
    Calendar,
    ChartColumn,
    CirclePlus,
    FileText,
    HeartPulse,
    House,
    Pencil,
    Person,
    PersonGear,
    Persons,
    Stethoscope,
} from '@gravity-ui/icons';
import {
    AsideHeader,
    type AsideHeaderItem,
    type MenuItem,
} from '@gravity-ui/navigation';
import { Button, Icon } from '@gravity-ui/uikit';

import { useLogoutMutation } from '@/api/authApi';
import { baseApi } from '@/api/baseApi';
import {
    loggedOut,
    selectCurrentRole,
    selectIsAuthenticated,
} from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { UserRole } from '@/types/user';

import styles from './Layout.module.css';

type RoleOrGuest = UserRole | 'guest';

const ROUTES = {
    home: '/',
    doctors: '/doctors',
    profile: '/profile',
    profileRecords: '/profile/records',
    newAppointment: '/appointments/new',
    doctorCabinet: '/doctor-cabinet',
    doctorSchedule: '/doctor/schedule',
    adminDashboard: '/admin',
    adminSchedules: '/admin/schedules',
    adminAppointments: '/admin/appointments',
    adminDoctors: '/admin/doctors',
    login: '/login',
} as const;

const PUBLIC_ITEMS: MenuItem[] = [
    { id: 'home', title: 'Главная', icon: House, href: ROUTES.home },
    {
        id: 'doctors',
        title: 'Список врачей',
        icon: Persons,
        href: ROUTES.doctors,
    },
];

const ITEMS_BY_ROLE: Record<UserRole, MenuItem[]> = {
    patient: [
        {
            id: 'profile',
            title: 'Личный кабинет',
            icon: Person,
            href: ROUTES.profile,
        },
        {
            id: 'medical-records',
            title: 'Мои медкарты',
            icon: FileText,
            href: ROUTES.profileRecords,
        },
        {
            id: 'new-appointment',
            title: 'Записаться на приём',
            icon: CirclePlus,
            type: 'action',
            afterMoreButton: true,
            href: ROUTES.newAppointment,
        },
    ],
    doctor: [
        {
            id: 'doctor-cabinet',
            title: 'Кабинет врача',
            icon: Stethoscope,
            href: ROUTES.doctorCabinet,
        },
        {
            id: 'doctor-schedule',
            title: 'Моё расписание',
            icon: Calendar,
            href: ROUTES.doctorSchedule,
        },
        {
            id: 'doctor-profile',
            title: 'Личный кабинет',
            icon: Person,
            href: ROUTES.profile,
        },
    ],
    admin: [
        {
            id: 'admin-dashboard',
            title: 'Панель администратора',
            icon: ChartColumn,
            href: ROUTES.adminDashboard,
        },
        {
            id: 'admin-schedules',
            title: 'Расписания',
            icon: Calendar,
            href: ROUTES.adminSchedules,
        },
        {
            id: 'admin-appointments',
            title: 'Записи',
            icon: Pencil,
            href: ROUTES.adminAppointments,
        },
        {
            id: 'admin-doctors',
            title: 'Врачи',
            icon: PersonGear,
            href: ROUTES.adminDoctors,
        },
        {
            id: 'admin-profile',
            title: 'Личный кабинет',
            icon: Person,
            href: ROUTES.profile,
        },
    ],
};

const getMenuItems = (role: RoleOrGuest): MenuItem[] => {
    if (role === 'guest') {
        return PUBLIC_ITEMS;
    }
    return [...PUBLIC_ITEMS, ...ITEMS_BY_ROLE[role]];
};

export const Layout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const isAuthenticated = useAppSelector(selectIsAuthenticated);
    const role = useAppSelector(selectCurrentRole);
    const [logoutRequest] = useLogoutMutation();
    const [compact, setCompact] = useState(false);

    const isActive = (path: string): boolean =>
        matchPath({ path, end: true }, location.pathname) !== null;

    const handleNavigate = (path: string) => () => {
        navigate(path);
    };

    const handleLogout = async () => {
        try {
            await logoutRequest().unwrap();
        } finally {
            dispatch(loggedOut());
            dispatch(baseApi.util.resetApiState());
            navigate(ROUTES.home);
        }
    };

    const menuItems: AsideHeaderItem[] = getMenuItems(role).map((item) => ({
        id: item.id,
        title: item.title,
        icon: item.icon,
        type: item.type ?? 'regular',
        current: isActive(item.href ?? ''),
        itemWrapper: item.itemWrapper ?? undefined,
        onItemClick: handleNavigate(item.href ?? ''),
    }));

    return (
        <AsideHeader
            compact={compact}
            onChangeCompact={(value) => setCompact(value)}
            headerDecoration
            logo={{
                text: 'Поликлиника №1',
                icon: HeartPulse,
                href: ROUTES.home,
                onClick: (event) => {
                    event.preventDefault();
                    navigate(ROUTES.home);
                },
            }}
            menuItems={menuItems}
            renderContent={() => (
                <main className={styles.content}>
                    <Outlet />
                </main>
            )}
            renderFooter={({ compact }) => (
                <div className={styles.footer}>
                    {isAuthenticated ? (
                        <Button
                            view="flat"
                            size="l"
                            width="max"
                            onClick={handleLogout}
                        >
                            <Icon data={ArrowRightFromSquare} />
                            {!compact && <span>Выйти</span>}
                        </Button>
                    ) : (
                        <Button
                            view="flat"
                            size="l"
                            width="max"
                            onClick={handleNavigate(ROUTES.login)}
                        >
                            <Icon data={ArrowRightToSquare} />
                            {!compact && <span>Войти</span>}
                        </Button>
                    )}
                </div>
            )}
        />
    );
};
