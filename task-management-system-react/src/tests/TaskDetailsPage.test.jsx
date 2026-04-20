import { it, expect, describe, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MockAuthProvider, createAuthContext } from './mockAuthContext';
import { TaskDetailsPage } from '../pages/taskDetails/TaskDetailsPage';
import * as taskApi from '../api/taskApi';
import Swal from 'sweetalert2';
import userEvent from '@testing-library/user-event';
import { HomePage } from '../pages/home/HomePage';

vi.mock('../api/taskApi');
vi.mock('sweetalert2', () => ({ default: { fire: vi.fn() } }));
vi.mock('react-loader-spinner', () => ({
    Oval: () => <div>Loading spinner</div>
}));

const mockTask = {
    taskId: 'task-123',
    title: 'Fix Bug',
    status: 'PENDING',
    priority: 'HIGH',
    dueDate: '2026-12-01',
    description: 'Fix the login bug',
    createdBy: 'alice',
    createdAt: '2026-01-01T00:00:00Z',
    updatedBy: 'alice',
    updatedAt: '2026-01-02T00:00:00Z',
};

const updatedTask = {
    ...mockTask,
    title: 'Fix Bug Updated',
    description: 'Updated description',
};

function renderTaskDetails(tokenData) {
    const authValue = createAuthContext({ token: 'tok', tokenData });
    return render(
        <MockAuthProvider authValue={authValue}>
            <MemoryRouter initialEntries={['/tasks/task-123']}>
                <Routes>
                    <Route path="/tasks/:taskId" element={<TaskDetailsPage />} />
                    <Route path="/" element={<HomePage />} />
                </Routes>
            </MemoryRouter>
        </MockAuthProvider>
    );
}

const ownerUser = { preferred_username: 'alice', realm_access: { roles: ['USER'] } };
const adminUser = { preferred_username: 'otheradmin', realm_access: { roles: ['ADMIN'] } };
const nonOwnerUser = { preferred_username: 'bob', realm_access: { roles: ['USER'] } };

describe('TaskDetailsPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        taskApi.getTaskByTaskId.mockResolvedValue(mockTask);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    // page rendering
    it('shows loading initially', () => {
        taskApi.getTaskByTaskId.mockReturnValue(new Promise(() => { }));
        renderTaskDetails(ownerUser);
        expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('renders task details after fetch', async () => {
        renderTaskDetails(ownerUser);
        expect(await screen.findByText('Fix Bug')).toBeInTheDocument();
        expect(screen.getByText('Fix the login bug')).toBeInTheDocument();
    });

    it('shows task not found when task does not exist', async () => {
        taskApi.getTaskByTaskId.mockRejectedValue(new Error('Task not found'));
        renderTaskDetails(ownerUser);

        expect(await screen.findByText('Task not found')).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Edit Task" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
        await waitFor(() => expect(taskApi.getTaskByTaskId).toHaveBeenCalled());
    });

    // hide or show actions based on role / ownership
    it('shows Edit and Delete buttons for task owner', async () => {
        renderTaskDetails(ownerUser);
        expect(await screen.findByRole("button", { name: "Edit Task" })).toBeInTheDocument();
        expect(await screen.findByRole("button", { name: "Delete" })).toBeInTheDocument();
    });

    it('shows Edit and Delete buttons for ADMIN', async () => {
        renderTaskDetails(adminUser);
        expect(await screen.findByRole("button", { name: "Edit Task" })).toBeInTheDocument();
        expect(await screen.findByRole("button", { name: "Delete" })).toBeInTheDocument();
    });

    it('hides Edit and Delete buttons for non-owner USER', async () => {
        renderTaskDetails(nonOwnerUser);
        expect(await screen.findByText('Fix Bug')).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Edit Task" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    });

    // cancel edit - restore original data
    it('restores original data when cancel is clicked during edit', async () => {
        renderTaskDetails(ownerUser);
        const user = userEvent.setup();

        await user.click(await screen.findByRole("button", { name: "Edit Task" }));

        const titleInput = screen.getByDisplayValue('Fix Bug');
        await user.clear(titleInput);
        await user.type(titleInput, 'Modified Title');
        expect(screen.getByDisplayValue('Modified Title')).toBeInTheDocument();

        await user.click(await screen.findByRole("button", { name: "Cancel" }));
        await waitFor(() => {
            expect(screen.getByText('Fix Bug')).toBeInTheDocument();
        });
    });

    // delete
    it('does not delete when Swal is cancelled', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: false });
        renderTaskDetails(ownerUser);
        const user = userEvent.setup();

        await user.click(await screen.findByText('Delete'));

        await waitFor(() => {
            expect(taskApi.deleteTask).not.toHaveBeenCalled();
        });
    });

    it('deletes task and navigates to home on successful delete', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: true });
        taskApi.deleteTask.mockResolvedValue({});
        taskApi.getTasks.mockResolvedValue([]);
        renderTaskDetails(ownerUser);
        const user = userEvent.setup();

        await user.click(await screen.findByRole("button", { name: "Delete" }));

        expect(await screen.findByTestId('home-page')).toBeInTheDocument();
        expect(taskApi.deleteTask).toHaveBeenCalledWith('task-123', 'tok');
    });

    // update
    it('does not update when Swal is cancelled', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: false });
        renderTaskDetails(ownerUser);
        const user = userEvent.setup();

        await user.click(await screen.findByRole("button", { name: "Edit Task" }));
        await user.click(await screen.findByRole("button", { name: "Save Changes" }));

        await waitFor(() => {
            expect(taskApi.updateTask).not.toHaveBeenCalled();
        });
    });

    it('updates task and shows updated data on successful update', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: true });
        taskApi.updateTask.mockResolvedValue({});
        taskApi.getTaskByTaskId
            .mockResolvedValueOnce(mockTask)    // initial fetch
            .mockResolvedValueOnce(updatedTask); // fetch after update

        renderTaskDetails(ownerUser);
        const user = userEvent.setup();

        await user.click(await screen.findByRole("button", { name: "Edit Task" }));

        const titleInput = screen.getByDisplayValue('Fix Bug');
        await user.clear(titleInput);
        await user.type(titleInput, 'Fix Bug Updated');

        await user.click(await screen.findByRole("button", { name: "Save Changes" }));

        expect(await screen.findByText('Fix Bug Updated')).toBeInTheDocument();
        expect(taskApi.updateTask).toHaveBeenCalledWith('task-123', expect.objectContaining({
            title: 'Fix Bug Updated'
        }), 'tok');
    });
});