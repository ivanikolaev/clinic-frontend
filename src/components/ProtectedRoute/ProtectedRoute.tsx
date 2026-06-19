import type { PropsWithChildren } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { selectIsAuthenticated } from '@/store/authSlice';
import { useAppSelector } from '@/store/hooks';

export const ProtectedRoute = ({ children }: PropsWithChildren) => {
    const location = useLocation();
    const isAuthenticated = useAppSelector(selectIsAuthenticated);

    if (!isAuthenticated) {
        return (
            <Navigate to="/login" replace state={{ from: location.pathname }} />
        );
    }

    return <>{children}</>;
};
