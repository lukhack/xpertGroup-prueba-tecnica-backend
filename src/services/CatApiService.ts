import axios, { AxiosInstance } from 'axios';
import { config } from '../config/environment';
import { BreedDTO, CatImageDTO, BreedSearchParams } from '../models/dtos/CatDTO';
import { AppError } from '../middlewares/errorHandler';
import { ICatApiService } from '../interfaces';

export class CatApiService implements ICatApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: config.catApi.url,
      headers: {
        'x-api-key': config.catApi.apiKey,
      },
      timeout: 10000,
    });
  }

  async getAllBreeds(): Promise<BreedDTO[]> {
    try {
      const response = await this.axiosInstance.get<BreedDTO[]>('/breeds');
      return response.data;
    } catch (error) {
      console.error('Error fetching breeds:', error);
      throw new AppError(500, 'Failed to fetch cat breeds from external API');
    }
  }

  async getBreedById(breedId: string): Promise<BreedDTO> {
    try {
      const response = await this.axiosInstance.get<BreedDTO[]>('/breeds/search', {
        params: { q: breedId },
      });

      if (!response.data || response.data.length === 0) {
        throw new AppError(404, `Breed with ID '${breedId}' not found`);
      }

      const exactMatch = response.data.find(
        (breed) => breed.id.toLowerCase() === breedId.toLowerCase()
      );

      if (exactMatch) {
        return exactMatch;
      }

      return response.data[0];
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      console.error('Error fetching breed by ID:', error);
      throw new AppError(500, 'Failed to fetch breed from external API');
    }
  }

  async searchBreeds(params: BreedSearchParams): Promise<BreedDTO[]> {
    try {
      const response = await this.axiosInstance.get<BreedDTO[]>('/breeds/search', {
        params,
      });
      return response.data;
    } catch (error) {
      console.error('Error searching breeds:', error);
      throw new AppError(500, 'Failed to search breeds from external API');
    }
  }

  async getImagesByBreedId(breedId: string): Promise<CatImageDTO[]> {
    try {
      const response = await this.axiosInstance.get<CatImageDTO[]>('/images/search', {
        params: {
          breed_ids: breedId,
          limit: 10,
        },
      });

      if (!response.data || response.data.length === 0) {
        return [];
      }

      return response.data;
    } catch (error) {
      console.error('Error fetching images by breed:', error);
      throw new AppError(500, 'Failed to fetch cat images from external API');
    }
  }
}
