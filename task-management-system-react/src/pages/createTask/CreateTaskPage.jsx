import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import './CreateTaskPage.css';
import { createTask } from '../../api/taskApi';
import { AuthContext } from 'react-oauth2-code-pkce';
import { TaskPriority } from '../../constants/taskPriority';
import Swal from 'sweetalert2'

export function CreateTaskPage() {
    const { token } = useContext(AuthContext);

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: TaskPriority.LOW,
        dueDate: new Date().toISOString().split('T')[0] // Default to today
    });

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

    const handleCreate = async (e) => {
        e.preventDefault();

        const result = await Swal.fire({
            text: "Are you sure to create this task?",
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#8f8f8f",
            confirmButtonText: "Yes, create it!"
        });

        if (!result.isConfirmed) return;

        try {
            await createTask(formData, token);

            if (result.isConfirmed) await Swal.fire({
                text: "New task has been created!",
                icon: "success",
                timer: 2000,
                showConfirmButton: false
            });

            navigate('/');
        } catch (error) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
            }
        }

    };

    return (
        <div className="create-task-page" data-testid="create-task-page">
            <div className="create-container">
                <div className="create-header">
                    <button className="back-btn" onClick={() => navigate('/')}>← Back</button>
                    <h1 className="page-title">Create New Task</h1>
                </div>

                <form className="create-card" onSubmit={handleCreate}>
                    <div className="form-group">
                        <label htmlFor='title'>Task Title</label>
                        <input
                            id="title"
                            type="text"
                            name="title"
                            placeholder="e.g., Design System Update"
                            value={formData.title}
                            onChange={handleChange}
                            className={`create-input ${errors.title ? 'input-error' : ''}`}
                        />
                        {errors.title && <span className="error-text">{errors.title}</span>}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor='priority'>Priority</label>
                            <select id="priority" name="priority" value={formData.priority} onChange={handleChange}>
                                {Object.values(TaskPriority).map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor='dueDate'>Due Date</label>
                            <input
                                id="dueDate"
                                type="date"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleChange}
                                className={`create-input ${errors.dueDate ? 'input-error' : ''}`}
                            />
                            {errors.dueDate && <span className="error-text">{errors.dueDate}</span>}
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor='description'>Description</label>
                        <textarea
                            id="description"
                            name="description"
                            placeholder="Add more details about this task..."
                            value={formData.description}
                            onChange={handleChange}
                            rows="6"
                            className={`create-input ${errors.description ? 'input-error' : ''}`}
                        />
                        {errors.description && <span className="error-text">{errors.description}</span>}
                    </div>

                    <div className="create-actions">
                        <button type="button" className="cancel-btn" data-testid="cancel-btn" onClick={() => navigate('/')}>Cancel</button>
                        <button type="submit" className="submit-btn" data-testid="submit-btn">Create Task</button>
                    </div>
                </form>
            </div>
        </div>
    );
}