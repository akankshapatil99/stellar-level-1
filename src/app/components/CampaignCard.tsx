// Campaign Card Component
import React from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Calendar, Users, TrendingUp } from 'lucide-react';
import { Campaign } from '../types/stellar';

interface CampaignCardProps {
  campaign: Campaign;
  onDonate: (campaign: Campaign) => void;
}

export function CampaignCard({ campaign, onDonate }: CampaignCardProps) {
  const progress = (campaign.currentAmount / campaign.goalAmount) * 100;
  const daysLeft = Math.ceil((campaign.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isGoalReached = campaign.currentAmount >= campaign.goalAmount;

  return (
    <Card className="overflow-hidden border-border/50 bg-card group/card flex flex-col shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
      <div className="relative h-48 overflow-hidden">
        <img
          src={campaign.image}
          alt={campaign.title}
          className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-60" />

        <div className="absolute top-4 right-4">
          <span className="glass text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full text-foreground border-white/10">
            {campaign.category}
          </span>
        </div>

        {isGoalReached && (
          <div className="absolute top-4 left-4">
            <span className="bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg">
              Goal Reached
            </span>
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-1 group-hover/card:text-primary transition-colors">
          {campaign.title}
        </h3>
        <p className="text-sm text-muted-foreground mb-6 line-clamp-2 leading-relaxed font-medium">
          {campaign.description}
        </p>

        <div className="space-y-6 mt-auto">
          <div>
            <div className="flex justify-between items-end mb-2">
              <div className="flex flex-col">
                <span className="text-3xl font-black text-foreground tracking-tighter font-outfit leading-none">
                  {campaign.currentAmount.toLocaleString()}
                </span>
                <span className="text-[11px] font-black text-primary/80 uppercase tracking-[0.2em] mt-2">
                  XLM Raised
                </span>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-primary">
                  {progress.toFixed(0)}%
                </span>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  Target: {campaign.goalAmount.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border/50">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-muted text-muted-foreground">
                <Calendar className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Ends In</p>
                <p className="text-xs font-bold text-foreground">
                  {daysLeft > 0 ? `${daysLeft} days` : 'Ended'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-muted text-muted-foreground">
                <Users className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Assisting</p>
                <p className="text-xs font-bold text-foreground">
                  {campaign.beneficiaries.toLocaleString()} souls
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={() => onDonate(campaign)}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 h-10 font-bold uppercase tracking-widest text-xs rounded-xl group/btn"
            disabled={daysLeft <= 0}
          >
            {daysLeft <= 0 ? (
              'Campaign Concluded'
            ) : (
              <>
                Back this project
                <TrendingUp className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
