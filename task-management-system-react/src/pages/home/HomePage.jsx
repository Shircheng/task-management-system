import './HomePage.css';
import { TasksColumn } from './TasksColumn';
import { TASKS_COLUMNS } from '../../constants/tasksColumns';
import { useNavigate } from 'react-router-dom';
import { useEffect, useContext, useState } from 'react';
import { AuthContext } from "react-oauth2-code-pkce"
import { getTasks } from '../../api/taskApi';
import { Oval } from 'react-loader-spinner';
import Swal from 'sweetalert2';

export function HomePage() {
    const { token } = useContext(AuthContext);

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const data = await getTasks(token);
                setTasks(data);
            } catch (error) {
                setError(true);
                Swal.fire({
                    icon: "error",
                    title: "Oops...",
                    text: "Something went wrong!",
                    showConfirmButton: true
                });
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchTasks();
        }
    }, [token]);

    useEffect(() => {
        if (tasks.length === 0) return;
        const scrollY = sessionStorage.getItem("scrollPosition");
        if (scrollY) {
            window.scrollTo(0, Number(scrollY));
            sessionStorage.removeItem("scrollPosition");
        }
    }, [tasks]);

     const renderContent = () => {
        if (loading) return (
            <div className="loading-container">
                <Oval
                    height={60}
                    width={60}
                    color="#8bb2ec"
                    ariaLabel="oval-loading"
                    secondaryColor="#9da9d1"
                    strokeWidth={3}
                    strokeWidthSecondary={3}
                />
                <p>Loading tasks...</p>
            </div>
        );

        if (error) return (
            <div className="loading-container">
                <p>Failed to load tasks. Please try again later.</p>
            </div>
        );

        return (
            <div className="home-page-body" data-testid="home-page-body">
                <div className="dashboard-row">
                    <h1 className="dashboard">Dashboard</h1>
                    <button className='create-task-btn' data-testid='create-task-btn' 
                        onClick={() => navigate('/create-task')}>
                        + Create Task
                    </button>
                </div>

                <div className="all-tasks-label">All Tasks</div>

                <div className="tasks-columns">
                    {TASKS_COLUMNS.map((col) => (
                        <TasksColumn
                            key={col.label}
                            config={col}
                            tasks={tasks}
                        />
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="home-page" data-testid='home-page'>
            {renderContent()}
        </div>
    );
}

