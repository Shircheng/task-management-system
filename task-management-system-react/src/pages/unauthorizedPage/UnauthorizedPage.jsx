import { useContext } from "react";
import { AuthContext } from "react-oauth2-code-pkce";
import './UnauthorizedPage.css';
import { useNavigate } from "react-router-dom";

export function UnauthorizedPage() {
    const navigate = useNavigate();
    const { logOut, tokenData } = useContext(AuthContext);

    const handleLogin = () => {
        navigate('/');
    };

    return (
        <>
            <title>401 Unauthorized</title>
            <div className="unauthorized-container">
                <h1 className="unauthorized-title">401 Unauthorized</h1>
                <p className="unauthorized-message">You do not have permission to access this website.</p>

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