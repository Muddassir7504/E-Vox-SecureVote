import type { LucideProps } from "lucide-react";
import type { ForwardRefExoticComponent, RefAttributes, FC } from "react";

export type Candidate = {
  id: string;
  name: string;
  party: string;
  photoUrl: string;
  photoHint: string;
  partySymbol: string;
};

export type ClientCandidate = Candidate & {
  partySymbolComponent: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
};

export type Voter = {
  token: string;
  has_voted: boolean;
};

export type LedgerEntry = {
  id: number;
  token: string;
  candidate_id: string;
  timestamp: number;
  block_hash: string;
  previous_block_hash: string | null;
};

export type UnlockToken = {
  token: string;
  voterToken: string;
  expires: number;
  used: boolean;
};

export type SystemState = {
  systemPaused: boolean;
};

export type VoteCount = {
  [candidateId: string]: number;
};
