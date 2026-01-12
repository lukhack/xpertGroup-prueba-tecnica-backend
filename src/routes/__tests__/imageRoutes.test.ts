import request from 'supertest';
import { Application } from 'express';
import { createApp } from '../../app';
import { CatApiService } from '../../services/CatApiService';

jest.mock('../../services/CatApiService');

describe('Image Routes Integration Tests', () => {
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

  describe('GET /api/images/imagesbybreedid', () => {
    it('should return images for a specific breed', async () => {
      const mockImages = [
        {
          id: 'img1',
          url: 'https://cdn2.thecatapi.com/images/img1.jpg',
          width: 1200,
          height: 800,
        },
        {
          id: 'img2',
          url: 'https://cdn2.thecatapi.com/images/img2.jpg',
          width: 1600,
          height: 1200,
        },
      ];

      mockCatApiService.getImagesByBreedId.mockResolvedValue(mockImages);

      const response = await request(app)
        .get('/api/images/imagesbybreedid')
        .query({ breed_id: 'abys' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: 'success',
        data: mockImages,
      });
      expect(mockCatApiService.getImagesByBreedId).toHaveBeenCalledWith('abys');
    });

    it('should return empty array when no images found', async () => {
      mockCatApiService.getImagesByBreedId.mockResolvedValue([]);

      const response = await request(app)
        .get('/api/images/imagesbybreedid')
        .query({ breed_id: 'unknown' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: 'success',
        data: [],
      });
    });

    it('should return 400 when breed_id is missing', async () => {
      const response = await request(app).get('/api/images/imagesbybreedid');

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
      expect(response.body.message).toBeDefined();
    });

    it('should return 400 when breed_id is empty', async () => {
      const response = await request(app)
        .get('/api/images/imagesbybreedid')
        .query({ breed_id: '' });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });

    it('should return 400 when breed_id is just whitespace', async () => {
      const response = await request(app)
        .get('/api/images/imagesbybreedid')
        .query({ breed_id: '   ' });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });

    it('should handle API errors gracefully', async () => {
      const { AppError } = await import('../../middlewares/errorHandler');
      const error = new AppError(500, 'External API error');
      mockCatApiService.getImagesByBreedId.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/images/imagesbybreedid')
        .query({ breed_id: 'abys' });

      expect(response.status).toBe(500);
      expect(response.body.status).toBe('error');
    });
  });
});
