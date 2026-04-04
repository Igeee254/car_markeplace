import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * ProtectedRoute - Blocks access to pages that require login.
 * Redirects unauthenticated users to /login with a returnUrl
 * so they are brought back after logging in.
 */
const ProtectedRoute = ({ children }) => {
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.email) {
        // Redirect to login, preserving the page they tried to visit
        return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }

    return children;
};

export default ProtectedRoute;
