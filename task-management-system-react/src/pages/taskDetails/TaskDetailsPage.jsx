import { useState, useContext, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { TaskStatus } from '../../constants/taskStatus';
import { TaskPriority } from '../../constants/taskPriority';
import { PriorityBadge } from '../../components/PriorityBadge';
import { TASKS_COLUMNS } from '../../constants/tasksColumns';
import { formatDisplayDateTime } from '../../utils/formatDate';
import { deleteTask, updateTask, getTaskByTaskId } from '../../api/taskApi';

import { AuthContext } from 'react-oauth2-code-pkce';
import { isOwnerOrAdmin } from '../../auth/permission'

import './TaskDetailsPage.css';
import Swal from 'sweetalert2';

export function TaskDetailsPage() {
    const { token, tokenData } = useContext(AuthContext);

    const { taskId } = useParams();
    const navigate = useNavigate();

    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(null);

    const [refreshTrigger, setRefreshTrigger] = useState(false);

    useEffect(() => {
        const fetchTask = async () => {
            try {
                const data = await getTaskByTaskId(taskId, token);
                setTask(data);
                setFormData(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchTask();
        }
    }, [taskId, token, refreshTrigger]);

    const roles = tokenData?.realm_access?.roles || [];
    const username = tokenData?.preferred_username;

    const canEditOrDelete = isOwnerOrAdmin(roles, username, task);

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (errors[name]) {
            const alphanumericRegex = /^[a-zA-Z0-9][a-zA-Z0-9 ]*$/;
            let isValid = true;

            if (name === 'title') {
                isValid = value.trim() !== '' && alphanumericRegex.test(value);
            }

            if (name === 'dueDate') {
                const selectedDate = new Date(value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                isValid = selectedDate >= today;
            }

            if (isValid) {
                setErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors[name]; // Remove the error key
                    return newErrors;
                });
            }
        }
    };

    const handleSave = async () => {
        const result = await Swal.fire({
            text: "Are you sure to update this task?",
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#8f8f8f",
            confirmButtonText: "Yes, update it!"
        });

        if (!result.isConfirmed) return;

        try {
            await updateTask(taskId, formData, token);

            if (result.isConfirmed) await Swal.fire({
                text: "The task has been updated!",
                icon: "success",
                timer: 2000,
                showConfirmButton: false
            });

            setRefreshTrigger(prev => !prev);
            setIsEditing(false);

        } catch (error) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
            }
            console.error(error);
        }

    };

    const handleDelete = async () => {
        const result = await Swal.fire({
            text: "Are you sure to delete this task?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dd3333",
            cancelButtonColor: "#8f8f8f",
            confirmButtonText: "Yes, delete it!"
        });

        if (!result.isConfirmed) return;

        try {
            await deleteTask(taskId, token);

            if (result.isConfirmed) await Swal.fire({
                text: "The task has been deleted!",
                icon: "success",
                timer: 2000,
                showConfirmButton: false
            });

            navigate('/');
        } catch (error) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
            }
            console.error(error);
        }
    };

    if (loading) return <div className="loading-message">Loading...</div>;
    if (!task || !formData) return <div className="not-found-message">Task not found</div>;

    const status = TASKS_COLUMNS.find(
        col => col.status === formData.status
    );

    const statusBadgeColor = status ? status.labelBg : "#ffffff";

    return (
        <div className="task-details-page" data-testid="task-details-page">
            <div className="details-container">
                <div className="details-header">
                    <button className="back-btn" onClick={() => navigate('/')}>← Back</button>
                    {canEditOrDelete && (
                        !isEditing ? (
                            <div className="header-actions">
                                <button className="edit-btn" onClick={() => setIsEditing(true)}>
                                    Edit Task
                                </button>

                                <button className="delete-btn" onClick={handleDelete}>
                                    Delete
                                </button>
                            </div>
                        ) : (
                            <div className="edit-actions">
                                <button className="cancel-btn" 
                                onClick={() => {
                                    setFormData(task); 
                                    setErrors({});
                                    setIsEditing(false)
                                }}>Cancel</button>
                                <button className="save-btn" onClick={handleSave}>Save Changes</button>
                            </div>
                        )
                    )}
                </div>

                <div className="details-card">
                    <div className="field-group">
                        <label>Task ID</label>
                        <div className="read-only-id">{task.taskId}</div>
                    </div>

                    <div className="field-group">
                        <label>Title</label>
                        {isEditing ? (
                            <>
                                <input name="title" value={formData.title} onChange={handleChange}
                                    className={`edit-input ${errors.title ? 'input-error' : ''}`} />
                                {errors.title && <span className="error-text">{errors.title}</span>}
                            </>
                        ) : (
                            <h1 className="display-title">{formData.title}</h1>
                        )}
                    </div>

                    <div className="row-fields">
                        <div className="field-group">
                            <label>Status</label>
                            {isEditing ? (
                                <select name="status" value={formData.status} onChange={handleChange}>
                                    {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            ) : (
                                <span className="status-badge" style={{ "--status-badge-bg-color": statusBadgeColor }}>{formData.status}</span>
                            )}
                        </div>
                        <div className="field-group">
                            <label>Priority</label>
                            {isEditing ? (
                                <select name="priority" value={formData.priority} onChange={handleChange}>
                                    {Object.values(TaskPriority).map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            ) : (
                                <PriorityBadge priority={formData.priority} />
                            )}
                        </div>
                        <div className="field-group">
                            <label>Due Date</label>
                            {isEditing ? (
                                <>
                                    <input type="date" name="dueDate" value={formData.dueDate} onChange={handleChange}
                                        className={`edit-input ${errors.dueDate ? 'input-error' : ''}`} />
                                    {errors.dueDate && <span className="error-text">{errors.dueDate}</span>}
                                </>
                            ) : (
                                <div className="display-text">{formData.dueDate}</div>
                            )}
                        </div>
                    </div>

                    <div className="field-group">
                        <label>Description</label>
                        {isEditing ? (
                            <>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange} rows="5"
                                    className={`edit-input ${errors.description ? 'input-error' : ''}`}
                                />
                                {errors.description && <span className="error-text">{errors.description}</span>}
                            </>
                        ) : (
                            <p className="display-description">{formData.description || "No description provided."}</p>
                        )}
                    </div>

                    <div className="metadata-section">
                        <div className="meta-item"><span>Created By:</span> {task.createdBy}</div>
                        <div className="meta-item"><span>Created At:</span> {formatDisplayDateTime(task.createdAt)}</div>

                        <div className="meta-item"><span>Last Modified By:</span> {task.updatedBy}</div>
                        <div className="meta-item"><span>Last Updated:</span> {formatDisplayDateTime(task.updatedAt)}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}