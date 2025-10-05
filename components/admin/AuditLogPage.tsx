
import React, { useState, useMemo } from 'react';
import { AuditLog, User } from '../../types';
import Card from '../ui/Card';

interface AuditLogPageProps {
    users: User[];
    auditLogs: AuditLog[];
}

const AuditLogPage: React.FC<AuditLogPageProps> = ({ users, auditLogs }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const userMap = useMemo(() => {
        const map = new Map<string, { name: string; avatarUrl: string }>();
        users.forEach(user => map.set(user.id, { name: user.name, avatarUrl: user.avatarUrl }));
        return map;
    }, [users]);

    const filteredLogs = useMemo(() => {
        return auditLogs.filter(log => {
            const user = userMap.get(log.userId);
            const lowercasedTerm = searchTerm.toLowerCase();
            return (
                log.action.toLowerCase().includes(lowercasedTerm) ||
                (log.details && log.details.toLowerCase().includes(lowercasedTerm)) ||
                (user && user.name.toLowerCase().includes(lowercasedTerm))
            );
        });
    }, [searchTerm, userMap, auditLogs]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Audit Log</h1>
            <div>
                <input
                    type="text"
                    placeholder="Search logs by action, user, or details..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-lg px-4 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>
            <Card className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-slate-200">
                            <th className="p-3 text-sm font-semibold text-slate-500">User</th>
                            <th className="p-3 text-sm font-semibold text-slate-500">Action</th>
                            <th className="p-3 text-sm font-semibold text-slate-500">Details</th>
                            <th className="p-3 text-sm font-semibold text-slate-500">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.map(log => {
                            const user = userMap.get(log.userId);
                            return (
                                <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="p-3">
                                        <div className="flex items-center">
                                            <img src={user?.avatarUrl} alt={user?.name} className="w-8 h-8 rounded-full mr-3" />
                                            <span className="font-medium text-slate-800">{user?.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="p-3 text-slate-600 text-sm">{log.details}</td>
                                    <td className="p-3 text-slate-500 text-sm">{new Date(log.timestamp).toLocaleString()}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </Card>
        </div>
    );
};

export default AuditLogPage;