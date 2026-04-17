import './HomePage.css';
import { TasksColumn } from './TasksColumn';
import { Header } from '../../components/Header';
import { TASKS_COLUMNS } from '../../constants/tasksColumns';
import { useNavigate } from 'react-router-dom';
import { useEffect, useContext, useState } from 'react';
import { AuthContext } from "react-oauth2-code-pkce"
import { getTasks } from '../../api/taskApi';

export function HomePage() {
    const { token } = useContext(AuthContext);

    const [tasks, setTasks] = useState([]);
    
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const data = await getTasks(token);
                setTasks(data);

            } catch (error) {
                console.error(error);
            }
        };

        if (token) {
            console.log("Token available: ", token);
            fetchTasks();
        }
    }, [token]);

    useEffect(() => {
        const scrollY = sessionStorage.getItem("scrollPosition");
        if (scrollY) {
            window.scrollTo(0, Number(scrollY));
        }
    }, []);

    return (
        <div className="home-page">
            <Header />

            <div className="home-page-body">
                <div className="dashboard-row">
                    <h1 className="dashboard">Dashboard</h1>
                    <button className='create-task-btn' onClick={
                        () => navigate('/create-task')
                    }>+ Create Task</button>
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
        </div>
    );
}

