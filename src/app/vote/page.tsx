
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { validateUnlockTokenAction, castVoteAction } from '@/lib/actions';
import type { Candidate, LedgerEntry } from '@/lib/types';
import CandidateCard from './components/candidate-card';
import Vvpat from './components/vvpat';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, Loader2, ServerCrash, ShieldAlert } from 'lucide-react';

function VotePageContent() {
  const searchParams = useSearchParams();
  const [kioskState, setKioskState] = useState<'locked' | 'validating' | 'unlocked' | 'voted' | 'error' | 'paused'>('validating');
  const [errorMessage, setErrorMessage] = useState('An unknown error occurred.');
  const [voterToken, setVoterToken] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<LedgerEntry | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const res = await fetch('/api/candidates');
        if (!res.ok) {
          throw new Error('Failed to fetch candidates');
        }
        const data = await res.json();
        setCandidates(data);
      } catch (error) {
        console.error(error);
        setErrorMessage('Could not load candidate information.');
        setKioskState('error');
      }
    };
    fetchCandidates();
  }, []);

  useEffect(() => {
    const unlockToken = searchParams.get('unlock_token');
    const vt = searchParams.get('voter_token');

    if (!unlockToken || !vt) {
      setKioskState('locked');
      return;
    }

    const validateToken = async () => {
      setVoterToken(vt);
      const result = await validateUnlockTokenAction(unlockToken, vt);
      if (result.success) {
        setKioskState('unlocked');
      } else {
        setErrorMessage(result.message || 'Invalid or expired session. Please get verified again.');
        setKioskState('error');
      }
    };

    validateToken();
  }, [searchParams]);

  const handleVote = async (candidateId: string) => {
    if (!voterToken) return;
    
    // Optimistically move to voted state
    setKioskState('voted');
    
    try {
      const result = await castVoteAction(voterToken, candidateId);
      if (result.success && result.receipt) {
        setReceipt(result.receipt);
      } else {
        setErrorMessage(result.message || 'Failed to cast vote.');
        if (result.message?.includes('paused')) {
          setKioskState('paused');
        } else {
          setKioskState('error');
        }
      }
    } catch (e) {
      setErrorMessage('A server error occurred while casting your vote.');
      setKioskState('error');
    }
  };

  const renderContent = () => {
    switch (kioskState) {
      case 'validating':
        return (
          <div className="flex flex-col items-center gap-4 text-muted-foreground animate-in fade-in-50 duration-500">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-lg">Validating session...</p>
          </div>
        );
      case 'unlocked':
        if (candidates.length === 0) {
            return (
                 <div className="flex flex-col items-center gap-4 text-muted-foreground animate-in fade-in-50 duration-500">
                    <Loader2 className="w-12 h-12 animate-spin" />
                    <p className="text-lg">Loading candidates...</p>
                </div>
            )
        }
        return (
          <div className="w-full animate-in fade-in-50 duration-500">
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold font-headline">Cast Your Vote</h1>
              <p className="text-muted-foreground mt-2">Press and hold for 1.5 seconds on your chosen candidate.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 w-full max-w-4xl mx-auto">
              {candidates.map(candidate => (
                <CandidateCard key={candidate.id} candidate={candidate} onVote={handleVote} />
              ))}
            </div>
          </div>
        );
      case 'voted':
        // Show a temporary loading state for the receipt
        if (!receipt) {
            return (
                 <div className="flex flex-col items-center gap-4 text-muted-foreground animate-in fade-in-50 duration-500">
                    <Loader2 className="w-12 h-12 animate-spin text-accent" />
                    <p className="text-lg">Recording vote securely...</p>
                </div>
            )
        }
        return <Vvpat receipt={receipt} candidates={candidates} />;
      case 'paused':
        return (
          <Card className="w-full max-w-lg text-center bg-destructive/10 border-destructive/30 animate-in fade-in-50 duration-500">
            <CardHeader>
              <div className="flex justify-center mb-4"><ShieldAlert className="w-16 h-16 text-destructive" /></div>
              <CardTitle className="font-headline text-2xl">System Temporarily Paused</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{errorMessage}</p>
              <p className="text-muted-foreground mt-2">Please contact a polling official for assistance.</p>
            </CardContent>
          </Card>
        );
      case 'error':
        return (
          <Card className="w-full max-w-lg text-center bg-destructive/10 border-destructive/30 animate-in fade-in-50 duration-500">
            <CardHeader>
              <div className="flex justify-center mb-4"><ServerCrash className="w-16 h-16 text-destructive" /></div>
              <CardTitle className="font-headline text-2xl">Session Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{errorMessage}</p>
            </CardContent>
          </Card>
        );
      case 'locked':
      default:
        return (
          <Card className="w-full max-w-lg text-center bg-card/50 backdrop-blur-sm border-border/20 animate-in fade-in-50 duration-500">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-primary/10 rounded-full border-2 border-primary/20">
                    <Lock className="w-16 h-16 text-primary" />
                </div>
              </div>
              <CardTitle className="font-headline text-2xl">Voting Kiosk Locked</CardTitle>
              <CardDescription>
                This kiosk must be unlocked by a polling officer from the validation desk.
              </CardDescription>
            </CardHeader>
          </Card>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
        {renderContent()}
      </main>
    </div>
  );
}


export default function VotePage() {
    return (
        <Suspense fallback={<div className="flex h-screen w-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>}>
            <VotePageContent />
        </Suspense>
    )
}
