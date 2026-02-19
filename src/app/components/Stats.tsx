// Stats Component
import React from 'react';
import { Campaign } from '../types/stellar';
import { TrendingUp, Users } from 'lucide-react';

interface StatsProps {
  campaigns: Campaign[];
}

export function Stats({ campaigns }: StatsProps) {
  const averageProgress = campaigns.length > 0
    ? campaigns.reduce((sum, c) => sum + (c.currentAmount / c.goalAmount) * 100, 0) / campaigns.length
    : 0;

  const totalRaised = campaigns.reduce((sum, c) => sum + c.currentAmount, 0);

  const stats = [
    {
      label: 'Active Campaigns',
      value: campaigns.length.toString(),
      sub: 'Supporting verified causes',
      icon: <TrendingUp className="w-5 h-5 text-primary" />,
    },
    {
      label: 'Total Platform Raised',
      value: `${totalRaised.toLocaleString()}`,
      sub: 'Cumulative XLM verified',
      icon: <TrendingUp className="w-5 h-5 text-primary" />,
    },
    {
      label: 'Avg. Progress',
      value: `${averageProgress.toFixed(1)}%`,
      sub: 'Community funding rate',
      icon: <Users className="w-5 h-5 text-primary" />,
    },
  ];

  return (
    <div className="flex flex-col gap-6 h-full justify-center">
      <div>
        <h4 className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Global Metrics</h4>
        <p className="text-sm text-muted-foreground font-medium">Real-time platform performance</p>
      </div>

      <div className="space-y-6">
        {stats.map((stat, index) => (
          <div key={index} className="flex items-start gap-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
            <div className="p-2.5 rounded-lg bg-background shadow-sm border border-border/50">
              {stat.icon}
            </div>
            <div>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-3xl font-black text-foreground tracking-tighter leading-none">{stat.value}</p>
              <p className="text-[10px] font-bold text-primary/70 mt-1 uppercase tracking-wider">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
