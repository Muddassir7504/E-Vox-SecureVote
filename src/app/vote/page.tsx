'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { validateUnlockTokenAction, castVoteAction } from '@/lib/actions';
import { getCandidates } from '@/lib/data';
import type { Candidate, LedgerEntry } from '@/lib/types';
import CandidateCard from './components/candidate-card';
import Vvpat from './components/vvpat';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, Loader2, ServerCrash, ShieldAlert } from 'lucide-react';
import { getSystemState } from '@/lib/data'; // Note: this is a server function, can't be called directly

function VotePageContent() {
  const searchParams = useSearchParams();
  const [kioskState, setKioskState] = useState<'locked' | 'validating' | 'unlocked' | 'voted' | 'error' | 'paused'>('validating');
  const [errorMessage, setErrorMessage] = useState('An unknown error occurred.');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [voterToken, setVoterToken] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<LedgerEntry | null>(null);
  const [systemPaused, setSystemPaused] = useState(false);

  useEffect(() => {
    const checkSystemStatus = async () => {
      // In a real app this would be a fetch to an API route
      // For now we assume system is not paused initially. The castVote action will check for real.
    };
    checkSystemStatus();

    const unlockToken = searchParams.get('unlock_token');
    const vt = searchParams.get('voter_token');

    if (!unlockToken || !vt) {
      setKioskState('locked');
      return;
    }

    setVoterToken(vt);

    const validateToken = async () => {
      const result = await validateUnlockTokenAction(unlockToken, vt);
      if (result.success) {
        const fetchedCandidates = await getCandidates();
        setCandidates(fetchedCandidates);
        setKioskState('unlocked');
      } else {
        setErrorMessage('Invalid or expired session. Please get verified again.');
        setKioskState('error');
      }
    };

    validateToken();
  }, [searchParams]);

  const handleVote = async (candidateId: string) => {
    if (!voterToken) return;

    try {
      const result = await castVoteAction(voterToken, candidateId);
      if (result.success && result.receipt) {
        setReceipt(result.receipt);
        setKioskState('voted');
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
          <div className="flex flex-col items-center gap-4 text-muted-foreground">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-lg">Validating session...</p>
          </div>
        );
      case 'unlocked':
        return (
          <>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold font-headline">Cast Your Vote</h1>
              <p className="text-muted-foreground">Long-press (hold for 2 seconds) on your chosen candidate.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {candidates.map(candidate => (
                <CandidateCard key={candidate.id} candidate={candidate} onVote={handleVote} />
              ))}
            </div>
          </>
        );
      case 'voted':
        return receipt && <Vvpat receipt={receipt} candidates={candidates} />;
      case 'paused':
        return (
          <Card className="w-full max-w-lg text-center">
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
          <Card className="w-full max-w-lg text-center">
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
          <Card className="w-full max-w-lg text-center">
            <CardHeader>
              <div className="flex justify-center mb-4"><Lock className="w-16 h-16 text-primary" /></div>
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
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
        {renderContent()}
      </main>
    </div>
  );
}


export default function VotePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VotePageContent />
        </Suspense>
    )
}
