import './Header.css';
import { NavLink } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from 'react-oauth2-code-pkce';

export function Header() {
    const { tokenData, logOut } = useContext(AuthContext);
    const [isMenuOpen, setIsMenuOpen] = useState(false); 

    const username = tokenData?.preferred_username ?? 'User';
    const role = tokenData?.realm_access?.roles[3] ?? 'USER';

    const handleLogout = () => {
        logOut({
            postLogoutRedirectUri: window.location.origin,
        })
    }

    return (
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
                            <span className="user-role">{role}</span>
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
    );
}