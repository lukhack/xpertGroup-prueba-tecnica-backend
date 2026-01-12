import { Router } from 'express';
import { BreedController } from '../controllers/BreedController';
import { breedIdValidation, searchQueryValidation } from '../middlewares/validators';

const router = Router();
const breedController = new BreedController();

router.get('/', breedController.getAllBreeds);

router.get('/search', searchQueryValidation, breedController.searchBreeds);

router.get('/:breed_id', breedIdValidation, breedController.getBreedById);

export default router;
