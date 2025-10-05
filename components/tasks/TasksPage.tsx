

import React, { useContext, useMemo, useState, useEffect } from 'react';
import { TaskStatus, Deal, Task, TaskPriority } from '../../types';
import { UserContext } from '../../contexts/UserContext';
import TaskCard from './TaskCard';
import AddTaskModal from './AddTaskModal';

interface TasksPageProps {
  tasks: Task[];
  deals: Deal[];
  // Fix: Update onUpdateTask to return a Promise to match AddTaskModal's onUpdateTask prop.
  onUpdateTask: (task: Task) => Promise<void>;
  // Fix: Update onAddTask to return a Promise to match AddTaskModal's onAddTask prop.
  onAddTask: (task: Omit<Task, 'id'>) => Promise<void>;
  onDeleteTask: (taskId: string) => void;
}

type SortOption = 'default' | 'dueDate' | 'priority';

const TaskColumn: React.FC<{ title: string; tasks: Task[]; children: React.ReactNode }> = ({ title, tasks, children }) => (
  <div className="bg-slate-100 rounded-lg p-4 w-full flex-shrink-0 md:w-1/3">
    <h3 className="text-lg font-bold text-slate-700 mb-4">{title}</h3>
    <div className="space-y-4">
      {tasks.length > 0 ? (
        children
      ) : (
        <div className="text-center py-10 px-4">
          <p className="text-slate-500">No tasks here!</p>
        </div>
      )}
    </div>
  </div>
);

const TasksPage: React.FC<TasksPageProps> = ({ tasks, deals, onUpdateTask, onAddTask, onDeleteTask }) => {
  const { currentUser } = useContext(UserContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>('default');

  const dealMap = useMemo(() => {
    const map = new Map<string, Deal>();
    deals.forEach(deal => map.set(deal.id, deal));
    return map;
  }, [deals]);
  
  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };
  
  const handleDeleteTask = (taskId: string) => {
    if(window.confirm('Are you sure you want to delete this task?')) {
        onDeleteTask(taskId);
    }
  };
  
  const handleCloseModal = () => {
      setIsModalOpen(false);
      setEditingTask(null);
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseModal();
      }
    };
    if (isModalOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen]);


  const sortedTasks = useMemo(() => {
    if (!currentUser) return [];

    const myTasks = tasks.filter(task => task.assignedToId === currentUser.id);
    if (sortOption === 'default') {
        return myTasks;
    }

    const priorityOrder = { [TaskPriority.HIGH]: 1, [TaskPriority.MEDIUM]: 2, [TaskPriority.LOW]: 3 };

    return [...myTasks].sort((a, b) => {
        if (sortOption === 'dueDate') {
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        if (sortOption === 'priority') {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return 0;
    });
  }, [tasks, currentUser, sortOption]);


  if (!currentUser) return null;

  const tasksByStatus = {
    [TaskStatus.TODO]: sortedTasks.filter(t => t.status === TaskStatus.TODO),
    [TaskStatus.IN_PROGRESS]: sortedTasks.filter(t => t.status === TaskStatus.IN_PROGRESS),
    [TaskStatus.DONE]: sortedTasks.filter(t => t.status === TaskStatus.DONE),
  };
  
  const SortButton: React.FC<{ value: SortOption; label: string }> = ({ value, label }) => (
      <button
        onClick={() => setSortOption(value)}
        className={`px-3 py-1.5 text-sm font-medium rounded-md ${sortOption === value ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}
      >
        {label}
      </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-3xl font-bold text-slate-800">My Tasks</h1>
        <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-white p-1 rounded-lg shadow-sm">
                <span className="text-sm font-semibold text-slate-600 px-2">Sort by:</span>
                <SortButton value="default" label="Default" />
                <SortButton value="dueDate" label="Due Date" />
                <SortButton value="priority" label="Priority" />
            </div>
            <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors"
            >
                Add New Task
            </button>
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-6">
        <TaskColumn title={`To Do (${tasksByStatus[TaskStatus.TODO].length})`} tasks={tasksByStatus[TaskStatus.TODO]}>
          {tasksByStatus[TaskStatus.TODO].map(task => (
            <TaskCard 
              key={task.id} 
              task={task} 
              deal={task.dealId ? dealMap.get(task.dealId) : undefined}
              onStatusChange={(taskId, newStatus) => onUpdateTask({ ...task, status: newStatus })}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
            />
          ))}
        </TaskColumn>
        <TaskColumn title={`In Progress (${tasksByStatus[TaskStatus.IN_PROGRESS].length})`} tasks={tasksByStatus[TaskStatus.IN_PROGRESS]}>
          {tasksByStatus[TaskStatus.IN_PROGRESS].map(task => (
            <TaskCard 
              key={task.id} 
              task={task} 
              deal={task.dealId ? dealMap.get(task.dealId) : undefined}
              onStatusChange={(taskId, newStatus) => onUpdateTask({ ...task, status: newStatus })}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
            />
          ))}
        </TaskColumn>
        <TaskColumn title={`Done (${tasksByStatus[TaskStatus.DONE].length})`} tasks={tasksByStatus[TaskStatus.DONE]}>
          {tasksByStatus[TaskStatus.DONE].map(task => (
            <TaskCard 
              key={task.id} 
              task={task} 
              deal={task.dealId ? dealMap.get(task.dealId) : undefined}
              onStatusChange={(taskId, newStatus) => onUpdateTask({ ...task, status: newStatus })}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
            />
          ))}
        </TaskColumn>
      </div>
      {isModalOpen && <AddTaskModal onClose={handleCloseModal} onAddTask={onAddTask} onUpdateTask={onUpdateTask} deals={deals} taskToEdit={editingTask} />}
    </div>
  );
};

export default TasksPage;