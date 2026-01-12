export interface BreedDTO {
  id: string;
  name: string;
  temperament?: string;
  origin?: string;
  description?: string;
  life_span?: string;
  weight?: {
    imperial: string;
    metric: string;
  };
  wikipedia_url?: string;
  reference_image_id?: string;
}

export interface CatImageDTO {
  id: string;
  url: string;
  width: number;
  height: number;
  breeds?: BreedDTO[];
}

export interface BreedSearchParams {
  q?: string;
  attach_image?: number;
}
