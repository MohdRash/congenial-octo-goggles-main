
import React, { useMemo } from 'react';
import { Task, Deal, TaskStatus, TaskPriority } from '../../types';
import Card from '../ui/Card';
import { ExclamationTriangleIcon, FireIcon, PencilIcon, TrashIcon } from '../ui/Icons';

interface TaskCardProps {
  task: Task;
  deal?: Deal;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, deal, onStatusChange, onEdit, onDelete }) => {
  const urgency = useMemo(() => {
    if (task.status === TaskStatus.DONE) return { color: 'text-slate-500', isOverdue: false, label: '' };
    const today = new Date();
    const due = new Date(task.dueDate);
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    if (due < today) return { color: 'text-red-600', isOverdue: true, label: 'Overdue' };
    if (due.getTime() === today.getTime()) return { color: 'text-amber-600', isOverdue: false, label: 'Due Today' };
    return { color: 'text-slate-500', isOverdue: false, label: '' };
  }, [task.dueDate, task.status]);

  const priorityStyles = useMemo(() => {
    if (task.status === TaskStatus.DONE) {
      return {
        borderColor: 'border-slate-300',
        badgeBg: 'bg-slate-200',
        badgeText: 'text-slate-600',
      };
    }
    switch (task.priority) {
      case TaskPriority.HIGH:
        return { borderColor: 'border-amber-500', badgeBg: 'bg-amber-100', badgeText: 'text-amber-800' };
      case TaskPriority.MEDIUM:
        return { borderColor: 'border-blue-500', badgeBg: 'bg-blue-100', badgeText: 'text-blue-800' };
      case TaskPriority.LOW:
      default:
        return { borderColor: 'border-slate-400', badgeBg: 'bg-slate-100', badgeText: 'text-slate-600' };
    }
  }, [task.priority, task.status]);

  const cardClasses = `mb-4 !p-4 border-l-4 ${
    urgency.isOverdue ? 'border-red-500 bg-red-50' : priorityStyles.borderColor
  }`;

  return (
    <Card className={cardClasses}>
      <div className="flex justify-between items-start gap-2">
        <h4 className="font-bold text-slate-800">{task.title}</h4>
        <div className="flex items-center flex-shrink-0 gap-2">
           <button onClick={() => onEdit(task)} className="text-slate-400 hover:text-indigo-600" title="Edit Task">
              <PencilIcon className="w-4 h-4" />
           </button>
           <button onClick={() => onDelete(task.id)} className="text-slate-400 hover:text-red-600" title="Delete Task">
              <TrashIcon className="w-4 h-4" />
           </button>
        </div>
      </div>
      <div className="flex items-center mt-2 flex-wrap gap-2">
        <p className={`text-sm font-semibold ${urgency.color}`}>
          Due: {new Date(task.dueDate).toLocaleDateString()}
        </p>
        {urgency.label && (
           <span className={`ml-2 px-2 py-0.5 text-xs font-medium rounded-full ${
             urgency.isOverdue ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
           }`}>
             {urgency.label}
           </span>
        )}
        {task.status !== TaskStatus.DONE && (
          <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${priorityStyles.badgeBg} ${priorityStyles.badgeText}`}>
            {task.priority}
          </span>
        )}
      </div>

      {deal && (
        <p className="text-sm text-indigo-600 mt-2 bg-indigo-50 px-2 py-1 rounded-md inline-block">
          🔗 {deal.title}
        </p>
      )}
      <div className="mt-3">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
          className="w-full p-1 text-sm border-slate-300 rounded-md bg-slate-100 focus:ring-indigo-500 focus:border-indigo-500"
        >
          {Object.values(TaskStatus).map((status) => (
            <option key={status} value={status}>{status}</option>

          ))}
        </select>
      </div>
    </Card>
  );
};

export default TaskCard;
