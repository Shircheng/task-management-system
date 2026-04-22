import { it, expect, describe, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { MockAuthProvider, createAuthContext } from './mockAuthContext';
import { CreateTaskPage } from '../pages/createTask/CreateTaskPage';
import { HomePage } from '../pages/home/HomePage';
import * as taskApi from '../api/taskApi';
import Swal from 'sweetalert2';
import userEvent from '@testing-library/user-event';

vi.mock('../api/taskApi');
vi.mock('sweetalert2', () => ({
    default: { fire: vi.fn() }
}));
vi.mock('react-loader-spinner', () => ({
    Oval: () => <div>Loading spinner</div>
}));

const authValue = createAuthContext({
    token: 'mock-token'
});

function renderCreateTaskPage() {
    return render(
        <MockAuthProvider authValue={authValue}>
            <MemoryRouter initialEntries={['/create-task']}>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/create-task" element={<CreateTaskPage />} />
                </Routes>
            </MemoryRouter>
        </MockAuthProvider>
    );
}

describe('CreateTaskPage', () => {
    beforeEach(() => vi.clearAllMocks());

    // page rendering
    it('renders the create task form correctly', () => {
        renderCreateTaskPage();

        expect(screen.getByText('Create New Task')).toBeInTheDocument();
        expect(screen.getByLabelText('Task Title')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('e.g., Design System Update')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Add more details about this task...')).toBeInTheDocument();
        expect(screen.getByLabelText('Priority')).toBeInTheDocument();
        expect(screen.getByLabelText('Due Date')).toBeInTheDocument();
        expect(screen.getByLabelText('Description')).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Create Task" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    });

    // form validation
    it('shows validation errors from backend on failed submit', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: true });
        taskApi.createTask.mockRejectedValue({
            response: { data: { errors: { title: 'Title must not be empty' } } }
        });
        renderCreateTaskPage();

        const user = userEvent.setup();
        await user.click(screen.getByTestId("submit-btn"));

        expect(await screen.findByText('Title must not be empty')).toBeInTheDocument();
    });

    it('does not submit when Swal is cancelled', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: false });
        renderCreateTaskPage();

        const user = userEvent.setup();
        await user.click(screen.getByTestId("submit-btn"));

        await waitFor(() => {
            expect(taskApi.createTask).not.toHaveBeenCalled();
        });
    });

    it('clears field error when user fixes input', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: true });
        taskApi.createTask.mockRejectedValue({
            response: { data: { errors: { title: 'Title must not be empty' } } }
        });

        renderCreateTaskPage();

        const user = userEvent.setup();
        await user.click(screen.getByTestId("submit-btn"));
        expect(await screen.findByText('Title must not be empty')).toBeInTheDocument();

        await user.type(screen.getByPlaceholderText("e.g., Design System Update"), 'Valid Title');

        await waitFor(() => {
            expect(screen.queryByText('Title must not be empty')).not.toBeInTheDocument();
        });
    });

    it('does not add task to home page when Cancel is clicked', async () => {
        taskApi.getTasks.mockResolvedValue([]);
        renderCreateTaskPage();

        const user = userEvent.setup();
        await user.type(screen.getByPlaceholderText('e.g., Design System Update'), 'My New Task');
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(await screen.findByTestId('home-page')).toBeInTheDocument();
        expect(taskApi.createTask).not.toHaveBeenCalled();
        expect(screen.queryByText('My New Task')).not.toBeInTheDocument();
    });

    it('adds task to home page after successful create', async () => {
        const newTask = {
            taskId: '99',
            title: 'My New Task',
            description: 'new task desc',
            status: 'PENDING',
            priority: 'LOW',
            dueDate: '2026-12-01',
            createdBy: 'alice',
            createdAt: '2026-01-01T00:00:00Z',
            updatedBy: 'alice',
            updatedAt: '2026-01-02T00:00:00Z',
        };

        Swal.fire.mockResolvedValue({ isConfirmed: true });
        taskApi.createTask.mockResolvedValue(newTask);

        taskApi.getTasks.mockResolvedValue([newTask]);

        renderCreateTaskPage();
        const user = userEvent.setup();
        await user.type(screen.getByPlaceholderText('e.g., Design System Update'), 'My New Task');
        await user.click(screen.getByTestId('submit-btn'));
        expect(await screen.findByTestId('home-page')).toBeInTheDocument();
        expect(await screen.findByText('My New Task')).toBeInTheDocument();
        expect(taskApi.createTask).toHaveBeenCalledWith(
            expect.objectContaining({ title: 'My New Task' }),
            'mock-token'
        );
    });
});