import {
  RegisterUserDTO,
  LoginUserDTO,
  AuthResponseDTO,
} from '../models/dtos/UserDTO';

export interface IUserService {
  register(userData: RegisterUserDTO): Promise<AuthResponseDTO>;
  login(credentials: LoginUserDTO): Promise<AuthResponseDTO>;
}
