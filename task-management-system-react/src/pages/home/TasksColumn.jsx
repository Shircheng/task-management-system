import { TaskCard } from './TaskCard';

export function TasksColumn({ config, tasks }){
    const colTasks = tasks.filter((t) => t.status === config.status);
    return (
    <div className='tasks-col' data-testid={`column-${config.status}`}>
        <div className='task-col-header' 
        style={{"--task-col-header-bg-color": config.labelBg}}>
            <span className='task-col-header-label'>{config.label}</span>
            <span className='task-col-header-count'>
                {colTasks.length}
            </span>
        </div>
        <div className='task-col-panel' 
        style={{"--task-col-panel-bg-color": config.panelBg}}>
            {colTasks.length === 0 && (
                <div className='no-task-text'>
                No task
                </div>
            )}
            {colTasks.slice().reverse().map((task) => (
                <TaskCard key={task.taskId} task={task}/>
            ))}
        </div>
    </div>
    );
}