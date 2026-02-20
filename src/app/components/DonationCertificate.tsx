import React, { useRef } from 'react';
import { Award, Download, Share2, X, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Transaction, Campaign } from '../types/stellar';

interface DonationCertificateProps {
    transaction: Transaction;
    campaign: Campaign;
    onClose: () => void;
}

export function DonationCertificate({ transaction, campaign, onClose }: DonationCertificateProps) {
    const certificateRef = useRef<HTMLDivElement>(null);

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }).format(new Date(date));
    };

    const truncateAddress = (address: string) => {
        return `${address.slice(0, 6)}...${address.slice(-6)}`;
    };

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
            <div className="w-full max-w-4xl animate-in fade-in zoom-in duration-300">
                <div className="flex justify-end mb-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="text-white/70 hover:text-white hover:bg-white/10"
                    >
                        <X className="w-6 h-6" />
                    </Button>
                </div>

                <Card
                    ref={certificateRef}
                    className="relative bg-white p-12 overflow-hidden border-[12px] border-double border-slate-200 shadow-2xl"
                >
                    {/* Decorative Corner Borders */}
                    <div className="absolute top-0 left-0 w-32 h-32 border-t-[3px] border-l-[3px] border-primary/20 m-4" />
                    <div className="absolute top-0 right-0 w-32 h-32 border-t-[3px] border-r-[3px] border-primary/20 m-4" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 border-b-[3px] border-l-[3px] border-primary/20 m-4" />
                    <div className="absolute bottom-0 right-0 w-32 h-32 border-b-[3px] border-r-[3px] border-primary/20 m-4" />

                    {/* Background Watermark */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                        <Award className="w-[500px] h-[500px]" />
                    </div>

                    <div className="relative z-10 flex flex-col items-center text-center">
                        {/* Header */}
                        <div className="mb-8">
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/5 mb-6 border border-primary/10">
                                <ShieldCheck className="w-10 h-10 text-primary" />
                            </div>
                            <h1 className="text-4xl font-serif font-bold text-slate-900 tracking-tight uppercase">
                                Certificate of Contribution
                            </h1>
                            <div className="mt-2 text-sm font-black text-primary uppercase tracking-[0.3em]">
                                Stellar Impact Global Initiative
                            </div>
                        </div>

                        <div className="w-24 h-px bg-slate-300 mb-8" />

                        {/* Body */}
                        <div className="space-y-6 max-w-2xl">
                            <p className="text-xl font-medium text-slate-600 italic">
                                This document serves as formal acknowledgment that
                            </p>

                            <div>
                                <h2 className="text-3xl font-bold text-slate-900 underline decoration-slate-200 underline-offset-8">
                                    {truncateAddress(transaction.donor)}
                                </h2>
                                <p className="text-xs text-slate-400 mt-3 font-mono">Verified Address (Stellar Testnet)</p>
                            </div>

                            <p className="text-lg font-medium text-slate-600 leading-relaxed">
                                has contributed the sum of <span className="font-bold text-slate-900">{transaction.amount} XLM</span> to support the
                                initiative: <span className="font-bold text-primary">"{campaign.title}"</span>
                            </p>

                            <p className="text-sm text-slate-500 max-w-lg mx-auto">
                                Through this contribution, you have enabled transparent capital deployment towards global betterment,
                                permanently recorded and verified on the Stellar Public Ledger.
                            </p>
                        </div>

                        {/* Footer / Seal */}
                        <div className="mt-16 w-full flex justify-between items-end px-12">
                            <div className="text-left">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Issue Date</div>
                                <div className="text-sm font-bold text-slate-900">{formatDate(transaction.timestamp)}</div>
                            </div>

                            <div className="flex flex-col items-center">
                                <div className="w-24 h-24 relative">
                                    <div className="absolute inset-0 bg-primary/10 rounded-full animate-pulse" />
                                    <div className="absolute inset-2 border-2 border-dashed border-primary/30 rounded-full" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <Award className="w-10 h-10 text-primary" />
                                    </div>
                                </div>
                                <div className="mt-2 text-[10px] font-black text-primary uppercase tracking-tighter">Official Ledger Seal</div>
                            </div>

                            <div className="text-right">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Network Hash</div>
                                <div className="text-[10px] font-mono font-bold text-slate-900">{transaction.hash?.slice(0, 16)}...</div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Action Buttons */}
                <div className="mt-8 flex justify-center gap-4">
                    <Button
                        className="bg-white text-slate-900 hover:bg-white/90 gap-2 font-bold px-8 h-12 rounded"
                        onClick={() => window.print()}
                    >
                        <Download className="w-4 h-4" />
                        Save as PDF
                    </Button>
                    <Button
                        variant="outline"
                        className="border-white/20 text-white hover:bg-white/10 gap-2 font-bold px-8 h-12 rounded"
                        onClick={() => {
                            navigator.clipboard.writeText(`I just contributed ${transaction.amount} XLM to ${campaign.title} on Stellar!`);
                            alert('Message copied!');
                        }}
                    >
                        <Share2 className="w-4 h-4" />
                        Share Impact
                    </Button>
                </div>
            </div>
        </div>
    );
}
