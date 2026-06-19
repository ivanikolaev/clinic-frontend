import { createBrowserRouter } from 'react-router-dom';

import { RoleRoute } from '@/components/RoleRoute/RoleRoute';
import { AdminAppointmentsPage } from '@/pages/AdminAppointmentsPage/AdminAppointmentsPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage/AdminDashboardPage';
import { AdminDoctorAddPage } from '@/pages/AdminDoctorAddPage/AdminDoctorAddPage';
import { AdminDoctorsPage } from '@/pages/AdminDoctorsPage/AdminDoctorsPage';
import { AdminSchedulesPage } from '@/pages/AdminSchedulesPage/AdminSchedulesPage';
import { AppointmentNewPage } from '@/pages/AppointmentNewPage/AppointmentNewPage';
import { DoctorCabinetPage } from '@/pages/DoctorCabinetPage/DoctorCabinetPage';
import { DoctorSchedulePage } from '@/pages/DoctorSchedulePage/DoctorSchedulePage';
import { DoctorsPage } from '@/pages/DoctorsPage/DoctorsPage';
import { ErrorPage } from '@/pages/ErrorPage/ErrorPage';
import { ForbiddenPage } from '@/pages/ForbiddenPage/ForbiddenPage';
import { HomePage } from '@/pages/HomePage/HomePage';
import { LoginPage } from '@/pages/LoginPage/LoginPage';
import { MedicalRecordsPage } from '@/pages/MedicalRecordsPage/MedicalRecordsPage';
import { NotFoundPage } from '@/pages/NotFoundPage/NotFoundPage';
import { PatientCardPage } from '@/pages/PatientCardPage/PatientCardPage';
import { ProfilePage } from '@/pages/ProfilePage/ProfilePage';
import { RegisterPage } from '@/pages/RegisterPage/RegisterPage';

import { Layout } from './Layout/Layout';

export const router = createBrowserRouter([
    {
        element: <Layout />,
        errorElement: <ErrorPage />,
        children: [
            { path: '/', element: <HomePage /> },
            { path: '/doctors', element: <DoctorsPage /> },
            { path: '/login', element: <LoginPage /> },
            { path: '/register', element: <RegisterPage /> },
            { path: '/403', element: <ForbiddenPage /> },

            {
                path: '/profile',
                element: <RoleRoute roles={['patient', 'doctor', 'admin']} page={<ProfilePage />} />,
            },
            {
                path: '/profile/records',
                element: <RoleRoute roles={['patient']} page={<MedicalRecordsPage />} />,
            },
            {
                path: '/appointments/new',
                element: <RoleRoute roles={['patient']} page={<AppointmentNewPage />} />,
            },

            {
                path: '/doctor-cabinet',
                element: <RoleRoute roles={['doctor']} page={<DoctorCabinetPage />} />,
            },
            {
                path: '/doctor-cabinet/appointments/:appointmentId',
                element: <RoleRoute roles={['doctor']} page={<PatientCardPage />} />,
            },
            {
                path: '/doctor/schedule',
                element: <RoleRoute roles={['doctor']} page={<DoctorSchedulePage />} />,
            },

            {
                path: '/admin',
                element: <RoleRoute roles={['admin']} page={<AdminDashboardPage />} />,
            },
            {
                path: '/admin/schedules',
                element: <RoleRoute roles={['admin']} page={<AdminSchedulesPage />} />,
            },
            {
                path: '/admin/appointments',
                element: <RoleRoute roles={['admin']} page={<AdminAppointmentsPage />} />,
            },
            {
                path: '/admin/doctors',
                element: <RoleRoute roles={['admin']} page={<AdminDoctorsPage />} />,
            },
            {
                path: '/admin/doctors/new',
                element: <RoleRoute roles={['admin']} page={<AdminDoctorAddPage />} />,
            },

            { path: '*', element: <NotFoundPage /> },
        ],
    },
]);
