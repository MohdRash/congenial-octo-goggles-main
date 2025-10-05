
import React, { useContext } from 'react';
import { View } from '../../types';
import { 
    DashboardIcon, DealsIcon, TeamIcon, AdminIcon, TasksIcon, 
    BookOpenIcon, UserGroupIcon, ChartBarIcon, CurrencyDollarIcon, 
    DocumentChartBarIcon, ArrowsRightLeftIcon, ShieldCheckIcon, PlayCircleIcon, 
    GlobeAltIcon, Cog8ToothIcon, CalendarDaysIcon, QueueListIcon, MapIcon,
    MicrophoneIcon, ServerStackIcon, ShieldUserIcon
} from '../ui/Icons';
import { UserContext } from '../../contexts/UserContext';

interface SidebarProps {
  activeView: View;
  setActiveView: (view: View) => void;
}

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
      isActive
        ? 'bg-indigo-600 text-white shadow-lg'
        : 'text-slate-300 hover:bg-indigo-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="ml-3">{label}</span>
  </button>
);

const NavHeader: React.FC<{ title: string }> = ({ title }) => (
    <h3 className="px-4 mt-6 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</h3>
);

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const { currentUser } = useContext(UserContext);

  const can = (permission: string) => currentUser?.role?.permissions[permission] || false;

  const showSalesNav = can('deals_view_own') || can('deals_view_team') || can('deals_view_all');
  const showAdminNav = can('admin_dashboard_view') || can('users_manage') || can('admin_settings_manage');

  return (
    <aside className="w-64 flex-shrink-0 bg-indigo-900 text-white flex flex-col p-4">
      <div className="flex items-center mb-10">
        <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
        </svg>
        <span className="ml-3 text-2xl font-bold">Zenith</span>
      </div>
      <nav className="flex-1 space-y-2 overflow-y-auto no-scrollbar">
        {showSalesNav && (
          <>
            <NavHeader title="Core" />
            <NavItem
              icon={<DashboardIcon className="w-6 h-6" />}
              label="Dashboard"
              isActive={activeView === View.SALES_DASHBOARD}
              onClick={() => setActiveView(View.SALES_DASHBOARD)}
            />
            <NavItem
              icon={<DealsIcon className="w-6 h-6" />}
              label="My Deals"
              isActive={activeView === View.MY_DEALS}
              onClick={() => setActiveView(View.MY_DEALS)}
            />
            <NavItem
              icon={<TasksIcon className="w-6 h-6" />}
              label="Tasks"
              isActive={activeView === View.TASKS}
              onClick={() => setActiveView(View.TASKS)}
            />
             <NavItem
              icon={<UserGroupIcon className="w-6 h-6" />}
              label="Contacts"
              isActive={activeView === View.CONTACTS}
              onClick={() => setActiveView(View.CONTACTS)}
            />
            
            <NavHeader title="Productivity Tools" />
             <NavItem
              icon={<CalendarDaysIcon className="w-6 h-6" />}
              label="Meetings"
              isActive={activeView === View.MEETINGS}
              onClick={() => setActiveView(View.MEETINGS)}
            />
             <NavItem
              icon={<QueueListIcon className="w-6 h-6" />}
              label="Cadences"
              isActive={activeView === View.CADENCES}
              onClick={() => setActiveView(View.CADENCES)}
            />
            <NavItem
              icon={<MicrophoneIcon className="w-6 h-6" />}
              label="AI Call Coach"
              isActive={activeView === View.LIVE_CALL_COACH}
              onClick={() => setActiveView(View.LIVE_CALL_COACH)}
            />
            <NavItem
              icon={<MapIcon className="w-6 h-6" />}
              label="My Territory"
              isActive={activeView === View.MY_TERRITORY}
              onClick={() => setActiveView(View.MY_TERRITORY)}
            />

            <NavHeader title="Insights" />
             <NavItem
              icon={<ChartBarIcon className="w-6 h-6" />}
              label="Analytics"
              isActive={activeView === View.SALES_ANALYTICS}
              onClick={() => setActiveView(View.SALES_ANALYTICS)}
            />
             <NavItem
              icon={<BookOpenIcon className="w-6 h-6" />}
              label="Knowledge Base"
              isActive={activeView === View.KNOWLEDGE_BASE}
              onClick={() => setActiveView(View.KNOWLEDGE_BASE)}
            />
          </>
        )}
        {showAdminNav && (
          <>
            <NavHeader title="Admin" />
            {can('admin_dashboard_view') && <NavItem
              icon={<AdminIcon className="w-6 h-6" />}
              label="Admin Dashboard"
              isActive={activeView === View.ADMIN_DASHBOARD}
              onClick={() => setActiveView(View.ADMIN_DASHBOARD)}
            />}
            
            <NavHeader title="Team & Performance" />
            {can('users_manage') && <NavItem
              icon={<TeamIcon className="w-6 h-6" />}
              label="Team Management"
              isActive={activeView === View.TEAM_MANAGEMENT}
              onClick={() => setActiveView(View.TEAM_MANAGEMENT)}
            />}
            {can('admin_settings_manage') && <NavItem
              icon={<CurrencyDollarIcon className="w-6 h-6" />}
              label="Commissions"
              isActive={activeView === View.COMMISSIONS}
              onClick={() => setActiveView(View.COMMISSIONS)}
            />}

            <NavHeader title="Analytics & Reporting" />
            {can('admin_dashboard_view') && <NavItem
              icon={<DocumentChartBarIcon className="w-6 h-6" />}
              label="Reporting"
              isActive={activeView === View.REPORTING}
              onClick={() => setActiveView(View.REPORTING)}
            />}
            {can('admin_dashboard_view') && <NavItem
              icon={<ArrowsRightLeftIcon className="w-6 h-6" />}
              label="Team Comparison"
              isActive={activeView === View.TEAM_COMPARISON}
              onClick={() => setActiveView(View.TEAM_COMPARISON)}
            />}
            {can('admin_settings_manage') && <NavItem
              icon={<ShieldCheckIcon className="w-6 h-6" />}
              label="Audit Log"
              isActive={activeView === View.AUDIT_LOG}
              onClick={() => setActiveView(View.AUDIT_LOG)}
            />}

            <NavHeader title="Configuration" />
            {can('users_manage') && <NavItem
              icon={<ShieldUserIcon className="w-6 h-6" />}
              label="Role Management"
              isActive={activeView === View.ROLE_MANAGEMENT}
              onClick={() => setActiveView(View.ROLE_MANAGEMENT)}
            />}
            {can('admin_settings_manage') && <NavItem
              icon={<PlayCircleIcon className="w-6 h-6" />}
              label="Sales Playbooks"
              isActive={activeView === View.SALES_PLAYBOOKS}
              onClick={() => setActiveView(View.SALES_PLAYBOOKS)}
            />}
            {can('admin_settings_manage') && <NavItem
              icon={<GlobeAltIcon className="w-6 h-6" />}
              label="Territories"
              isActive={activeView === View.TERRITORIES}
              onClick={() => setActiveView(View.TERRITORIES)}
            />}
             {can('admin_settings_manage') && <NavItem
              icon={<DealsIcon className="w-6 h-6" />}
              label="Deal Assignment"
              isActive={activeView === View.DEAL_ASSIGNMENT}
              onClick={() => setActiveView(View.DEAL_ASSIGNMENT)}
            />}
             {can('admin_settings_manage') && <NavItem
              icon={<Cog8ToothIcon className="w-6 h-6" />}
              label="Integrations"
              isActive={activeView === View.INTEGRATIONS}
              onClick={() => setActiveView(View.INTEGRATIONS)}
            />}
             {can('admin_settings_manage') && <NavItem
              icon={<ServerStackIcon className="w-6 h-6" />}
              label="System Config"
              isActive={activeView === View.SYSTEM_CONFIG}
              onClick={() => setActiveView(View.SYSTEM_CONFIG)}
            />}
          </>
        )}
      </nav>
      <div className="mt-auto">
        {/* Can add footer items here */}
      </div>
    </aside>
  );
};

export default Sidebar;
