import { Request, Response, NextFunction } from 'express';
import { CatApiService } from '../services/CatApiService';
import {ICatApiService} from "../interfaces";

export class BreedController {
  private catApiService: ICatApiService;

  constructor(catApiService?: ICatApiService) {
    this.catApiService = catApiService || new CatApiService();
  }

  getAllBreeds = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const breeds = await this.catApiService.getAllBreeds();
      res.status(200).json({
        status: 'success',
        data: breeds,
      });
    } catch (error) {
      next(error);
    }
  };

  getBreedById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { breed_id } = req.params;
      const breed = await this.catApiService.getBreedById(breed_id);
      res.status(200).json({
        status: 'success',
        data: breed,
      });
    } catch (error) {
      next(error);
    }
  };

  searchBreeds = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { q, attach_image } = req.query;
      const params = {
        q: q as string,
        attach_image: attach_image ? parseInt(attach_image as string, 10) : undefined,
      };
      const breeds = await this.catApiService.searchBreeds(params);
      res.status(200).json({
        status: 'success',
        data: breeds,
      });
    } catch (error) {
      next(error);
    }
  };
}
