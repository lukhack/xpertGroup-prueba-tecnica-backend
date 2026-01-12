import { Request, Response, NextFunction } from 'express';
import { CatApiService } from '../services/CatApiService';
import { ICatApiService } from '../interfaces';

export class ImageController {
  private catApiService: ICatApiService;

  constructor(catApiService?: ICatApiService) {
    this.catApiService = catApiService || new CatApiService();
  }

  getImagesByBreedId = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { breed_id } = req.query;
      const images = await this.catApiService.getImagesByBreedId(breed_id as string);
      res.status(200).json({
        status: 'success',
        data: images,
      });
    } catch (error) {
      next(error);
    }
  };
}
