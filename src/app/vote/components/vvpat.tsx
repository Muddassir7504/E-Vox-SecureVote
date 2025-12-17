
'use client';

import { useEffect, useState, useMemo } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { LedgerEntry, Candidate } from '@/lib/types';
import { CheckCircle, Loader2, Circle, Square, Triangle, Diamond, LucideProps } from 'lucide-react';
import type { FC } from 'react';

interface VvpatProps {
  receipt: LedgerEntry;
  candidates: Candidate[];
}

const DISPLAY_DURATION = 10; // seconds

const symbolMap: { [key: string]: FC<LucideProps> } = {
    Circle,
    Square,
    Triangle,
    Diamond,
};
type SymbolName = keyof typeof symbolMap;


export default function Vvpat({ receipt, candidates }: VvpatProps) {
  const [countdown, setCountdown] = useState(DISPLAY_DURATION);

  useEffect(() => {
    const countdownTimer = setInterval(() => {
      setCountdown(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);

    const redirectTimer = setTimeout(() => {
      window.location.href = '/vote'; // Redirect to clear state and lock kiosk
    }, DISPLAY_DURATION * 1000);

    return () => {
      clearInterval(countdownTimer);
      clearTimeout(redirectTimer);
    };
  }, []);
  
  const votedCandidate = candidates.find(c => c.id === receipt.candidate_id);

  const PartySymbol = useMemo(() => {
    if (!votedCandidate) return Circle;
    return symbolMap[votedCandidate.partySymbol as SymbolName] || Circle;
  }, [votedCandidate]);


  return (
    <Card className="w-full max-w-md text-center animate-in fade-in zoom-in-95 duration-500 bg-card/50 backdrop-blur-sm border-border/20">
      <CardHeader>
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-accent/80 rounded-full flex items-center justify-center animate-in zoom-in-50 duration-500">
            <CheckCircle className="w-16 h-16 text-accent-foreground" />
          </div>
        </div>
        <CardTitle className="font-headline text-2xl">Vote Confirmed</CardTitle>
        <CardDescription>
          Your vote has been securely recorded.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {votedCandidate && (
          <div className="border rounded-lg p-4 flex items-center space-x-4 bg-secondary/30 border-border/30">
            <div 
              data-ai-hint={votedCandidate.photoHint}
              className="w-16 h-16 rounded-full aspect-square object-cover overflow-hidden relative"
            >
              <Image 
                src={votedCandidate.photoUrl}
                alt={`Photo of ${votedCandidate.name}`}
                fill
                className="object-cover"
              />
            </div>
            <div className="text-left">
              <p className="font-bold text-lg">{votedCandidate.name}</p>
              <div className="flex items-center gap-2 text-muted-foreground">
                <PartySymbol className="w-4 h-4 text-accent" />
                <span>{votedCandidate.party}</span>
              </div>
            </div>
          </div>
        )}
        <div className="text-xs text-muted-foreground space-y-1 font-code bg-black/20 p-3 rounded-md">
          <p>Timestamp: {new Date(receipt.timestamp).toLocaleString()}</p>
          <p className="truncate">Block Hash: {receipt.block_hash}</p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-4 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin"/>
            <p>Clearing screen in {countdown}s...</p>
        </div>
      </CardContent>
    </Card>
  );
}
