import request from 'supertest';
import { Application } from 'express';
import { createApp } from '../../app';
import { UserService } from '../../services/UserService';
import mongoose from 'mongoose';

jest.mock('../../services/UserService');

describe('User Routes Integration Tests', () => {
  let app: Application;
  let mockUserService: jest.Mocked<UserService>;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    app = createApp();
    mockUserService = UserService.prototype as jest.Mocked<UserService>;
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllMocks();
    consoleErrorSpy.mockRestore();
  });

  describe('POST /api/users/register', () => {
    const validUser = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    };

    it('should register a new user successfully', async () => {
      const mockResponse = {
        user: {
          id: new mongoose.Types.ObjectId().toString(),
          name: 'John Doe',
          email: 'john@example.com',
          createdAt: new Date(),
        },
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      };

      mockUserService.register.mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/api/users/register')
        .send(validUser);

      expect(response.status).toBe(201);
      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user).toHaveProperty('name', 'John Doe');
      expect(response.body.data.user).toHaveProperty('email', 'john@example.com');
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    it('should return 400 when name is missing', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({
          email: 'john@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });

    it('should return 400 when email is invalid', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({
          name: 'John Doe',
          email: 'invalid-email',
          password: 'password123',
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });

    it('should return 400 when password is too short', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          password: '123',
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });

    it('should return 400 when email already exists', async () => {
      const { AppError } = await import('../../middlewares/errorHandler');
      const error = new AppError(400, 'Email already registered');
      mockUserService.register.mockRejectedValue(error);

      const response = await request(app)
        .post('/api/users/register')
        .send(validUser);

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });
  });

  describe('POST /api/users/login', () => {
    const validCredentials = {
      email: 'john@example.com',
      password: 'password123',
    };

    it('should login successfully with valid credentials', async () => {
      const mockResponse = {
        user: {
          id: new mongoose.Types.ObjectId().toString(),
          name: 'John Doe',
          email: 'john@example.com',
          createdAt: new Date(),
        },
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      };

      mockUserService.login.mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/api/users/login')
        .send(validCredentials);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.user).toHaveProperty('email', 'john@example.com');
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    it('should return 400 when email is missing', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          password: 'password123',
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });

    it('should return 400 when password is missing', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          email: 'john@example.com',
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });

    it('should return 401 with invalid credentials', async () => {
      const { AppError } = await import('../../middlewares/errorHandler');
      const error = new AppError(401, 'Invalid credentials');
      mockUserService.login.mockRejectedValue(error);

      const response = await request(app)
        .post('/api/users/login')
        .send({
          email: 'john@example.com',
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
      expect(response.body.status).toBe('error');
    });

    it('should return 404 when user not found', async () => {
      const { AppError } = await import('../../middlewares/errorHandler');
      const error = new AppError(404, 'User not found');
      mockUserService.login.mockRejectedValue(error);

      const response = await request(app)
        .post('/api/users/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe('error');
    });
  });
});
