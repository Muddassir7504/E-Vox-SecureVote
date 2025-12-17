import type { Candidate, Voter, LedgerEntry, UnlockToken, SystemState, VoteCount } from './types';
import { Circle, Square, Triangle, Diamond } from 'lucide-react';
import { createHash } from 'crypto';
import React from 'react';
import { cn } from './utils';

// --- SHAPE COMPONENTS ---
const Shape1: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn("w-full h-full bg-red-500", className)} />
);
const Shape2: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn("w-full h-full bg-blue-500", className)} />
);
const Shape3: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn("w-full h-full bg-green-500", className)} />
);
const Shape4: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn("w-full h-full bg-yellow-500", className)} />
);


// --- INITIAL DATA ---

const initialCandidates: Candidate[] = [
  { id: 'c1', name: 'Aarav Sharma', party: 'Vikas Party', partySymbol: Circle, photoUrl: Shape1, photoHint: "red square" },
  { id: 'c2', name: 'Priya Singh', party: 'Samriddhi Party', partySymbol: Square, photoUrl: Shape2, photoHint: "blue square" },
  { id: 'c3', name: 'Rohan Gupta', party: 'Ekta Party', partySymbol: Triangle, photoUrl: Shape3, photoHint: "green square" },
  { id: 'c4', name: 'Anika Reddy', party: 'Nyay Party', partySymbol: Diamond, photoUrl: Shape4, photoHint: "yellow square" },
];

const initialAadhaarNumbers = [
  '123456789012',
  '210987654321',
  '345678901234', // This one will be marked as already voted
  '45678-9012345',
  '567890123456',
  '678901234567',
  '789012345678',
  '890123456789',
];

const hashAadhaar = (aadhaar: string) => createHash('sha256').update(aadhaar).digest('hex');

const initialVoters: Voter[] = initialAadhaarNumbers.map(aadhaar => ({
  token: hashAadhaar(aadhaar),
  has_voted: aadhaar === '345678901234',
}));


// --- IN-MEMORY DATABASE ---

let candidates: Candidate[] = [...initialCandidates];
let voters: Voter[] = [...initialVoters];
let ledger: LedgerEntry[] = [];
let unlockTokens: UnlockToken[] = [];
let systemState: SystemState = { systemPaused: false };
let recentVoteTimestamps: number[] = [];


// --- DATA ACCESS FUNCTIONS ---

// Candidates
export const getCandidates = async (): Promise<Omit<Candidate, 'partySymbol' | 'photoUrl'>[]> => {
  // We need to remove the partySymbol and photoUrl components because they cannot be serialized
  const serializableCandidates = candidates.map(({ partySymbol, photoUrl, ...rest }) => rest);
  return Promise.resolve(serializableCandidates);
};

// Voters
export const getVoterByToken = async (token: string): Promise<Voter | undefined> => {
  const voter = voters.find(v => v.token === token);
  if (voter) {
    // Return a copy to avoid mutation issues in server components
    return Promise.resolve({ ...voter });
  }
  return Promise.resolve(undefined);
};

export const markVoterAsVoted = async (token: string): Promise<void> => {
    const voter = await getVoterByToken(token);
    if (voter) {
        const originalVoter = voters.find(v => v.token === token);
        if (originalVoter) {
          originalVoter.has_voted = true;
        }
    }
    return Promise.resolve();
};

// Ledger (Blockchain)
export const getLedger = async (): Promise<LedgerEntry[]> => {
  return Promise.resolve(ledger);
}

export const addVoteToLedger = async (voterToken: string, candidateId: string): Promise<LedgerEntry> => {
  const previousBlockHash = ledger.length > 0 ? ledger[ledger.length - 1].block_hash : null;
  const newVoteData = {
      token: voterToken,
      candidate_id: candidateId,
      timestamp: Date.now(),
      previous_block_hash: previousBlockHash,
  };
  const blockHash = createHash('sha256').update(JSON.stringify(newVoteData)).digest('hex');
  
  const newLedgerEntry: LedgerEntry = {
    id: ledger.length + 1,
    ...newVoteData,
    block_hash: blockHash
  };

  ledger.push(newLedgerEntry);
  recentVoteTimestamps.push(newLedgerEntry.timestamp);

  return Promise.resolve(newLedgerEntry);
};

export const getVoteCounts = async (): Promise<VoteCount> => {
  const counts: VoteCount = {};
  initialCandidates.forEach(c => counts[c.id] = 0);
  
  for (const entry of ledger) {
    if (counts[entry.candidate_id] !== undefined) {
      counts[entry.candidate_id]++;
    }
  }
  return Promise.resolve(counts);
}

// System State
export const getSystemState = async (): Promise<SystemState> => {
  return Promise.resolve(systemState);
};

export const setSystemPaused = async (isPaused: boolean): Promise<void> => {
  systemState.systemPaused = isPaused;
  return Promise.resolve();
};

export const getRecentVoteCount = (seconds: number): number => {
    const now = Date.now();
    const threshold = now - seconds * 1000;
    recentVoteTimestamps = recentVoteTimestamps.filter(ts => ts > threshold);
    return recentVoteTimestamps.length;
}

// Unlock Tokens
export const createUnlockToken = async (voterToken: string): Promise<UnlockToken> => {
    const token = createHash('sha256').update(`${voterToken}${Date.now()}${Math.random()}`).digest('hex');
    const newUnlockToken: UnlockToken = {
        token,
        voterToken,
        expires: Date.now() + 5 * 60 * 1000, // 5 minutes expiry
        used: false,
    };
    unlockTokens.push(newUnlockToken);
    return Promise.resolve(newUnlockToken);
};

export const validateAndUseUnlockToken = async (token: string, voterToken: string): Promise<boolean> => {
    const foundToken = unlockTokens.find(ut => ut.token === token && ut.voterToken === voterToken);
    if (!foundToken) return false;
    if (foundToken.used) return false;
    if (foundToken.expires < Date.now()) return false;

    foundToken.used = true;
    return true;
};

// This function is not async, it's a helper to get client-side data
export const getClientCandidates = (): Candidate[] => {
    return initialCandidates;
}
