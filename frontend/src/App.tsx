import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/Home/LandingPage';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import Dashboard from './pages/Dashboard/Dashboard';
import GroupHub from './pages/Groups/GroupHub';
import Advice from './pages/Advice/Advice';
import Profile from './pages/Profile/Profile';
import { ConfigProvider } from 'antd';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import HabitManager from './pages/Habits/HabitManager';
import GroupDetails from './pages/Groups/GroupDetails';
import NotificationManager from './components/Common/NotificationManager';
import MainLayout from './components/Common/MainLayout';

const App: React.FC = () => {
    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#54ACBF',
                    fontFamily: 'Inter, sans-serif',
                },
            }}
        >
            <AuthProvider>
                <NotificationProvider>
                    <NotificationManager />
                    <Router>
                        <Routes>
                            <Route path="/" element={<LandingPage />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/signup" element={<Signup />} />

                            {/* Authenticated Routes with MainLayout */}
                            <Route element={<MainLayout />}>
                                <Route path="/dashboard" element={<Dashboard />} />
                                <Route path="/habits" element={<HabitManager />} />
                                <Route path="/groups" element={<GroupHub />} />
                                <Route path="/groups/:id" element={<GroupDetails />} />
                                <Route path="/advice" element={<Advice />} />
                                <Route path="/profile" element={<Profile />} />
                            </Route>
                        </Routes>
                    </Router>
                </NotificationProvider>
            </AuthProvider>
        </ConfigProvider>
    );
};

export default App;
