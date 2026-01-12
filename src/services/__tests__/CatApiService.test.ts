import axios from 'axios';
import { CatApiService } from '../CatApiService';
import { AppError } from '../../middlewares/errorHandler';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('CatApiService', () => {
  let catApiService: CatApiService;
  let mockAxiosInstance: any;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    mockAxiosInstance = {
      get: jest.fn(),
    };
    mockedAxios.create = jest.fn(() => mockAxiosInstance);
    catApiService = new CatApiService();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllMocks();
    consoleErrorSpy.mockRestore();
  });

  describe('getAllBreeds', () => {
    it('should return all breeds successfully', async () => {
      const mockBreeds = [
        { id: 'abys', name: 'Abyssinian' },
        { id: 'beng', name: 'Bengal' },
      ];
      mockAxiosInstance.get.mockResolvedValue({ data: mockBreeds });

      const result = await catApiService.getAllBreeds();

      expect(result).toEqual(mockBreeds);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/breeds');
    });

    it('should throw AppError when API call fails', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('Network error'));

      await expect(catApiService.getAllBreeds()).rejects.toThrow(AppError);
      await expect(catApiService.getAllBreeds()).rejects.toThrow(
        'Failed to fetch cat breeds from external API'
      );
    });
  });

  describe('getBreedById', () => {
    it('should return breed by exact ID match', async () => {
      const mockBreed = { id: 'abys', name: 'Abyssinian' };
      mockAxiosInstance.get.mockResolvedValue({ data: [mockBreed] });

      const result = await catApiService.getBreedById('abys');

      expect(result).toEqual(mockBreed);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/breeds/search', {
        params: { q: 'abys' },
      });
    });

    it('should throw AppError when breed not found', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: [] });

      await expect(catApiService.getBreedById('invalid')).rejects.toThrow(AppError);
      await expect(catApiService.getBreedById('invalid')).rejects.toThrow(
        "Breed with ID 'invalid' not found"
      );
    });
  });

  describe('searchBreeds', () => {
    it('should search breeds with query parameters', async () => {
      const mockBreeds = [{ id: 'abys', name: 'Abyssinian' }];
      mockAxiosInstance.get.mockResolvedValue({ data: mockBreeds });

      const result = await catApiService.searchBreeds({ q: 'aby' });

      expect(result).toEqual(mockBreeds);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/breeds/search', {
        params: { q: 'aby' },
      });
    });
  });

  describe('getImagesByBreedId', () => {
    it('should return images for a breed', async () => {
      const mockImages = [
        { id: '1', url: 'https://example.com/cat1.jpg', width: 800, height: 600 },
      ];
      mockAxiosInstance.get.mockResolvedValue({ data: mockImages });

      const result = await catApiService.getImagesByBreedId('abys');

      expect(result).toEqual(mockImages);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/images/search', {
        params: { breed_ids: 'abys', limit: 10 },
      });
    });

    it('should return empty array when no images found', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: [] });

      const result = await catApiService.getImagesByBreedId('abys');

      expect(result).toEqual([]);
    });
  });
});
