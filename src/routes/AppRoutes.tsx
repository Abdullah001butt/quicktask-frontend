import DashboardPage from '@/pages/DashboardPage';
import EditTaskPage from '@/pages/EditTaskPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import TaskDetailsPage from '@/pages/TaskDetailsPage';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const AppRoutes = () => (
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/tasks/:id" element={<TaskDetailsPage />} />
            <Route path="/tasks/:id/edit" element={<EditTaskPage />} />
        </Routes>
    </BrowserRouter>
)

export default AppRoutes