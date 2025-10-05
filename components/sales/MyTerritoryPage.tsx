
import React, { useContext, useMemo } from 'react';
import Card from '../ui/Card';
import { UserContext } from '../../contexts/UserContext';
import { Deal, DealStage } from '../../types';

interface MyTerritoryPageProps {
    deals: Deal[];
}

const stringToHash = (str: string): number => {
    let hash = 0;
    if (str.length === 0) return hash;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return hash;
};

const MyTerritoryPage: React.FC<MyTerritoryPageProps> = ({ deals }) => {
    const { currentUser } = useContext(UserContext);

    const myDeals = useMemo(() => {
        if (!currentUser) return [];
        return deals.filter(d => d.ownerId === currentUser.id && d.stage !== DealStage.CLOSED_LOST && d.stage !== DealStage.CLOSED_WON)
            .map(d => {
                // Generate deterministic coordinates based on company and title
                const x = 5 + (Math.abs(stringToHash(d.companyName)) % 90);
                const y = 10 + (Math.abs(stringToHash(d.title)) % 80);
                return {...d, x, y};
            });
    }, [currentUser, deals]);

    const getDealColor = (value: number) => {
        if (value > 100000) return "fill-green-500";
        if (value > 50000) return "fill-yellow-400";
        return "fill-blue-500";
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">My Territory</h1>
            <Card>
                <h2 className="text-xl font-bold mb-4">Open Deals Map</h2>
                <div className="bg-slate-200 rounded-lg p-4 relative h-[500px] overflow-hidden">
                    {/* Mock Map Background */}
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#d1d5db" strokeWidth="0.5"/>
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>

                    {/* Deal Points */}
                    {myDeals.map(deal => (
                        <div 
                            key={deal.id}
                            className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
                            style={{ left: `${deal.x}%`, top: `${deal.y}%` }}
                        >
                            <svg className={`w-4 h-4 ${getDealColor(deal.value)} stroke-slate-800 stroke-1 drop-shadow-md`} viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="10" />
                            </svg>
                            <div className="hidden group-hover:block absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 bg-white p-2 rounded-md shadow-lg text-xs z-10">
                                <p className="font-bold">{deal.title}</p>
                                <p>{deal.companyName}</p>
                                <p className="font-semibold">${deal.value.toLocaleString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex justify-end space-x-4 mt-2 text-sm">
                    <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>{'> $100k'}</div>
                    <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-yellow-400 mr-2"></div>{'> $50k'}</div>
                    <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>{'< $50k'}</div>
                </div>
            </Card>
        </div>
    );
};

export default MyTerritoryPage;
