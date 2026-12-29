import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Recipe } from '@/types/recipe';

export const SAVED_RECIPES_KEY = '@freetasty/saved-recipes';

export async function readSavedRecipes(): Promise<Recipe[]> {
  try {
    const raw = await AsyncStorage.getItem(SAVED_RECIPES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Recipe[]) : [];
  } catch {
    return [];
  }
}

export async function clearSavedRecipes(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(SAVED_RECIPES_KEY);
    return true;
  } catch {
    return false;
  }
}
