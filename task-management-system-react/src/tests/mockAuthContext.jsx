import { vi } from 'vitest';

import { AuthContext } from 'react-oauth2-code-pkce';

export const mockLogIn = vi.fn();
export const mockLogOut = vi.fn();

export function createAuthContext({ token = null, tokenData = null, loginInProgress = false } = {}) {
    return {
        token,
        tokenData,
        loginInProgress,
        logIn: mockLogIn,
        logOut: mockLogOut,
    };
}

export function MockAuthProvider({ children, authValue }) {
    return (
        <AuthContext.Provider value={authValue}>
            {children}
        </AuthContext.Provider>
    );
}