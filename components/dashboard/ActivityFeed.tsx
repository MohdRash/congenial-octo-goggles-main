
import React, { useMemo } from 'react';
import { Activity, User } from '../../types';
import Card from '../ui/Card';

interface ActivityFeedProps {
  activities: Activity[];
  users: User[];
  title: string;
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, users, title }) => {
  const userMap = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach(user => map.set(user.id, user));
    return map;
  }, [users]);

  const sortedActivities = useMemo(() => {
    return [...activities].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [activities]);

  const timeSince = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    return Math.floor(seconds) + "s ago";
  };

  return (
    <Card className="h-full">
      <h3 className="text-xl font-bold text-slate-800 mb-4">{title}</h3>
      <ul className="space-y-4">
        {sortedActivities.slice(0, 5).map(activity => {
          const user = userMap.get(activity.userId);
          return (
            <li key={activity.id} className="flex items-start space-x-3">
              <img src={user?.avatarUrl} alt={user?.name} className="w-8 h-8 rounded-full flex-shrink-0 mt-1" />
              <div>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">{user?.name || 'Unknown User'}</span> {activity.text}
                </p>
                <p className="text-xs text-slate-500">{timeSince(new Date(activity.timestamp))}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

export default ActivityFeed;
