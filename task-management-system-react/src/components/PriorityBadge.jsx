import { PRIORITY_STYLE } from '../constants/priorityStyle';
import './PriorityBadge.css';

export function PriorityBadge({ priority }) {
    return (
        <span className="priority-badge"
        style={{"--priority-bg-color": PRIORITY_STYLE[priority].bg, 
            "--priority-bg-text-color": PRIORITY_STYLE[priority].color
        }}> 
        
            {priority}
        </span>
    );
}