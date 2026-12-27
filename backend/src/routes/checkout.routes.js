import { Router } from 'express';
import { checkout, getOrders, getOrder } from '../controllers/checkout.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);

router.post('/process', checkout);
router.get('/orders', getOrders);
router.get('/orders/:id', getOrder);

export default router;
