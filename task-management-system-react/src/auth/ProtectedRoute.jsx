import { Navigate, Outlet } from "react-router-dom";
import { useContext } from 'react';
import { AuthContext } from 'react-oauth2-code-pkce';

export function ProtectedRoute({ requiredRoles = [] }) {
    const { token, tokenData, loginInProgress, logIn } = useContext(AuthContext);

    if (loginInProgress) {
        return <div>Loading...</div>
    }

    if (!token || !tokenData) {
        logIn();
        return <div>Redirecting to login...</div>;
    }

    const roles = tokenData?.realm_access?.roles ?? [];

    const hasAccess = requiredRoles.length === 0 || 
        requiredRoles.some(role => roles.includes(role));

    if (!hasAccess) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}