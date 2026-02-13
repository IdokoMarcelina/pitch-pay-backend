import { STACKS_TESTNET } from '@stacks/network';
import {
    fetchCallReadOnlyFunction,
    bufferCV,
    cvToJSON,
} from '@stacks/transactions';
import * as crypto from 'crypto';

const network = STACKS_TESTNET;

const contractAddress =
    process.env.CONTRACT_ADDRESS ||
    'STMX4RANCST3JVGD5J0KEQ6D20ZCFWRF1EKXZ8ER';

const contractName = 'pitchpay_clar';

// ✅ Fix: coreApiUrl no longer exists on StacksNetwork in v7 — use direct URL
const STACKS_API_URL =
    process.env.STACKS_API_URL || 'https://api.testnet.hiro.so';

export class StacksService {
    /**
     * Generates a unique 32-byte hash for a pitch based on its content.
     */
    static generatePitchHash(content: string): string {
        return crypto.createHash('sha256').update(content).digest('hex');
    }

    /**
     * Checks if a pitch exists on-chain and returns its data.
     */
    static async getPitchOnChain(pitchIdHash: string) {
        try {
            const result = await fetchCallReadOnlyFunction({
                contractAddress,
                contractName,
                functionName: 'get-pitch',
                functionArgs: [bufferCV(Buffer.from(pitchIdHash, 'hex'))],
                network,
                senderAddress: contractAddress,
            });

            return cvToJSON(result).value;
        } catch (error) {
            console.error('Error calling read-only function:', error);
            return null;
        }
    }

    /**
     * Verifies a transaction on-chain via Stacks API.
     */
    static async verifyTransaction(txid: string) {
        try {
            // ✅ Fix: use STACKS_API_URL constant instead of network.coreApiUrl
            const response = await fetch(
                `${STACKS_API_URL}/extended/v1/tx/${txid}`
            );

            if (!response.ok) return null;

            const tx = await response.json();
            return tx;
        } catch (error) {
            console.error('Error verifying transaction:', error);
            return null;
        }
    }
}