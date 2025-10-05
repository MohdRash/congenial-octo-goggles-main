
import React from 'react';
import { Task, TaskStatus } from '../../types';
import Card from '../ui/Card';
import { TasksIcon } from '../ui/Icons';

interface UpcomingTasksProps {
  tasks: Task[];
}

const UpcomingTasks: React.FC<UpcomingTasksProps> = ({ tasks }) => {
  const upcoming = tasks
    .filter(t => t.status !== TaskStatus.DONE)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  return (
    <Card>
      <div className="flex items-center mb-4">
        <TasksIcon className="w-6 h-6 text-indigo-600 mr-3"/>
        <h3 className="text-xl font-bold text-slate-800">Upcoming Tasks</h3>
      </div>
      {upcoming.length > 0 ? (
        <ul className="space-y-3">
          {upcoming.map(task => (
            <li key={task.id} className="flex justify-between items-center p-2 rounded-md bg-slate-50">
              <div>
                  <p className="font-semibold text-slate-700">{task.title}</p>
                  <p className="text-sm text-slate-500">
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </p>
              </div>
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  task.status === TaskStatus.IN_PROGRESS ? 'bg-yellow-100 text-yellow-800' : 'bg-slate-200 text-slate-800'
              }`}>
                  {task.status}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-slate-500">No upcoming tasks. Great job!</p>
      )}
    </Card>
  );
};

export default UpcomingTasks;
