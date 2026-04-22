import { useContext } from "react";
import { AuthContext } from "react-oauth2-code-pkce";
import './ForbiddenPage.css';
import { useNavigate } from "react-router-dom";

export function ForbiddenPage() {
    const navigate = useNavigate();
    const { logOut, tokenData } = useContext(AuthContext);

    const handleLogin = () => {
        navigate('/');
    };

    return (
        <>
            <title>403 Forbidden</title>
            <div className="forbidden-container" data-testid="forbidden-container">
                <h1 className="forbidden-title">403 Forbidden</h1>
                <p className="forbidden-message">You do not have permission to access this website.</p>

                {!tokenData ? (
                    <button onClick={handleLogin}>
                        Login
                    </button>
                ) : (
                    <button onClick={logOut}>
                        Logout
                    </button>
                )}
            </div>
        </>
    );
}