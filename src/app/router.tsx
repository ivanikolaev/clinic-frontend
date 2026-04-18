import { createBrowserRouter, Outlet } from 'react-router-dom';

import { ErrorPage } from '@/pages/ErrorPage/ErrorPage';
import { HomePage } from '@/pages/HomePage/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage/NotFoundPage';

export const router = createBrowserRouter([
    {
        element: <Outlet />,
        errorElement: <ErrorPage />,
        children: [
            { path: '/', element: <HomePage /> },
            { path: '*', element: <NotFoundPage /> },
        ],
    },
]);
