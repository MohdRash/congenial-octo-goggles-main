import React, { useContext, useState } from 'react';
import { UserContext } from '../../contexts/UserContext';
import * as api from '../../services/api';

interface HeaderProps {
    onOpenSettings: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  const { currentUser } = useContext(UserContext);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!currentUser) return null;
  
  if (currentUser.id === 'dummy-user') {
    return (
        <header className="bg-amber-400 shadow-sm p-4 flex justify-between items-center z-10">
          <div>
            <h1 className="text-2xl font-bold text-amber-900">
              System Configuration Mode
            </h1>
            <p className="text-sm text-amber-800">Please set up your Supabase credentials to unlock the application.</p>
          </div>
        </header>
    );
  }


  const handleLogout = async () => {
    setDropdownOpen(false);
    await api.signOut();
  }

  const handleAction = (action: () => void) => {
    action();
    setDropdownOpen(false);
  }

  return (
    <header className="bg-white shadow-sm p-4 flex justify-between items-center z-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Welcome back, {currentUser.name.split(' ')[0]}!
        </h1>
        <p className="text-sm text-slate-500">Here's your sales overview for today.</p>
      </div>
      <div className="flex items-center space-x-6">
        <div className="relative">
          <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center space-x-3">
            <img
              className="w-10 h-10 rounded-full object-cover border-2 border-indigo-200"
              src={currentUser.avatarUrl}
              alt={currentUser.name}
            />
            <div>
              <p className="font-semibold text-sm text-slate-700">{currentUser.name}</p>
              <p className="text-xs text-slate-500">{currentUser.role.name}</p>
            </div>
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-xl z-20 overflow-hidden">
              <button onClick={() => handleAction(onOpenSettings)} className="w-full text-left block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Profile & Settings</button>
              <button onClick={handleLogout} className="w-full text-left block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;