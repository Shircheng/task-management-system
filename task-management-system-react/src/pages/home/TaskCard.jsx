import { formatDate } from "../../utils/formatDate"
import { PriorityBadge } from "../../components/PriorityBadge"
import { useNavigate } from "react-router-dom";

export function TaskCard({task}) {
    const navigate = useNavigate();

    return (
        <div className="task-card" data-testid="task-card"
        onClick={() => {
            sessionStorage.setItem("scrollPosition", window.scrollY);
            navigate(`/tasks/${task.taskId}`);
        }}>
            <div className="task-title">{task.title}</div>
            <div className="task-info-row">
                <PriorityBadge priority={task.priority} />
                <div>
                    <div className="task-due-text">Due</div>
                    <div className="task-due-date">{formatDate(task.dueDate)}</div>
                </div>
            </div>
            <div className="task-creator-row">
                <span className="task-creator-text">Created by</span>
                <div className="task-creator-avatar">{task.createdBy[0].toUpperCase()}</div>
                <span className="task-creator-username">{task.createdBy}</span>
            </div>
        </div>
  );
}