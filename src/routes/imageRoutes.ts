import { Router } from 'express';
import { ImageController } from '../controllers/ImageController';
import { imagesByBreedValidation } from '../middlewares/validators';

const router = Router();
const imageController = new ImageController();

router.get('/imagesbybreedid', imagesByBreedValidation, imageController.getImagesByBreedId);

export default router;
