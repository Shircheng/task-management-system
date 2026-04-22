import { it, expect, describe, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MockAuthProvider, createAuthContext } from './mockAuthContext';
import { AppLayout } from '../layouts/AppLayout';
import userEvent from '@testing-library/user-event';

function renderAppLayout(tokenData) {
    const authValue = createAuthContext({
        token: 'mock-token',
        tokenData
    });

    return render(
        <MockAuthProvider authValue={authValue}>
            <MemoryRouter>
                <AppLayout />
            </MemoryRouter>
        </MockAuthProvider>
    );
}

// login aware rendering
describe('AppLayout', () => {
    beforeEach(() => vi.clearAllMocks());

    it('displays username correctly', () => {
        renderAppLayout({ preferred_username: 'alice', realm_access: { roles: ['USER'] } });
        expect(screen.getByText('alice')).toBeInTheDocument();
    });

    it('displays first letter of username as avatar', () => {
        renderAppLayout({ preferred_username: 'alice', realm_access: { roles: ['USER'] } });
        expect(screen.getByText('A')).toBeInTheDocument();
    });

    it('displays USER role for user with USER role', () => {
        renderAppLayout({ preferred_username: 'alice', realm_access: { roles: ['USER'] } });
        expect(screen.getByText('USER')).toBeInTheDocument();
    });

    it('displays ADMIN role for user with ADMIN role', () => {
        renderAppLayout({ preferred_username: 'adminuser', realm_access: { roles: ['ADMIN'] } });
        expect(screen.getByText('ADMIN')).toBeInTheDocument();
        expect(screen.queryByText('USER')).not.toBeInTheDocument();
    });

    it('displays ADMIN role when user has both USER and ADMIN roles', () => {
        renderAppLayout({ preferred_username: 'superuser', realm_access: { roles: ['USER', 'ADMIN'] } });
        expect(screen.getByText('ADMIN')).toBeInTheDocument();
    });

    it('displays fallback username User when tokenData is null', () => {
        const authValue = createAuthContext({ token: 'mock-token', tokenData: null });
        render(
            <MockAuthProvider authValue={authValue}>
                <MemoryRouter>
                    <AppLayout />
                </MemoryRouter>
            </MockAuthProvider>
        );
        expect(screen.getByText('User')).toBeInTheDocument();
    });

    it('shows logout button after clicking user profile', async () => {
        renderAppLayout({ preferred_username: 'alice', realm_access: { roles: ['USER'] } });

        const user = userEvent.setup();
        expect(screen.queryByText('Logout')).not.toBeInTheDocument();

        await user.click(screen.getByText('alice'));
        expect(screen.getByText('Logout')).toBeInTheDocument();
    });

    it('hides logout button after clicking user profile again', async () => {
        renderAppLayout({ preferred_username: 'alice', realm_access: { roles: ['USER'] } });

        const user = userEvent.setup();
        await user.click(screen.getByText('alice'));
        expect(screen.getByText('Logout')).toBeInTheDocument();

        await user.click(screen.getByText('alice'));
        expect(screen.queryByText('Logout')).not.toBeInTheDocument();
    });
});