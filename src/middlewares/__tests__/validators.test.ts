import { Request, Response } from 'express';

// Mock express-validator BEFORE importing validators
jest.mock('express-validator', () => ({
  body: jest.fn(() => ({
    trim: jest.fn().mockReturnThis(),
    notEmpty: jest.fn().mockReturnThis(),
    isLength: jest.fn().mockReturnThis(),
    withMessage: jest.fn().mockReturnThis(),
    isEmail: jest.fn().mockReturnThis(),
    normalizeEmail: jest.fn().mockReturnThis(),
  })),
  query: jest.fn(() => ({
    trim: jest.fn().mockReturnThis(),
    notEmpty: jest.fn().mockReturnThis(),
    isLength: jest.fn().mockReturnThis(),
    withMessage: jest.fn().mockReturnThis(),
    optional: jest.fn().mockReturnThis(),
  })),
  param: jest.fn(() => ({
    trim: jest.fn().mockReturnThis(),
    notEmpty: jest.fn().mockReturnThis(),
    withMessage: jest.fn().mockReturnThis(),
  })),
  validationResult: jest.fn(),
}));

import { validationResult } from 'express-validator';
import { handleValidationErrors } from '../validators';
import { AppError } from '../errorHandler';

describe('Validators Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: jest.Mock;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {};
    mockNext = jest.fn();
  });

  describe('handleValidationErrors', () => {
    it('should call next() when there are no validation errors', () => {
      (validationResult as unknown as jest.Mock).mockReturnValue({
        isEmpty: () => true,
        array: () => [],
      });

      handleValidationErrors(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should throw AppError when validation errors exist', () => {
      const mockErrors = [
        { msg: 'Email is required' },
        { msg: 'Password is required' },
      ];

      (validationResult as unknown as jest.Mock).mockReturnValue({
        isEmpty: () => false,
        array: () => mockErrors,
      });

      expect(() => {
        handleValidationErrors(mockRequest as Request, mockResponse as Response, mockNext);
      }).toThrow(AppError);

      expect(() => {
        handleValidationErrors(mockRequest as Request, mockResponse as Response, mockNext);
      }).toThrow('Email is required, Password is required');
    });
  });
});
