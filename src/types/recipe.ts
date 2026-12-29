export interface Category {
  id: number;
  name: string;
  slug: string;
  image_url?: string;
}

export interface Recipe {
  id: number;
  slug: string;
  title: string;
  image_url: string;
  prep_time: number;
  cook_time: number;
  category: Category;
  ingredients: string[];
  instructions: string[];
}

export interface PaginatedRecipes {
  data: Recipe[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  next_page_url: string | null;
  prev_page_url: string | null;
}
