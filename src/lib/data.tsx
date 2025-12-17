import type { Candidate, Voter, LedgerEntry, UnlockToken, SystemState, VoteCount } from './types';
import { Circle, Square, Triangle, Diamond } from 'lucide-react';
import { createHash } from 'crypto';
import React from 'react';

// --- INITIAL DATA ---

const initialCandidates: Candidate[] = [
  { id: 'c1', name: 'Aarav Sharma', party: 'Vikas Party', partySymbol: Circle, photoUrl: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=400&h=400&auto=format&fit=crop', photoHint: 'human portrait' },
  { id: 'c2', name: 'Priya Singh', party: 'Samriddhi Party', partySymbol: Square, photoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400&h=400&auto=format&fit=crop', photoHint: 'human portrait' },
  { id: 'c3', name: 'Rohan Gupta', party: 'Ekta Party', partySymbol: Triangle, photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&h=400&auto=format&fit=crop', photoHint: 'human portrait' },
  { id: 'c4', name: 'Anika Reddy', party: 'Nyay Party', partySymbol: Diamond, photoUrl: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=400&h=400&auto=format&fit=crop', photoHint: 'human portrait' },
];

const initialAadhaarNumbers = [
  '123456789012',
  '210987654321',
  '345678901234',
  '456789012345',
  '567890123456',
  '678901234567',
  '789012345678',
  '890123456789',
  '987654321098',
  '876543210987',
  '765432109876',
  '654321098765',
];

const hashAadhaar = (aadhaar: string) => createHash('sha256').update(aadhaar).digest('hex');

const initialVoters: Voter[] = initialAadhaarNumbers.map((aadhaar) => ({
  token: hashAadhaar(aadhaar),
  has_voted: false, 
}));

// Mark some as voted, but ensure 123456789012 is NOT voted.
const votedIndexes = [2, 3, 4, 6, 8, 10];
votedIndexes.forEach(i => {
  if (initialVoters[i]) {
    initialVoters[i].has_voted = true;
  }
})


// --- IN-MEMORY DATABASE ---

let candidates: Candidate[] = [...initialCandidates];
let voters: Voter[] = [...initialVoters];

const createLedgerEntry = (voterToken: string, candidateId: string, timestamp: number, previous_block_hash: string | null, id: number): LedgerEntry => {
    const voteData = {
        token: voterToken,
        candidate_id: candidateId,
        timestamp: timestamp,
        previous_block_hash: previous_block_hash,
    };
    const block_hash = createHash('sha256').update(JSON.stringify(voteData)).digest('hex');
    return { id, ...voteData, block_hash };
};

const generateInitialLedger = (): LedgerEntry[] => {
    const ledger: LedgerEntry[] = [];
    const votedTokens = initialVoters.filter(v => v.has_voted).map(v => v.token);
    
    let lastHash: string | null = null;

    votedTokens.forEach((token, index) => {
        const candidateId = initialCandidates[index % initialCandidates.length].id;
        const timestamp = Date.now() - (votedTokens.length - index) * 60000 * (Math.random() * 2 + 1); // Space out votes
        const entry = createLedgerEntry(token, candidateId, timestamp, lastHash, index + 1);
        ledger.push(entry);
        lastHash = entry.block_hash;
    });

    return ledger;
}

const initialLedger: LedgerEntry[] = generateInitialLedger();


let ledger: LedgerEntry[] = [...initialLedger];
let unlockTokens: UnlockToken[] = [];
let systemState: SystemState = { systemPaused: false };
let recentVoteTimestamps: number[] = initialLedger.map(e => e.timestamp);


// --- DATA ACCESS FUNCTIONS ---

// Candidates
export const getCandidates = async (): Promise<Omit<Candidate, 'partySymbol' | 'photoUrl'| 'photoHint'>[]> => {
  // We need to remove the partySymbol and photoUrl components because they cannot be serialized
  const serializableCandidates = candidates.map(({ partySymbol, photoUrl, photoHint, ...rest }) => rest);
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

export const getVoters = async (): Promise<Voter[]> => {
  return Promise.resolve([...voters]);
};

export const markVoterAsVoted = async (token: string): Promise<void> => {
    const voter = voters.find(v => v.token === token);
    if (voter) {
        voter.has_voted = true;
    }
    return Promise.resolve();
};

// Ledger (Blockchain)
export const getLedger = async (): Promise<LedgerEntry[]> => {
  return Promise.resolve(ledger);
}

export const addVoteToLedger = async (voterToken: string, candidateId: string): Promise<LedgerEntry> => {
  const previousBlockHash = ledger.length > 0 ? ledger[ledger.length - 1].block_hash : null;
  const newLedgerEntry = createLedgerEntry(voterToken, candidateId, Date.now(), previousBlockHash, ledger.length + 1);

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
