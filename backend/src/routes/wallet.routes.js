import { Router } from 'express';
import { getWallet, topUp, getTransactions } from '../controllers/wallet.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

// Protect all wallet routes
router.use(protect);

router.get('/', getWallet);
router.post('/topup', topUp);
router.get('/transactions', getTransactions);

export default router;
