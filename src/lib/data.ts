
import type { Candidate, Voter, LedgerEntry, UnlockToken, SystemState, VoteCount } from './types';
import { createHash } from 'crypto';

// --- IN-MEMORY DATABASE ---
// This is a simplified in-memory "database" for demonstration purposes.
// In a real application, this would be a connection to a real database like Firestore or PostgreSQL.

const DB: {
  candidates: Candidate[];
  voters: Voter[];
  ledger: LedgerEntry[];
  unlockTokens: UnlockToken[];
  systemState: SystemState;
  recentVoteTimestamps: number[];
} = {
  candidates: [],
  voters: [],
  ledger: [],
  unlockTokens: [],
  systemState: { systemPaused: false },
  recentVoteTimestamps: [],
};


// --- INITIALIZATION LOGIC ---

const initializeDatabase = () => {
  // Hash function for Aadhaar numbers
  const hashAadhaar = (aadhaar: string) => createHash('sha256').update(aadhaar).digest('hex');

  // 1. Define initial candidates
  DB.candidates = [
    { id: 'c1', name: 'Aarav Sharma', party: 'Vikas Party', partySymbol: 'Circle', photoUrl: 'https://picsum.photos/seed/c1/400/400', photoHint: 'man portrait' },
    { id: 'c2', name: 'Priya Singh', party: 'Samriddhi Party', partySymbol: 'Square', photoUrl: 'https://picsum.photos/seed/c2/400/400', photoHint: 'woman portrait' },
    { id: 'c3', name: 'Rohan Gupta', party: 'Ekta Party', partySymbol: 'Triangle', photoUrl: 'https://picsum.photos/seed/c3/400/400', photoHint: 'person portrait' },
    { id: 'c4', name: 'Anika Reddy', party: 'Nyay Party', partySymbol: 'Diamond', photoUrl: 'https://picsum.photos/seed/c4/400/400', photoHint: 'female portrait' },
  ];
  
  // 2. Define all raw Aadhaar numbers
  const allAadhaarNumbers = [
    // Demo users (will have has_voted: false)
    '123456789012', 
    '111122223333', 
    '444455556666',
    // Pre-voted users (will have has_voted: true)
    '210987654321', '345678901234', '456789012345',
    '567890123456', '678901234567', '789012345678', '890123456789',
    '987654321098', '876543210987', '765432109876', '654321098765',
  ];
  const demoAadhaarNumbers = new Set(['123456789012', '111122223333', '444455556666']);

  // 3. Create the initial voter list
  DB.voters = allAadhaarNumbers.map(aadhaar => {
    return {
      token: hashAadhaar(aadhaar),
      has_voted: !demoAadhaarNumbers.has(aadhaar), 
    };
  });

  // 4. Create initial ledger entries ONLY for the pre-voted users
  const createLedgerEntry = (voterToken: string, candidateId: string, timestamp: number, previous_block_hash: string | null, id: number): LedgerEntry => {
    const voteData = { token: voterToken, candidate_id: candidateId, timestamp, previous_block_hash };
    const block_hash = createHash('sha256').update(JSON.stringify(voteData)).digest('hex');
    return { id, ...voteData, block_hash };
  };

  const votedVoters = DB.voters.filter(v => v.has_voted);
  let lastHash: string | null = null;
  
  DB.ledger = votedVoters.map((voter, index) => {
    const candidateId = DB.candidates[index % DB.candidates.length].id;
    // Spread out initial votes over the last few hours
    const timestamp = Date.now() - (votedVoters.length - index) * 60000 * (Math.random() * 5 + 5); 
    const entry = createLedgerEntry(voter.token, candidateId, timestamp, lastHash, index + 1);
    lastHash = entry.block_hash;
    return entry;
  });

  // 5. Initialize recent vote timestamps for malpractice detection
  DB.recentVoteTimestamps = DB.ledger.map(e => e.timestamp);
};

// Initialize the database only once on server start
if (DB.voters.length === 0) {
  initializeDatabase();
}


// --- DATA ACCESS FUNCTIONS ---

// Candidates
export const getCandidates = async (): Promise<Candidate[]> => {
  return Promise.resolve(JSON.parse(JSON.stringify(DB.candidates)));
};

// Voters
export const getVoterByToken = async (token: string): Promise<Voter | undefined> => {
  const voter = DB.voters.find(v => v.token === token);
  if (voter) {
    // Return a copy to avoid mutation issues
    return Promise.resolve({ ...voter });
  }
  return Promise.resolve(undefined);
};

export const getVoters = async (): Promise<Voter[]> => {
  return Promise.resolve(JSON.parse(JSON.stringify(DB.voters)));
};

export const markVoterAsVoted = async (token: string): Promise<void> => {
    const voter = DB.voters.find(v => v.token === token);
    if (voter) {
        voter.has_voted = true;
    }
    return Promise.resolve();
};

// Ledger (Blockchain)
export const getLedger = async (): Promise<LedgerEntry[]> => {
  return Promise.resolve(JSON.parse(JSON.stringify(DB.ledger)));
}

export const addVoteToLedger = async (voterToken: string, candidateId: string): Promise<LedgerEntry> => {
  const previousBlockHash = DB.ledger.length > 0 ? DB.ledger[DB.ledger.length - 1].block_hash : null;
  
  const createLedgerEntry = (voterToken: string, candidateId: string, timestamp: number, previous_block_hash: string | null, id: number): LedgerEntry => {
    const voteData = { token: voterToken, candidate_id: candidateId, timestamp, previous_block_hash };
    const block_hash = createHash('sha256').update(JSON.stringify(voteData)).digest('hex');
    return { id, ...voteData, block_hash };
  };

  const newLedgerEntry = createLedgerEntry(voterToken, candidateId, Date.now(), previousBlockHash, DB.ledger.length + 1);

  DB.ledger.push(newLedgerEntry);
  DB.recentVoteTimestamps.push(newLedgerEntry.timestamp);

  return Promise.resolve(newLedgerEntry);
};

export const getVoteCounts = async (): Promise<VoteCount> => {
  const counts: VoteCount = {};
  DB.candidates.forEach(c => counts[c.id] = 0);
  
  for (const entry of DB.ledger) {
    if (counts[entry.candidate_id] !== undefined) {
      counts[entry.candidate_id]++;
    }
  }
  return Promise.resolve(counts);
}

// System State
export const getSystemState = async (): Promise<SystemState> => {
  return Promise.resolve(JSON.parse(JSON.stringify(DB.systemState)));
};

export const setSystemPaused = async (isPaused: boolean): Promise<void> => {
  DB.systemState.systemPaused = isPaused;
  // In a real app, you might also want to set a timer to automatically unpause.
  return Promise.resolve();
};

export const getRecentVoteCount = (seconds: number): number => {
    const now = Date.now();
    const threshold = now - seconds * 1000;
    // Filter out old timestamps for efficiency
    DB.recentVoteTimestamps = DB.recentVoteTimestamps.filter(ts => ts >= threshold);
    return DB.recentVoteTimestamps.length;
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
    DB.unlockTokens.push(newUnlockToken);
    return Promise.resolve(newUnlockToken);
};

export const validateAndUseUnlockToken = async (token: string, voterToken: string): Promise<boolean> => {
    const foundToken = DB.unlockTokens.find(ut => ut.token === token && ut.voterToken === voterToken);
    if (!foundToken) return false;
    if (foundToken.used) return false;
    if (foundToken.expires < Date.now()) return false;

    foundToken.used = true;
    return true;
};
