import { Request, Response } from 'express';
import Pitch from '../models/Pitch';
import { X402Service } from '../services/x402.service';
// ✅ Fix: removed unused StacksService import

const CONTRACT_ADDRESS =
    process.env.CONTRACT_ADDRESS ||
    'STMX4RANCST3JVGD5J0KEQ6D20ZCFWRF1EKXZ8ER';

export class PitchController {
    static async createPitch(req: Request, res: Response) {
        try {
            const { title, description, website, founder } = req.body;

            if (!title || !description || !website || !founder) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            return await X402Service.handlePitchPaymentRequired(req, res, {
                title,
                description,
                website,
                founder,
            });
        } catch (error) {
            console.error('Error in createPitch:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async verifyPitch(req: Request, res: Response) {
        try {
            const id = req.params.id as string;
            const { txid } = req.body;

            if (!txid) {
                return res.status(400).json({ error: 'Missing TXID' });
            }

            const verifiedPitch = await X402Service.verifyPayment(id, txid);

            if (verifiedPitch) {
                res.json({ message: 'Payment verified', pitch: verifiedPitch });
            } else {
                res.status(400).json({
                    error: 'Payment verification failed or pending',
                });
            }
        } catch (error) {
            console.error('Error in verifyPitch:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getPitches(req: Request, res: Response) {
        try {
            const pitches = await Pitch.find({ status: 'PAID' }).sort({
                isBoosted: -1,
                createdAt: -1,
            });
            res.json(pitches);
        } catch (error) {
            console.error('Error in getPitches:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async boostPitch(req: Request, res: Response) {
        try {
            const id = req.params.id as string;
            const pitch = await Pitch.findById(id);

            if (!pitch) {
                return res.status(404).json({ error: 'Pitch not found' });
            }

            return res.status(402).json({
                status: 402,
                message: 'Boost Payment Required',
                payment_details: {
                    type: 'stacks',
                    amount: 10000000, // 10 STX
                    contract_call: {
                        // ✅ Fix: consistent with x402.service contract format
                        contract: `${CONTRACT_ADDRESS}.pitchpay_clar`,
                        function: 'pay-for-boost',
                        args: [`0x${pitch.pitchIdHash}`],
                    },
                },
            });
        } catch (error) {
            console.error('Error in boostPitch:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}