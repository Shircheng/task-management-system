import { Navigate, Outlet } from "react-router-dom";
import { useContext } from 'react';
import { AuthContext } from 'react-oauth2-code-pkce';
import { canAccessApp } from './permission';

export function ProtectedRoute() {
    const { token, tokenData, loginInProgress, logIn } = useContext(AuthContext);

    if (loginInProgress) {
        return <div className="loading-message">Loading...</div>;
    }

    if (!token || !tokenData) {
        logIn();
        return <div className="loading-message">Redirecting to login...</div>;
    }

    const roles = tokenData?.realm_access?.roles ?? [];

    if (!canAccessApp(roles)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}