import api from './api';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const login = async (userData: any) => {
    const response = await api.post('/auth/login', userData);
    if (response.data) {
        localStorage.setItem('user', JSON.stringify(response.data));
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
        }
    }
    return response.data;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const register = async (userData: any) => {
    const response = await api.post('/auth/register', userData);
    if (response.data) {
        localStorage.setItem('user', JSON.stringify(response.data));
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
        }
    }
    return response.data;
};

export const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updateProfile = async (userData: any) => {
    const response = await api.put('/auth/profile', userData);
    if (response.data) {
        // Update local storage with new user data but keep the token if it wasn't returned (though it should be)
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedUser = { ...currentUser, ...response.data };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
        }
        return updatedUser;
    }
    return response.data;
};
export const getCurrentUser = async () => {
    const response = await api.get('/auth/me');
    if (response.data) {
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        // Merge with existing data to keep token if not returned by getMe (though getMe usually returns user object)
        // Note: getMe usually returns the user document. We should ensure we don't lose the token if it's stored in the user object in localStorage.
        // However, the token is stored separately in localStorage 'token' key as well.
        // Let's update the user object in localStorage.
        const updatedUser = { ...currentUser, ...response.data };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return updatedUser;
    }
    return response.data;
};
