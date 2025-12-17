# **App Name**: E-Vox SecureVote

## Core Features:

- Aadhaar Tokenization: Generates a SHA-256 hash from the Aadhaar number for voter anonymity and stores it with a 'has_voted' flag. NEVER stores the original Aadhaar number.
- Agentic AI Guard: Monitors voting speed and sets a 'system_paused' flag to 'True' if more than 5 votes occur per source within 60 seconds. This feature uses reasoning to decide when to take action.
- Blockchain Simulator: Creates a ledger table storing vote details (token, candidate_id, timestamp, block_hash). Includes the hash of the previous vote to ensure immutability.
- Validation Desk Interface: A clean UI for polling officers to verify Aadhaar numbers and unlock the voting kiosk for valid voters. Displays AI-driven 'Success' messages upon successful validation.
- Accessible Voting Kiosk: Designed for elderly/handicapped voters with a 'Simple Mode' featuring 4 large, high-contrast cards (Candidate Photo + Party Symbol) and a 'Long-Press' (2 seconds) interaction to vote.
- Silent Confirmation (VVPAT): Shows a 'Digital Receipt' after voting for 10 seconds before clearing the screen, offering a silent confirmation of the vote.
- Public Live Dashboard: A real-time, read-only dashboard displaying live vote counts per candidate using a bar chart (Chart.js) and a scrolling 'Security Log' that shows blocks being added to the ledger.

## Style Guidelines:

- Primary color: Deep Indigo (#3F51B5), conveying trust and authority.
- Background color: Very light Indigo (#E8EAF6), a desaturated tint of the primary color to establish the tone without distracting from the content.
- Accent color: Muted Cyan (#00BCD4) to draw the user's eye to interactive elements.
- Body and headline font: 'Inter', a sans-serif font known for its clean and modern design, ensuring readability and accessibility for all users.
- Code font: 'Source Code Pro' for displaying security logs and technical information clearly.
- Use clear and universally recognizable icons for vote confirmation, security alerts, and candidate representation.
- Emphasize large, high-contrast buttons and cards in the accessible voting kiosk, especially for elderly and handicapped voters.
- Implement subtle, non-distracting animations for vote confirmations and real-time dashboard updates to enhance user engagement without overwhelming the interface.