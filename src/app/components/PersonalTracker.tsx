import React from 'react';
import { Card } from './ui/card';
import { Heart, Landmark, Calendar } from 'lucide-react';
import { Transaction } from '../types/stellar';

interface PersonalTrackerProps {
    transactions: Transaction[];
    address: string;
}

export function PersonalTracker({ transactions, address }: PersonalTrackerProps) {
    const userDonations = transactions.filter(tx => tx.donor === address);
    const totalDonated = userDonations.reduce((sum, tx) => sum + tx.amount, 0);
    const campaignsSupported = new Set(userDonations.map(tx => tx.id)).size;
    const lastDonation = userDonations.length > 0
        ? new Date(Math.max(...userDonations.map(tx => new Date(tx.timestamp).getTime()))).toLocaleDateString()
        : 'None';

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-background/50 p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-colors group">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                        <Heart className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">Your Impact</p>
                        <p className="text-sm font-bold text-foreground mt-1">Total Donated</p>
                    </div>
                </div>
                <p className="text-3xl font-black text-foreground tracking-tighter">{totalDonated.toLocaleString()} <span className="text-xl text-primary">XLM</span></p>
                <p className="text-xs text-muted-foreground mt-2 font-medium">Direct personal contribution</p>
            </div>

            <div className="bg-background/50 p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-colors group">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                        <Landmark className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">Portfolio</p>
                        <p className="text-sm font-bold text-foreground mt-1">Causes Supported</p>
                    </div>
                </div>
                <p className="text-3xl font-black text-foreground tracking-tighter">{campaignsSupported}</p>
                <p className="text-xs text-muted-foreground mt-2 font-medium">Unique initiatives backed</p>
            </div>

            <div className="bg-background/50 p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-colors group">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                        <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">Activity</p>
                        <p className="text-sm font-bold text-foreground mt-1">Latest Action</p>
                    </div>
                </div>
                <p className="text-2xl font-black text-foreground tracking-tighter">{lastDonation}</p>
                <p className="text-xs text-muted-foreground mt-2 font-medium">Your most recent transaction</p>
            </div>
        </div>
    );
}
