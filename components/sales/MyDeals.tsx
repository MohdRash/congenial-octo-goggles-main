
import React, { useContext, useMemo } from 'react';
import DealsTable from '../deals/DealsTable';
import { UserContext } from '../../contexts/UserContext';
import { Deal, User } from '../../types';

interface MyDealsProps {
    deals: Deal[];
    users: User[];
    onDealClick: (deal: Deal) => void;
    onAddNewDeal: () => void;
}

const MyDeals: React.FC<MyDealsProps> = ({ deals, users, onDealClick, onAddNewDeal }) => {
  const { currentUser } = useContext(UserContext);

  const myDeals = useMemo(() => {
    if (!currentUser) return [];
    return deals.filter(deal => deal.ownerId === currentUser.id);
  }, [deals, currentUser]);
  
  if (!currentUser) return null;
  
  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-slate-800">My Deals</h1>
            <button
                onClick={onAddNewDeal}
                className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors"
            >
                Create New Deal
            </button>
        </div>
        <DealsTable deals={myDeals} users={users} title="All My Deals" onDealClick={onDealClick} />
    </div>
  );
};

export default MyDeals;
