
import React from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const MainLayout: React.FC = () => {
    return (
        <Layout className="min-h-screen bg-bg-primary">
            <Navbar />
            <Outlet />
        </Layout>
    );
};

export default MainLayout;

