import { Request, Response } from 'express';
import { StacksService } from './stacks.service';
import Pitch from '../models/Pitch';

interface StacksTx {
    tx_status: string;
}

const CONTRACT_ADDRESS =
    process.env.CONTRACT_ADDRESS ||
    'STMX4RANCST3JVGD5J0KEQ6D20ZCFWRF1EKXZ8ER';

const CONTRACT_NAME = 'pitchpay_clar';

export class X402Service {
    /**
     * Handles the 402 Payment Required response for a new pitch.
     */
    static async handlePitchPaymentRequired(
        req: Request,
        res: Response,
        pitchData: any
    ) {
        const pitchIdHash = StacksService.generatePitchHash(
            JSON.stringify({ ...pitchData, timestamp: Date.now() })
        );

        // Save as PENDING in DB
        const pitch = new Pitch({
            ...pitchData,
            pitchIdHash,
            status: 'PENDING',
        });

        await pitch.save();

        return res.status(402).json({
            status: 402,
            message: 'Payment Required',
            payment_details: {
                type: 'stacks',
                amount: 5000000, // 5 STX
                memo: `pitch:${pitchIdHash.substring(0, 10)}`,
                contract_call: {
                    // ✅ Fix: corrected contract string concatenation
                    contract: `${CONTRACT_ADDRESS}.${CONTRACT_NAME}`,
                    function: 'pay-for-pitch',
                    args: [`0x${pitchIdHash}`],
                },
                internal_id: pitch._id,
            },
        });
    }

    /**
     * Verifies the payment for a pitch using its TXID.
     */
    static async verifyPayment(pitchId: string, txid: string) {
        const tx = (await StacksService.verifyTransaction(txid)) as StacksTx | null;

        if (tx && typeof tx.tx_status === 'string' && tx.tx_status === 'success') {
            const pitch = await Pitch.findById(pitchId);

            if (pitch) {
                pitch.status = 'PAID';
                pitch.txid = txid;
                await pitch.save();
                return pitch;
            }
        }

        return null;
    }
}