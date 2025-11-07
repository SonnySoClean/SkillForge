import StatsCard from '../StatsCard';
import { Code2 } from 'lucide-react';

export default function StatsCardExample() {
  return (
    <div className="max-w-sm p-4">
      <StatsCard 
        title="Total Skills"
        value={12}
        subtitle="Last synced 2 hours ago"
        icon={Code2}
        trend={{ value: '+3 this month', isPositive: true }}
      />
    </div>
  );
}
