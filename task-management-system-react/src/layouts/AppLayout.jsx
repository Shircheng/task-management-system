import './AppLayout.css';
import { NavLink, Outlet } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from 'react-oauth2-code-pkce';
import { ROLES } from '../auth/permission';

export function AppLayout() {
    const { tokenData, logOut } = useContext(AuthContext);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const username = tokenData?.preferred_username ?? 'User';
    const roles = tokenData?.realm_access?.roles ?? [];

    const displayRole = roles.includes(ROLES.ADMIN) ? ROLES.ADMIN : ROLES.USER;

    const handleLogout = () => {
        sessionStorage.removeItem("scrollPosition");
        logOut({
            postLogoutRedirectUri: window.location.origin,
        })
    }

    return (
        <div>
            <div className="header">
                <div className="left-section">
                    <NavLink to="/" className="header-link">
                        Task Manager
                    </NavLink>
                </div>

                <div className="right-section">
                    <div className="user-profile-wrapper">
                        <div
                            className={`user-profile ${isMenuOpen ? 'active' : ''}`}
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            <div className="user-avatar">{username.charAt(0).toUpperCase()}</div>

                            <div className="user-info">
                                <span className="user-name">{username}</span>
                                <span className="user-role">{displayRole}</span>
                            </div>

                            <span className={`dropdown-arrow ${isMenuOpen ? 'up' : 'down'}`}></span>
                        </div>

                        {isMenuOpen && (
                            <div className="profile-dropdown">
                                <button className="logout-btn" onClick={() => handleLogout()}>
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Outlet />
        </div>
    );
}