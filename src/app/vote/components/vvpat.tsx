'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { LedgerEntry, Candidate } from '@/lib/types';
import { CheckCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';

interface VvpatProps {
  receipt: LedgerEntry;
  candidates: Candidate[];
}

const DISPLAY_DURATION = 10; // seconds

export default function Vvpat({ receipt, candidates }: VvpatProps) {
  const [countdown, setCountdown] = useState(DISPLAY_DURATION);

  useEffect(() => {
    const countdownTimer = setInterval(() => {
      setCountdown(prev => prev - 1);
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
  const PartySymbol = votedCandidate?.partySymbol;

  return (
    <Card className="w-full max-w-md text-center animate-in fade-in zoom-in-95">
      <CardHeader>
        <div className="flex justify-center mb-4">
          <CheckCircle className="w-16 h-16 text-green-500" />
        </div>
        <CardTitle className="font-headline text-2xl">Vote Confirmed</CardTitle>
        <CardDescription>
          Your vote has been securely recorded.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {votedCandidate && (
          <div className="border rounded-lg p-4 flex items-center space-x-4 bg-secondary/30">
            <Image 
              src={votedCandidate.photoUrl} 
              alt={votedCandidate.name}
              data-ai-hint={votedCandidate.photoHint}
              width={64}
              height={64}
              className="rounded-full aspect-square object-cover"
            />
            <div className="text-left">
              <p className="font-bold text-lg">{votedCandidate.name}</p>
              <div className="flex items-center gap-2 text-muted-foreground">
                {PartySymbol && <PartySymbol className="w-4 h-4" />}
                <span>{votedCandidate.party}</span>
              </div>
            </div>
          </div>
        )}
        <div className="text-xs text-muted-foreground space-y-1 font-code">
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
