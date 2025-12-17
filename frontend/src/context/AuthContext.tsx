import React, { createContext, useState, useEffect } from 'react';
import { getCurrentUser } from '../services/authService';
import { connectSocket, disconnectSocket } from '../services/socket';
import type { User } from '../types/api';

interface AuthContextType {
    user: User | null;
    setUser: (user: User | null) => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    setUser: () => { },
    loading: true,
});

export { AuthContext };
export type { AuthContextType };

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    // We can't use useNavigate here directly if AuthProvider wraps Router, 
    // but usually AuthProvider is inside Router or we handle redirects in components.
    // For simplicity, we'll just manage state here.

    useEffect(() => {
        const initAuth = async () => {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);

                // Fetch fresh user data from backend to sync uniqueId etc.
                try {
                    const freshUser = await getCurrentUser();
                    setUser(freshUser);
                    // Initialize socket with token if available
                    const token = localStorage.getItem('token');
                    if (token) {
                        connectSocket(token);
                    }
                } catch (error) {
                    console.error('Failed to sync user data:', error);
                    // If token is invalid, logout might be needed, but for now let's just keep local data
                    // or maybe clear it if 401?
                }
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    useEffect(() => {
        // Disconnect socket on logout
        if (!user) {
            disconnectSocket();
        }
    }, [user]);

    return (
        <AuthContext.Provider value={{ user, setUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

