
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
    if (!/^\d{12}$/.test(aadhaarNumber)) {
      return { success: false, message: 'Invalid Aadhaar number format. Please enter 12 digits.' };
    }

    const voterToken = hashAadhaar(aadhaarNumber);
    const voter = await getVoterByToken(voterToken);

    const isValid = !!voter;
    const hasVoted = voter?.has_voted || false;

    const aiFeedback = await aadhaarVerificationFeedback({
      aadhaarNumber,
      isValid,
      hasVoted,
    });

    if (isValid && !hasVoted) {
      const unlockToken = await createUnlockToken(voterToken);
      return {
        success: true,
        message: aiFeedback.feedbackMessage,
        unlockToken: unlockToken.token,
        voterToken: unlockToken.voterToken,
      };
    } else {
      return { success: false, message: aiFeedback.feedbackMessage };
    }
  } catch (error) {
    console.error('[verifyAadhaarAction Error]', error);
    return { success: false, message: 'A critical server error occurred during verification.' };
  }
}

export async function validateUnlockTokenAction(unlockToken: string, voterToken: string) {
  try {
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
    // 1. Check system status
    const systemState = await getSystemState();
    if (systemState.systemPaused) {
      return { success: false, message: 'System is temporarily paused due to unusual activity. Please try again later.' };
    }
    
    // 2. Check voter status
    const voter = await getVoterByToken(voterToken);
    if (!voter || voter.has_voted) {
      return { success: false, message: 'Invalid voter or vote already cast.' };
    }

    // 3. Agentic AI Guard: Malpractice detection
    const votesInLast60s = getRecentVoteCount(60);
    const malpracticeCheck = await checkVotingSpeed({ votesPerSource: votesInLast60s + 1 });

    if (malpracticeCheck.systemPaused) {
      await setSystemPaused(true);
      // In a real system, you might want to log this event extensively.
      console.warn('Malpractice detected! System paused.');
      revalidatePath('/admin'); // Revalidate to show new system status
      revalidatePath('/api/status');
      return { success: false, message: 'System is temporarily paused due to high voting frequency. Please contact an official.' };
    }

    // 4. Record the vote (blockchain simulator)
    const ledgerEntry = await addVoteToLedger(voterToken, candidateId);

    // 5. Mark voter as voted
    await markVoterAsVoted(voterToken);

    // 6. Revalidate paths to update dashboards in real-time
    revalidatePath('/dashboard');
    revalidatePath('/admin');
    revalidatePath('/api/votes');
    revalidatePath('/api/ledger');

    return { success: true, message: 'Vote cast successfully!', receipt: ledgerEntry };
  } catch(error) {
    console.error('[castVoteAction Error]', error);
    return { success: false, message: 'A critical server error occurred while casting the vote.' };
  }
}
