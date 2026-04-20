import { it, expect, describe, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { MockAuthProvider, createAuthContext } from './mockAuthContext';
import { HomePage } from '../pages/home/HomePage';
import * as taskApi from '../api/taskApi';
import userEvent from '@testing-library/user-event';
import { CreateTaskPage } from '../pages/createTask/CreateTaskPage';
import { TaskDetailsPage } from '../pages/taskDetails/TaskDetailsPage';

vi.mock('../api/taskApi');
vi.mock('sweetalert2', () => ({ default: { fire: vi.fn() } }));
vi.mock('react-loader-spinner', () => ({
    Oval: () => <div>Loading spinner</div>
}));

const mockTasks = [
    {
        taskId: '1',
        title: 'Task One',
        status: 'PENDING',
        priority: 'LOW',
        dueDate: '2026-12-01',
        createdBy: 'alice',
        createdAt: '2026-01-01T00:00:00Z',
        updatedBy: 'alice',
        updatedAt: '2026-01-02T00:00:00Z',
    },
    {
        taskId: '2',
        title: 'Task Two',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: '2026-12-05',
        createdBy: 'bob',
        createdAt: '2026-01-01T00:00:00Z',
        updatedBy: 'admin',
        updatedAt: '2026-01-02T00:00:00Z',
    },
    {
        taskId: '3',
        title: 'Task Three',
        status: 'PENDING',
        priority: 'MEDIUM',
        dueDate: '2026-12-10',
        createdBy: 'alice',
        createdAt: '2026-01-01T00:00:00Z',
        updatedBy: 'admin',
        updatedAt: '2026-01-02T00:00:00Z',
    },
];

const authValue = createAuthContext({
    token: 'mock-token'
});

function renderHomePage(auth = authValue) {
    return render(
        <MockAuthProvider authValue={auth}>
            <MemoryRouter initialEntries={['/']}>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/create-task" element={<CreateTaskPage />} />
                    <Route path="/tasks/:taskId" element={<TaskDetailsPage />} />
                </Routes>
            </MemoryRouter>
        </MockAuthProvider>
    );
}

describe('HomePage', () => {
    beforeEach(() => vi.clearAllMocks());

    // page rendering
    it('shows loading spinner while fetching tasks', () => {
        taskApi.getTasks.mockReturnValue(new Promise(() => { })); // never resolves
        renderHomePage();
        expect(screen.getByText("Loading tasks...")).toBeInTheDocument();
    });

    it('displays the tasks in correct column and sequence after fetch successfully', async () => {
        taskApi.getTasks.mockResolvedValue(mockTasks);
        renderHomePage();

        // verify total tasks displayed is three tasks
        const taskCard = await screen.findAllByTestId('task-card')
        expect(taskCard.length).toBe(3);

        const pendingCol = await screen.findByTestId('column-PENDING');
        const inProgressCol = await screen.findByTestId('column-IN_PROGRESS')

        // verify correct column assignment
        expect(within(pendingCol).getByText('Task One')).toBeInTheDocument();
        expect(within(pendingCol).getByText('Task Three')).toBeInTheDocument();
        expect(within(inProgressCol).getByText('Task Two')).toBeInTheDocument();

        // verify display sequence - reversed means Task Three (taskId:3) appears before Task One (taskId:1)
        const pendingCards = within(pendingCol).getAllByTestId('task-card');
        expect(pendingCards.length).toBe(2);
        expect(within(pendingCards[0]).getByText('Task Three')).toBeInTheDocument(); // added last → shows first
        expect(within(pendingCards[1]).getByText('Task One')).toBeInTheDocument();  // added first → shows last
    });

    it('shows error message when fetch fails', async () => {
        taskApi.getTasks.mockRejectedValue(new Error('Network error'));
        renderHomePage();
        expect(await screen.findByText("Failed to load tasks. Please try again later.")).toBeInTheDocument();
    });

    it('displays no task message in each column when no tasks exist', async () => {
        taskApi.getTasks.mockResolvedValue([]);
        renderHomePage();

        expect(await screen.findByText('Dashboard')).toBeInTheDocument();

        const pendingCol = await screen.findByTestId('column-PENDING');
        const inProgressCol = await screen.findByTestId('column-IN_PROGRESS');
        const completedCol = await screen.findByTestId('column-COMPLETED');

        expect(within(pendingCol).getByText('No task')).toBeInTheDocument();
        expect(within(inProgressCol).getByText('No task')).toBeInTheDocument();
        expect(within(completedCol).getByText('No task')).toBeInTheDocument();

        expect(screen.queryAllByTestId('task-card').length).toBe(0);
    });

    it('displays dashboard and create task button after fetch successfully', async () => {
        taskApi.getTasks.mockResolvedValue(mockTasks);
        renderHomePage();

        expect(await screen.findByText("Dashboard")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "+ Create Task" })).toBeInTheDocument();
    });

    it('navigates to create task page when Create Task button is clicked', async () => {
        taskApi.getTasks.mockResolvedValue(mockTasks);
        renderHomePage();

        const user = userEvent.setup();

        await user.click(await screen.findByTestId('create-task-btn'));

        expect(screen.getByTestId('create-task-page')).toBeInTheDocument();
    });

    it('navigates to task details page when a task card is clicked', async () => {
        taskApi.getTasks.mockResolvedValue(mockTasks);
        taskApi.getTaskByTaskId.mockResolvedValue(mockTasks[0]);
        renderHomePage();

        const user = userEvent.setup();

        const taskCard = await screen.findAllByTestId('task-card');
        await user.click(taskCard[0]);

        expect(screen.getByTestId('task-details-page')).toBeInTheDocument();
    });
});