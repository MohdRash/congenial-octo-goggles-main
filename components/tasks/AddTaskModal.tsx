
import React, { useState, useContext, useMemo, useEffect } from 'react';
import { Deal, Task, TaskStatus, TaskPriority } from '../../types';
import { UserContext } from '../../contexts/UserContext';
import Card from '../ui/Card';
import { CloseIcon } from '../ui/Icons';

interface AddTaskModalProps {
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id'>) => Promise<void>;
  onUpdateTask: (task: Task) => Promise<void>;
  deals: Deal[];
  taskToEdit: Task | null;
}

const AddTaskModal: React.FC<AddTaskModalProps> = ({ onClose, onAddTask, onUpdateTask, deals, taskToEdit }) => {
  const { currentUser } = useContext(UserContext);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dealId, setDealId] = useState<string | undefined>(undefined);
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.TODO);
  const [isLoading, setIsLoading] = useState(false);

  const isEditing = !!taskToEdit;

  // State for searchable deal dropdown
  const [searchTerm, setSearchTerm] = useState('');
  const [isDealDropdownOpen, setIsDealDropdownOpen] = useState(false);

  useEffect(() => {
    if (isEditing) {
      setTitle(taskToEdit.title);
      setDueDate(taskToEdit.dueDate);
      setDealId(taskToEdit.dealId);
      setPriority(taskToEdit.priority);
      setStatus(taskToEdit.status);
      const linkedDeal = deals.find(d => d.id === taskToEdit.dealId);
      if (linkedDeal) setSearchTerm(linkedDeal.title);
    }
  }, [isEditing, taskToEdit, deals]);


  if (!currentUser) return null;
  
  const userDeals = useMemo(() => deals.filter(d => d.ownerId === currentUser.id), [deals, currentUser.id]);
  
  const filteredDeals = useMemo(() => {
    if (!searchTerm) {
      return userDeals;
    }
    return userDeals.filter(deal => 
      deal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.companyName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, userDeals]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dueDate) return;
    
    setIsLoading(true);
    try {
      if (isEditing) {
          await onUpdateTask({
              id: taskToEdit.id,
              title,
              dueDate,
              dealId,
              status,
              priority,
              assignedToId: currentUser.id
          });
      } else {
          await onAddTask({
              title,
              dueDate,
              dealId,
              status: TaskStatus.TODO,
              priority,
              assignedToId: currentUser.id,
          });
      }
      onClose();
    } catch (e) {
      console.error("Failed to save task", e);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDealSelect = (deal: Deal) => {
    setDealId(deal.id);
    setSearchTerm(deal.title);
    setIsDealDropdownOpen(false);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    if (!isDealDropdownOpen) {
      setIsDealDropdownOpen(true);
    }
    // If user clears the input, deselect the deal
    if (e.target.value === '') {
        setDealId(undefined);
    }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{isEditing ? 'Edit Task' : 'Add New Task'}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700">Task Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dueDate" className="block text-sm font-medium text-slate-700">Due Date</label>
              <input
                type="date"
                id="dueDate"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>
             <div>
                <label htmlFor="priority" className="block text-sm font-medium text-slate-700">Priority</label>
                <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                {Object.values(TaskPriority).map(p => (
                    <option key={p} value={p}>{p}</option>
                ))}
                </select>
            </div>
          </div>
          
          {isEditing && (
            <div>
                <label htmlFor="status" className="block text-sm font-medium text-slate-700">Status</label>
                <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                {Object.values(TaskStatus).map(s => (
                    <option key={s} value={s}>{s}</option>
                ))}
                </select>
            </div>
          )}

          <div className="relative">
            <label htmlFor="deal" className="block text-sm font-medium text-slate-700">Link to Deal (Optional)</label>
            <input
              type="text"
              id="deal"
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => setIsDealDropdownOpen(true)}
              onBlur={() => setTimeout(() => setIsDealDropdownOpen(false), 200)} // Delay allows click on dropdown items
              placeholder="Search for a deal by title or company..."
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              autoComplete="off"
            />
            {isDealDropdownOpen && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-slate-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
                {filteredDeals.length > 0 ? (
                  filteredDeals.map(deal => (
                    <div
                      key={deal.id}
                      onClick={() => handleDealSelect(deal)}
                      className="px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 cursor-pointer"
                    >
                      <p className="font-semibold">{deal.title}</p>
                      <p className="text-xs text-slate-500">{deal.companyName}</p>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-2 text-sm text-slate-500">No deals found</div>
                )}
              </div>
            )}
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300">
              Cancel
            </button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400">
              {isLoading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Add Task')}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddTaskModal;
