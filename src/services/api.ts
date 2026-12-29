import { Image } from 'react-native';
import type { Category, PaginatedRecipes, Recipe } from '@/types/recipe';

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const PLACEHOLDER_IMAGE =
  Image.resolveAssetSource(require('@/assets/images/icon.png'))?.uri ?? '';

export const SAMPLE_CATEGORIES: Category[] = [
  { id: 1, name: 'Breakfast', slug: 'breakfast' },
  { id: 2, name: 'Mains', slug: 'mains' },
  { id: 3, name: 'Desserts', slug: 'desserts' },
  { id: 4, name: 'Drinks', slug: 'drinks' },
];

export const SAMPLE_RECIPES: Recipe[] = [
  {
    id: 1,
    slug: 'fluffy-blueberry-pancakes',
    title: 'Fluffy Blueberry Pancakes',
    image_url: PLACEHOLDER_IMAGE,
    prep_time: 10,
    cook_time: 15,
    category: SAMPLE_CATEGORIES[0],
    ingredients: [
      '1 1/2 cups all-purpose flour',
      '2 tablespoons sugar',
      '2 teaspoons baking powder',
      '1 cup buttermilk',
      '1 large egg',
      '1 cup fresh blueberries',
    ],
    instructions: [
      'Whisk the dry ingredients together in a large bowl.',
      'Beat in the buttermilk and egg until just combined.',
      'Fold in the blueberries and rest the batter for 5 minutes.',
      'Cook on a lightly greased griddle until golden on both sides.',
    ],
  },
  {
    id: 2,
    slug: 'garlic-herb-chicken-skillet',
    title: 'Garlic Herb Chicken Skillet',
    image_url: PLACEHOLDER_IMAGE,
    prep_time: 15,
    cook_time: 25,
    category: SAMPLE_CATEGORIES[1],
    ingredients: [
      '4 boneless skinless chicken thighs',
      '2 tablespoons olive oil',
      '4 cloves garlic, minced',
      '1 teaspoon dried oregano',
      '1 cup cherry tomatoes',
      '1/2 cup chicken broth',
    ],
    instructions: [
      'Season the chicken with salt, pepper, and oregano.',
      'Sear in olive oil over medium-high heat until browned.',
      'Add garlic and cherry tomatoes and cook until fragrant.',
      'Pour in the broth and simmer until the chicken is cooked through.',
    ],
  },
  {
    id: 3,
    slug: 'chocolate-lava-cakes',
    title: 'Chocolate Lava Cakes',
    image_url: PLACEHOLDER_IMAGE,
    prep_time: 15,
    cook_time: 12,
    category: SAMPLE_CATEGORIES[2],
    ingredients: [
      '4 ounces dark chocolate, chopped',
      '1/2 cup unsalted butter',
      '2 large eggs',
      '1/2 cup sugar',
      '2 tablespoons all-purpose flour',
      '1 teaspoon vanilla extract',
    ],
    instructions: [
      'Preheat the oven to 425°F (220°C) and grease four ramekins.',
      'Melt the chocolate and butter together until smooth.',
      'Whisk in the eggs, sugar, and vanilla, then fold in the flour.',
      'Divide among ramekins and bake 10-12 minutes until the edges set.',
    ],
  },
  {
    id: 4,
    slug: 'mango-lime-smoothie',
    title: 'Mango Lime Smoothie',
    image_url: PLACEHOLDER_IMAGE,
    prep_time: 5,
    cook_time: 0,
    category: SAMPLE_CATEGORIES[3],
    ingredients: [
      '1 ripe mango, peeled and diced',
      '1/2 cup plain yogurt',
      '1/2 cup orange juice',
      '1 tablespoon lime juice',
      '1 teaspoon honey',
      '1 cup ice cubes',
    ],
    instructions: [
      'Add the mango, yogurt, juices, honey, and ice to a blender.',
      'Blend until smooth and creamy.',
      'Taste and adjust sweetness, then serve immediately.',
    ],
  },
];

async function requestJson<T>(path: string): Promise<T> {
  if (!API_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured');
  }

  const response = await fetch(`${API_URL}${path}`, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`FreeTasty API request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

function filterSampleRecipes(category?: string, query?: string): Recipe[] {
  const normalizedCategory = category?.trim().toLowerCase();
  const normalizedQuery = query?.trim().toLowerCase();

  return SAMPLE_RECIPES.filter((recipe) => {
    const matchesCategory =
      !normalizedCategory ||
      recipe.category.slug.toLowerCase() === normalizedCategory ||
      recipe.category.name.toLowerCase() === normalizedCategory;
    const matchesQuery =
      !normalizedQuery || recipe.title.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesQuery;
  });
}

function paginateSampleRecipes(
  recipes: Recipe[],
  page: number,
): PaginatedRecipes {
  const perPage = SAMPLE_RECIPES.length;
  const total = recipes.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * perPage;

  return {
    data: recipes.slice(start, start + perPage),
    page: currentPage,
    total,
    total_pages: totalPages,
  };
}

function normalizeRecipesResponse(
  json: unknown,
  page: number,
): PaginatedRecipes {
  if (Array.isArray(json)) {
    return {
      data: json as Recipe[],
      page,
      total: json.length,
      total_pages: 1,
    };
  }

  if (json && typeof json === 'object') {
    const object = json as Record<string, unknown>;
    const data = Array.isArray(object.data) ? (object.data as Recipe[]) : [];
    return {
      data,
      page: typeof object.page === 'number' ? object.page : page,
      total: typeof object.total === 'number' ? object.total : data.length,
      total_pages:
        typeof object.total_pages === 'number' ? object.total_pages : 1,
    };
  }

  return { data: [], page, total: 0, total_pages: 1 };
}

export async function fetchRecipes(
  page: number = 1,
  category?: string,
  query?: string,
): Promise<PaginatedRecipes> {
  try {
    const params = new URLSearchParams({ page: String(page) });
    if (category) {
      params.set('category', category);
    }
    if (query) {
      params.set('q', query);
    }

    const json: unknown = await requestJson<unknown>(
      `/recipes?${params.toString()}`,
    );
    return normalizeRecipesResponse(json, page);
  } catch {
    return paginateSampleRecipes(filterSampleRecipes(category, query), page);
  }
}

export async function fetchRecipeBySlug(slug: string): Promise<Recipe | null> {
  try {
    return await requestJson<Recipe>(`/recipes/${encodeURIComponent(slug)}`);
  } catch {
    return SAMPLE_RECIPES.find((recipe) => recipe.slug === slug) ?? null;
  }
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const json: unknown = await requestJson<unknown>('/categories');
    if (Array.isArray(json)) {
      return json as Category[];
    }
    if (json && typeof json === 'object') {
      const object = json as Record<string, unknown>;
      const categories = object.categories ?? object.data;
      if (Array.isArray(categories)) {
        return categories as Category[];
      }
    }
    return [];
  } catch {
    return SAMPLE_CATEGORIES;
  }
}
