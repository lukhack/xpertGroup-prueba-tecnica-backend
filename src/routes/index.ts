import { Router } from 'express';
import breedRoutes from './breedRoutes';
import imageRoutes from './imageRoutes';
import userRoutes from './userRoutes';

const router = Router();

router.use('/breeds', breedRoutes);
router.use('/images', imageRoutes);
router.use('/users', userRoutes);

export default router;
