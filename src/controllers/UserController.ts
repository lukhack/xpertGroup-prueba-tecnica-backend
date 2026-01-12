import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/UserService';
import { IUserService } from '../interfaces';
import { RegisterUserDTO, LoginUserDTO } from '../models/dtos/UserDTO';

export class UserController {
  private userService: IUserService;

  constructor(userService?: IUserService) {
    this.userService = userService || new UserService();
  }

  register = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userData: RegisterUserDTO = req.body;
      const result = await this.userService.register(userData);
      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const credentials: LoginUserDTO = req.body;
      const result = await this.userService.login(credentials);
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}
