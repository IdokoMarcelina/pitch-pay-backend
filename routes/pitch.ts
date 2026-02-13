import { Router } from 'express';
import { PitchController } from '../controllers/pitch.controller';

const router = Router();

// Pitches
router.get('/pitches', PitchController.getPitches);
router.post('/pitches', PitchController.createPitch);
router.post('/pitches/:id/verify', PitchController.verifyPitch);
router.post('/pitches/:id/boost', PitchController.boostPitch);

export default router;
