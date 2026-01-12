import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import {
  RegisterUserDTO,
  LoginUserDTO,
  UserResponseDTO,
  AuthResponseDTO,
} from '../models/dtos/UserDTO';
import { config } from '../config/environment';
import { AppError } from '../middlewares/errorHandler';
import { IUserService } from '../interfaces';

export class UserService implements IUserService {
  private readonly SALT_ROUNDS = 10;

  private mapToUserResponse(user: IUser): UserResponseDTO {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };
  }

  private generateToken(userId: string, email: string): string {
    return jwt.sign(
      { id: userId, email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn } as jwt.SignOptions
    );
  }

  async register(userData: RegisterUserDTO): Promise<AuthResponseDTO> {
    try {
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        throw new AppError(400, 'Email already registered');
      }

      const hashedPassword = await bcrypt.hash(userData.password, this.SALT_ROUNDS);

      const newUser = new User({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
      });

      await newUser.save();

      const userResponse = this.mapToUserResponse(newUser);
      const token = this.generateToken(userResponse.id, userResponse.email);

      return {
        user: userResponse,
        token,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      console.error('Error registering user:', error);
      throw new AppError(500, 'Failed to register user');
    }
  }

  async login(credentials: LoginUserDTO): Promise<AuthResponseDTO> {
    try {
      const user = await User.findOne({ email: credentials.email });
      if (!user) {
        throw new AppError(401, 'Invalid email or password');
      }

      const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
      if (!isPasswordValid) {
        throw new AppError(401, 'Invalid email or password');
      }

      const userResponse = this.mapToUserResponse(user);
      const token = this.generateToken(userResponse.id, userResponse.email);

      return {
        user: userResponse,
        token,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      console.error('Error logging in user:', error);
      throw new AppError(500, 'Failed to login');
    }
  }
}
