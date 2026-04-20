import { it, expect, describe, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../auth/ProtectedRoute';
import { MockAuthProvider, createAuthContext, mockLogIn } from './mockAuthContext';
import { HomePage } from '../pages/home/HomePage';
import { ForbiddenPage } from '../pages/forbidden/ForbiddenPage';

vi.mock('sweetalert2', () => ({ default: { fire: vi.fn() } }));
vi.mock('react-loader-spinner', () => ({  
    Oval: () => <div>Loading spinner</div>
}));
vi.mock('../api/taskApi', () => ({ 
    getTasks: vi.fn().mockResolvedValue([]),
}));

const userTokenData = {
    preferred_username: 'testuser',
    realm_access: { roles: ['USER'] },
};

const adminTokenData = {
    preferred_username: 'adminuser',
    realm_access: { roles: ['ADMIN'] },
};

const noRoleTokenData = {
    preferred_username: 'noroleuser',
    realm_access: { roles: [] },
};

function renderProtectedRoute(authValue) {
    return render(
        <MockAuthProvider authValue={authValue}>
            <MemoryRouter initialEntries={['/']}>
                <Routes>
                    <Route path="/forbidden" element={<ForbiddenPage/>} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<HomePage/>} />
                    </Route>
                </Routes>
            </MemoryRouter>
        </MockAuthProvider>
    );
}

// protected route behaviour
describe('ProtectedRoute', () => {
    beforeEach(() => vi.clearAllMocks());

    it('shows loading when login is in progress', () => {
        renderProtectedRoute(createAuthContext({ loginInProgress: true }));
        expect(screen.getByText("Loading...")).toBeInTheDocument();
    });

    it('calls logIn and shows redirecting when not authenticated', () => {
        renderProtectedRoute(createAuthContext());
        expect(mockLogIn).toHaveBeenCalledOnce();
        expect(screen.getByText("Redirecting to login...")).toBeInTheDocument();
    });

    it('redirects to /forbidden when user has no valid role', () => {
        renderProtectedRoute(createAuthContext({ token: 'tok', tokenData: noRoleTokenData }));
        expect(screen.getByTestId('forbidden-container')).toBeInTheDocument();
    });

    it('renders protected content (home page) for USER role', () => {
        renderProtectedRoute(createAuthContext({ token: 'tok', tokenData: userTokenData }));
        expect(screen.getByTestId('home-page')).toBeInTheDocument();
    });

    it('renders protected content (home page) for ADMIN role', () => {
        renderProtectedRoute(createAuthContext({ token: 'tok', tokenData: adminTokenData }));
        expect(screen.getByTestId('home-page')).toBeInTheDocument();
    });
});