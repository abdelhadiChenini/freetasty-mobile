import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { fetchRecipeBySlug } from '@/services/api';
import type { Recipe } from '@/types/recipe';

const ACCENT = '#E8532F';
const SAVED_RECIPES_KEY = '@freetasty/saved-recipes';
const KEEP_AWAKE_TAG = 'freetasty-recipe';

async function readSavedRecipes(): Promise<Recipe[]> {
  try {
    const raw = await AsyncStorage.getItem(SAVED_RECIPES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Recipe[]) : [];
  } catch {
    return [];
  }
}

export default function RecipeDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkedIngredients, setCheckedIngredients] = useState<number[]>([]);
  const [saved, setSaved] = useState(false);
  const [keepAwake, setKeepAwake] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchRecipeBySlug(slug)
      .then((result) => {
        if (!active) return;
        setRecipe(result);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setRecipe(null);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    let active = true;
    void readSavedRecipes().then((savedRecipes) => {
      if (active) {
        setSaved(savedRecipes.some((item) => item.slug === slug));
      }
    });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!keepAwake) return;
    void activateKeepAwakeAsync(KEEP_AWAKE_TAG);
    return () => {
      void deactivateKeepAwake(KEEP_AWAKE_TAG);
    };
  }, [keepAwake]);

  const toggleIngredient = (index: number) => {
    setCheckedIngredients((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index],
    );
  };

  const toggleSave = () => {
    if (!recipe) return;
    void readSavedRecipes().then((savedRecipes) => {
      const others = savedRecipes.filter((item) => item.slug !== recipe.slug);
      const next = saved ? others : [...others, recipe];
      return AsyncStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(next)).then(
        () => {
          setSaved(!saved);
        },
      );
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Recipe',
          headerTintColor: theme.text,
          headerStyle: { backgroundColor: theme.background },
        }}
      />
      {loading ? (
        <ActivityIndicator style={styles.loader} size="large" color={ACCENT} />
      ) : !recipe ? (
        <View style={styles.centerContent}>
          <Text style={styles.emptyText}>Recipe not found.</Text>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.back()}>
            <Text style={styles.secondaryButtonText}>Go back</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.heroContainer}>
            <Image
              source={recipe.image_url}
              contentFit="cover"
              style={styles.heroImage}
              transition={200}
            />
            <Text style={styles.categoryBadge}>{recipe.category.name}</Text>
          </View>

          <Text style={styles.title}>{recipe.title}</Text>

          <View style={styles.timeRow}>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Prep</Text>
              <Text style={styles.timeValue}>{recipe.prep_time} min</Text>
            </View>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Cook</Text>
              <Text style={styles.timeValue}>{recipe.cook_time} min</Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <Pressable
              style={({ pressed }) => [
                styles.saveButton,
                saved && styles.saveButtonActive,
                pressed && styles.pressed,
              ]}
              onPress={toggleSave}>
              <Text
                style={[
                  styles.saveButtonText,
                  saved && styles.saveButtonTextActive,
                ]}>
                {saved ? 'Saved' : 'Save recipe'}
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.awakeButton,
                keepAwake && styles.awakeButtonActive,
                pressed && styles.pressed,
              ]}
              onPress={() => setKeepAwake((current) => !current)}>
              <Text style={styles.awakeButtonText}>
                Keep Screen Awake: {keepAwake ? 'On' : 'Off'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>Ingredients</Text>
          <View style={styles.sectionCard}>
            {recipe.ingredients.map((ingredient, index) => {
              const checked = checkedIngredients.includes(index);
              return (
                <Pressable
                  key={`${ingredient}-${index}`}
                  style={({ pressed }) => [
                    styles.ingredientRow,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => toggleIngredient(index)}>
                  <View
                    style={[
                      styles.checkbox,
                      checked && styles.checkboxChecked,
                    ]}>
                    {checked && <Text style={styles.checkMark}>✓</Text>}
                  </View>
                  <Text
                    style={[
                      styles.ingredientText,
                      checked && styles.ingredientTextChecked,
                    ]}>
                    {ingredient}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>Instructions</Text>
          <View style={styles.sectionCard}>
            {recipe.instructions.map((instruction, index) => (
              <View key={`${instruction}-${index}`} style={styles.stepRow}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepNumber}>{index + 1}</Text>
                </View>
                <Text style={styles.stepText}>{instruction}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function createStyles(
  theme: (typeof Colors)['light'] | (typeof Colors)['dark'],
) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.background,
    },
    loader: {
      flex: 1,
    },
    centerContent: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: Spacing.three,
    },
    emptyText: {
      fontSize: 16,
      color: theme.textSecondary,
    },
    secondaryButton: {
      paddingVertical: Spacing.two,
      paddingHorizontal: Spacing.three,
      borderRadius: 999,
      backgroundColor: theme.backgroundElement,
    },
    secondaryButtonText: {
      color: theme.text,
      fontWeight: '600',
    },
    content: {
      paddingHorizontal: Spacing.three,
      paddingBottom: Spacing.five,
      gap: Spacing.three,
    },
    heroContainer: {
      height: 260,
      borderRadius: 20,
      overflow: 'hidden',
      backgroundColor: theme.backgroundElement,
    },
    heroImage: {
      width: '100%',
      height: '100%',
    },
    categoryBadge: {
      position: 'absolute',
      top: Spacing.three,
      left: Spacing.three,
      fontSize: 12,
      fontWeight: '700',
      color: '#ffffff',
      backgroundColor: ACCENT,
      paddingHorizontal: Spacing.two,
      paddingVertical: Spacing.one + 2,
      borderRadius: 999,
    },
    title: {
      fontSize: 28,
      fontWeight: '800',
      color: theme.text,
      letterSpacing: -0.4,
    },
    timeRow: {
      flexDirection: 'row',
      gap: Spacing.two,
    },
    timeBox: {
      flex: 1,
      padding: Spacing.three,
      borderRadius: 14,
      backgroundColor: theme.backgroundElement,
      gap: Spacing.half,
    },
    timeLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
      textTransform: 'uppercase',
    },
    timeValue: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.text,
    },
    actionRow: {
      flexDirection: 'row',
      gap: Spacing.two,
    },
    saveButton: {
      flex: 1,
      paddingVertical: Spacing.three,
      borderRadius: 14,
      backgroundColor: ACCENT,
      alignItems: 'center',
    },
    saveButtonActive: {
      backgroundColor: theme.backgroundSelected,
    },
    saveButtonText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    saveButtonTextActive: {
      color: theme.text,
    },
    awakeButton: {
      flex: 1,
      paddingVertical: Spacing.three,
      borderRadius: 14,
      backgroundColor: theme.backgroundElement,
      alignItems: 'center',
    },
    awakeButtonActive: {
      backgroundColor: theme.backgroundSelected,
    },
    awakeButtonText: {
      color: theme.text,
      fontSize: 14,
      fontWeight: '700',
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.text,
      marginTop: Spacing.two,
    },
    sectionCard: {
      borderRadius: 16,
      backgroundColor: theme.backgroundElement,
      padding: Spacing.three,
      gap: Spacing.three,
    },
    ingredientRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
    },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: ACCENT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxChecked: {
      backgroundColor: ACCENT,
    },
    checkMark: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '800',
    },
    ingredientText: {
      flex: 1,
      fontSize: 15,
      color: theme.text,
    },
    ingredientTextChecked: {
      color: theme.textSecondary,
      textDecorationLine: 'line-through',
    },
    stepRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Spacing.three,
    },
    stepBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: ACCENT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepNumber: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '800',
    },
    stepText: {
      flex: 1,
      fontSize: 15,
      lineHeight: 22,
      color: theme.text,
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
