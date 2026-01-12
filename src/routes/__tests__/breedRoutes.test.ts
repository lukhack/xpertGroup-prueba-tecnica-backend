import request from 'supertest';
import { Application } from 'express';
import { createApp } from '../../app';
import { CatApiService } from '../../services/CatApiService';

jest.mock('../../services/CatApiService');

describe('Breed Routes Integration Tests', () => {
  let app: Application;
  let mockCatApiService: jest.Mocked<CatApiService>;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    app = createApp();
    mockCatApiService = CatApiService.prototype as jest.Mocked<CatApiService>;
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllMocks();
    consoleErrorSpy.mockRestore();
  });

  describe('GET /api/breeds', () => {
    it('should return all breeds successfully', async () => {
      const mockBreeds = [
        {
          id: 'abys',
          name: 'Abyssinian',
          temperament: 'Active, Energetic',
          origin: 'Egypt',
          description: 'A cat breed',
          life_span: '14 - 15',
        },
        {
          id: 'beng',
          name: 'Bengal',
          temperament: 'Alert, Agile',
          origin: 'United States',
          description: 'Another cat breed',
          life_span: '12 - 15',
        },
      ];

      mockCatApiService.getAllBreeds.mockResolvedValue(mockBreeds);

      const response = await request(app).get('/api/breeds');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: 'success',
        data: mockBreeds,
      });
    });

    it('should handle errors when fetching breeds', async () => {
      const { AppError } = await import('../../middlewares/errorHandler');
      const error = new AppError(500, 'External API error');
      mockCatApiService.getAllBreeds.mockRejectedValue(error);

      const response = await request(app).get('/api/breeds');

      expect(response.status).toBe(500);
      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /api/breeds/:breed_id', () => {
    it('should return a specific breed by ID', async () => {
      const mockBreed = {
        id: 'abys',
        name: 'Abyssinian',
        temperament: 'Active, Energetic',
        origin: 'Egypt',
        description: 'A cat breed',
        life_span: '14 - 15',
      };

      mockCatApiService.getBreedById.mockResolvedValue(mockBreed);

      const response = await request(app).get('/api/breeds/abys');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: 'success',
        data: mockBreed,
      });
    });

    it('should return 404 when breed not found', async () => {
      const { AppError } = await import('../../middlewares/errorHandler');
      const error = new AppError(404, 'Breed not found');
      mockCatApiService.getBreedById.mockRejectedValue(error);

      const response = await request(app).get('/api/breeds/invalid');

      expect(response.status).toBe(404);
      expect(response.body.status).toBe('error');
    });

    it('should return 400 when breed_id is whitespace only', async () => {
      const response = await request(app).get('/api/breeds/%20');

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('Breed ID is required');
    });
  });

  describe('GET /api/breeds/search', () => {
    it('should search breeds with query parameter', async () => {
      const mockSearchResults = [
        {
          id: 'beng',
          name: 'Bengal',
          temperament: 'Alert, Agile',
          origin: 'United States',
          description: 'Another cat breed',
          life_span: '12 - 15',
        },
      ];

      mockCatApiService.searchBreeds.mockResolvedValue(mockSearchResults);

      const response = await request(app).get('/api/breeds/search?q=bengal');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: 'success',
        data: mockSearchResults,
      });
    });

    it('should return empty array when no matches found', async () => {
      mockCatApiService.searchBreeds.mockResolvedValue([]);

      const response = await request(app).get('/api/breeds/search?q=nonexistent');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: 'success',
        data: [],
      });
    });

    it('should return empty array when query parameter is missing', async () => {
      mockCatApiService.searchBreeds.mockResolvedValue([]);

      const response = await request(app).get('/api/breeds/search');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data).toEqual([]);
    });

    it('should search with single character query', async () => {
      const mockResults = [
        {
          id: 'abys',
          name: 'Abyssinian',
          temperament: 'Active',
          origin: 'Egypt',
          description: 'A cat',
          life_span: '14 - 15',
        },
      ];

      mockCatApiService.searchBreeds.mockResolvedValue(mockResults);

      const response = await request(app).get('/api/breeds/search?q=a');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data).toEqual(mockResults);
    });
  });
});
