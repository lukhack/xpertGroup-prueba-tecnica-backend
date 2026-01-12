import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { registerValidation, loginValidation } from '../middlewares/validators';

const router = Router();
const userController = new UserController();

router.post('/register', registerValidation, userController.register);

router.post('/login', loginValidation, userController.login);

export default router;
