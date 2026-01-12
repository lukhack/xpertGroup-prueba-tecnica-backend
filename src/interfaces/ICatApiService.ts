import { BreedDTO, CatImageDTO, BreedSearchParams } from '../models/dtos/CatDTO';

export interface ICatApiService {
  getAllBreeds(): Promise<BreedDTO[]>;
  getBreedById(breedId: string): Promise<BreedDTO>;
  searchBreeds(params: BreedSearchParams): Promise<BreedDTO[]>;
  getImagesByBreedId(breedId: string): Promise<CatImageDTO[]>;
}
