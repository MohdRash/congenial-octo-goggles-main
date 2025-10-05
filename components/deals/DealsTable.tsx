

import React, { useMemo } from 'react';
import { Deal, DealStage, User } from '../../types';
import Card from '../ui/Card';

interface DealsTableProps {
  deals: Deal[];
  users: User[];
  title: string;
  onDealClick: (deal: Deal) => void;
}

const getStageClass = (stage: DealStage) => {
  switch (stage) {
    case DealStage.CLOSED_WON:
      return 'bg-green-100 text-green-800';
    case DealStage.CLOSED_LOST:
      return 'bg-red-100 text-red-800';
    case DealStage.NEGOTIATION:
      return 'bg-yellow-100 text-yellow-800';
    case DealStage.PROPOSAL:
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-slate-100 text-slate-800';
  }
};

const getScoreColor = (score: number) => {
    if (score > 85) return 'bg-green-500';
    if (score > 60) return 'bg-yellow-500';
    return 'bg-red-500';
};

const DealsTable: React.FC<DealsTableProps> = ({ deals, users, title, onDealClick }) => {
    const userMap = useMemo(() => {
        const map = new Map<string, User>();
        users.forEach(user => map.set(user.id, user));
        return map;
    }, [users]);

  return (
    <Card className="overflow-x-auto no-scrollbar">
      <h3 className="text-xl font-bold text-slate-800 mb-4">{title}</h3>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="p-3 text-sm font-semibold text-slate-500">Deal Name</th>
            <th className="p-3 text-sm font-semibold text-slate-500">Company</th>
            <th className="p-3 text-sm font-semibold text-slate-500">Lead Score</th>
            <th className="p-3 text-sm font-semibold text-slate-500">Value</th>
            <th className="p-3 text-sm font-semibold text-slate-500">Stage</th>
            <th className="p-3 text-sm font-semibold text-slate-500">Owner</th>
            <th className="p-3 text-sm font-semibold text-slate-500">Close Date</th>
          </tr>
        </thead>
        <tbody>
          {deals.length > 0 ? (
            deals.map((deal) => {
              const owner = userMap.get(deal.ownerId);
              return (
                <tr
                  key={deal.id}
                  className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                  onClick={() => onDealClick(deal)}
                >
                  <td className="p-3 font-medium text-slate-800">{deal.title}</td>
                  <td className="p-3 text-slate-600">{deal.companyName}</td>
                   <td className="p-3">
                      {deal.leadScore && (
                          <div className="flex items-center">
                              <span className={`w-3 h-3 rounded-full mr-2 ${getScoreColor(deal.leadScore.score)}`}></span>
                              <span className="font-semibold text-slate-700">{deal.leadScore.score}</span>
                          </div>
                      )}
                  </td>
                  <td className="p-3 text-slate-600">${deal.value.toLocaleString()}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStageClass(deal.stage)}`}>
                      {deal.stage}
                    </span>
                  </td>
                  <td className="p-3 text-slate-600 flex items-center">
                      {owner && <img src={owner.avatarUrl} alt={owner.name} className="w-6 h-6 rounded-full mr-2" />}
                      {owner?.name || 'Unknown'}
                  </td>
                  <td className="p-3 text-slate-600">{new Date(deal.closeDate).toLocaleDateString()}</td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={7} className="text-center p-6 text-slate-500">
                No deals to display. Try creating a new one!
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </Card>
  );
};

export default DealsTable;