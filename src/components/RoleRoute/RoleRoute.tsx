import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import {
    selectCurrentRole,
    selectIsAuthenticated,
} from '@/store/authSlice';
import { useAppSelector } from '@/store/hooks';
import type { UserRole } from '@/types/user';

type RoleRouteProps = {
    roles: UserRole[];
    page: ReactNode;
};

export const RoleRoute = ({ roles, page }: RoleRouteProps) => {
    const location = useLocation();
    const isAuthenticated = useAppSelector(selectIsAuthenticated);
    const role = useAppSelector(selectCurrentRole);

    if (!isAuthenticated) {
        return (
            <Navigate to="/login" replace state={{ from: location.pathname }} />
        );
    }

    if (role === 'guest' || !roles.includes(role)) {
        return <Navigate to="/403" replace />;
    }

    return <>{page}</>;
};
