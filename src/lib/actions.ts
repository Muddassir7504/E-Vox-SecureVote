
'use server';

import { createHash } from 'crypto';
import {
  getVoterByToken,
  createUnlockToken,
  validateAndUseUnlockToken,
  getSystemState,
  addVoteToLedger,
  markVoterAsVoted,
  getRecentVoteCount,
  setSystemPaused,
} from './data';
import { aadhaarVerificationFeedback } from '@/ai/flows/aadhaar-verification-feedback';
import { checkVotingSpeed } from '@/ai/flows/malpractice-detection';
import { revalidatePath } from 'next/cache';

const hashAadhaar = (aadhaar: string) => createHash('sha256').update(aadhaar).digest('hex');

export async function verifyAadhaarAction(aadhaarNumber: string) {
  try {
    // 1. Basic format validation
    if (!/^\d{12}$/.test(aadhaarNumber)) {
      return { success: false, message: 'Invalid Aadhaar number format. Please enter 12 digits.' };
    }

    // --- DEMO BYPASS ---
    // For demonstration purposes, we will treat any valid 12-digit number
    // as a new, eligible voter and bypass the database lookup.
    
    console.log(`[DEMO MODE] Bypassing real verification for Aadhaar: ${aadhaarNumber}`);

    const voterToken = hashAadhaar(aadhaarNumber);

    // In a real app, you would save this to the DB, but for demo we just generate it.
    const unlockToken = createHash('sha256').update(`${voterToken}${Date.now()}${Math.random()}`).digest('hex');

    return {
      success: true,
      message: 'Verification successful! Kiosk unlocked.',
      unlockToken: unlockToken,
      voterToken: voterToken,
    };
    
  } catch (error) {
    console.error('[verifyAadhaarAction Error]', error);
    return { success: false, message: 'A critical server error occurred during verification.' };
  }
}

export async function validateUnlockTokenAction(unlockToken: string, voterToken: string) {
  try {
    // --- DEMO BYPASS ---
    // For the demo, we will accept any non-empty tokens as valid to ensure
    // the user can always proceed from the admin page to the vote page.
    if (unlockToken && voterToken) {
      console.log('[DEMO MODE] Bypassing unlock token validation.');
      return { success: true };
    }

    // The code below is kept for completeness but is bypassed in demo mode.
    const isValid = await validateAndUseUnlockToken(unlockToken, voterToken);
    if (!isValid) {
      return { success: false, message: 'Invalid or expired session token.' };
    }
    return { success: true };
  } catch (error) {
    console.error('[validateUnlockTokenAction Error]', error);
    return { success: false, message: 'A critical server error occurred during token validation.' };
  }
}

export async function castVoteAction(voterToken: string, candidateId: string) {
  try {
    // --- DEMO BYPASS ---
    // This action will now optimistically record the vote and bypass all complex checks
    // to ensure the demo flow completes without error.

    console.log(`[DEMO MODE] Bypassing vote validation for voterToken: ${voterToken}`);

    // 1. Mark voter as voted (this will create them if they don't exist)
    await markVoterAsVoted(voterToken);

    // 2. Record the vote in the ledger
    const ledgerEntry = await addVoteToLedger(voterToken, candidateId);

    // 3. Revalidate paths to update dashboards
    revalidatePath('/dashboard');
    revalidatePath('/admin');
    revalidatePath('/api/votes');
    revalidatePath('/api/ledger');

    // 4. Return success
    return { success: true, message: 'Vote cast successfully!', receipt: ledgerEntry };

  } catch(error) {
    console.error('[castVoteAction Error]', error);
    // This error should ideally not be hit with the bypass, but is kept as a fallback.
    return { success: false, message: 'A critical server error occurred while casting the vote.' };
  }
}
