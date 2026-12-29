import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { fetchCategories, fetchRecipes } from '@/services/api';
import type { Category, Recipe } from '@/types/recipe';

const ACCENT = '#E8532F';

function recipeHref(slug: string): `/recipe/${string}` {
  return `/recipe/${encodeURIComponent(slug)}`;
}

function totalTime(recipe: Recipe): string {
  return `${recipe.prep_time + recipe.cook_time} min`;
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback((category: string | null) => {
    return Promise.all([
      fetchCategories(),
      fetchRecipes(1, category ?? undefined),
    ]);
  }, []);

  useEffect(() => {
    let active = true;
    void loadData(selectedCategory).then(([nextCategories, result]) => {
      if (!active) return;
      setCategories(nextCategories);
      setRecipes(result.data);
      setLoading(false);
      setRefreshing(false);
    });
    return () => {
      active = false;
    };
  }, [loadData, selectedCategory]);

  const handleCategoryPress = (slug: string | null) => {
    setLoading(true);
    setSelectedCategory(slug);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    void loadData(selectedCategory).then(([nextCategories, result]) => {
      setCategories(nextCategories);
      setRecipes(result.data);
      setRefreshing(false);
    });
  };

  const featuredRecipe = (recipes ?? [])[0] ?? null;
  const listRecipes = (recipes ?? []).slice(1);

  const renderRecipeCard = ({ item }: { item: Recipe }) => (
    <Pressable
      style={({ pressed }) => [styles.recipeCard, pressed && styles.pressed]}
      onPress={() => router.push(recipeHref(item.slug))}>
      <Image
        source={item.image_url}
        contentFit="cover"
        style={styles.recipeThumbnail}
        transition={200}
      />
      <View style={styles.recipeCardBody}>
        <Text style={styles.recipeCardCategory}>{item.category.name}</Text>
        <Text style={styles.recipeCardTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.recipeCardMeta}>
          {totalTime(item)} · {item.ingredients.length} ingredients
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={listRecipes}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderRecipeCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={ACCENT}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.brand}>FreeTasty</Text>
              <Text style={styles.subtitle}>Fresh recipes for every craving</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}>
              <Pressable
                style={[
                  styles.chip,
                  selectedCategory === null && styles.chipSelected,
                ]}
                onPress={() => handleCategoryPress(null)}>
                <Text
                  style={[
                    styles.chipText,
                    selectedCategory === null && styles.chipTextSelected,
                  ]}>
                  All
                </Text>
              </Pressable>
              {(categories ?? []).map((category) => {
                const selected = selectedCategory === category.slug;
                return (
                  <Pressable
                    key={category.id}
                    style={[styles.chip, selected && styles.chipSelected]}
                    onPress={() => handleCategoryPress(category.slug)}>
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}>
                      {category.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {loading ? (
              <ActivityIndicator
                style={styles.loader}
                size="large"
                color={ACCENT}
              />
            ) : featuredRecipe ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Featured recipe</Text>
                <Link href={recipeHref(featuredRecipe.slug)} asChild>
                  <Pressable
                    style={({ pressed }) => [
                      styles.featuredCard,
                      pressed && styles.pressed,
                    ]}>
                    <Image
                      source={featuredRecipe.image_url}
                      contentFit="cover"
                      style={styles.featuredImage}
                      transition={200}
                    />
                    <View style={styles.featuredOverlay}>
                      <Text style={styles.featuredBadge}>
                        {featuredRecipe.category.name}
                      </Text>
                      <Text style={styles.featuredTitle} numberOfLines={2}>
                        {featuredRecipe.title}
                      </Text>
                      <Text style={styles.featuredMeta}>
                        Prep {featuredRecipe.prep_time} min · Cook{' '}
                        {featuredRecipe.cook_time} min
                      </Text>
                    </View>
                  </Pressable>
                </Link>
              </View>
            ) : (
              <Text style={styles.emptyText}>No recipes found.</Text>
            )}

            {!loading && listRecipes.length > 0 && (
              <Text style={styles.sectionTitle}>More recipes</Text>
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? undefined : (
            <Text style={styles.emptyText}>No recipes in this category yet.</Text>
          )
        }
      />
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
    listContent: {
      paddingHorizontal: Spacing.three,
      paddingBottom: Spacing.five,
      gap: Spacing.two,
    },
    header: {
      paddingTop: Spacing.two,
      paddingBottom: Spacing.two,
    },
    brand: {
      fontSize: 32,
      fontWeight: '800',
      color: ACCENT,
      letterSpacing: -0.5,
    },
    subtitle: {
      marginTop: Spacing.one,
      fontSize: 15,
      color: theme.textSecondary,
    },
    chipRow: {
      gap: Spacing.two,
      paddingBottom: Spacing.two,
    },
    chip: {
      paddingVertical: Spacing.two,
      paddingHorizontal: Spacing.three,
      borderRadius: 999,
      backgroundColor: theme.backgroundElement,
    },
    chipSelected: {
      backgroundColor: ACCENT,
    },
    chipText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.text,
    },
    chipTextSelected: {
      color: '#ffffff',
    },
    loader: {
      marginVertical: Spacing.five,
    },
    section: {
      marginBottom: Spacing.two,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.text,
      marginBottom: Spacing.one + 2,
    },
    featuredCard: {
      height: 200,
      borderRadius: 16,
      overflow: 'hidden',
      backgroundColor: theme.backgroundElement,
      marginBottom: Spacing.three,
    },
    featuredImage: {
      width: '100%',
      height: '100%',
    },
    featuredOverlay: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      padding: Spacing.three,
      gap: Spacing.one,
      backgroundColor: 'rgba(0, 0, 0, 0.55)',
    },
    featuredBadge: {
      alignSelf: 'flex-start',
      fontSize: 12,
      fontWeight: '700',
      color: '#ffffff',
      backgroundColor: ACCENT,
      paddingHorizontal: Spacing.two,
      paddingVertical: Spacing.half + 2,
      borderRadius: 999,
    },
    featuredTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: '#ffffff',
    },
    featuredMeta: {
      fontSize: 13,
      color: '#F2F2F2',
    },
    recipeCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: Spacing.two,
      borderRadius: 16,
      backgroundColor: theme.backgroundElement,
      gap: Spacing.three,
    },
    recipeThumbnail: {
      width: 84,
      height: 84,
      borderRadius: 12,
    },
    recipeCardBody: {
      flex: 1,
      gap: Spacing.half + 2,
    },
    recipeCardCategory: {
      fontSize: 12,
      fontWeight: '700',
      color: ACCENT,
      textTransform: 'uppercase',
    },
    recipeCardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.text,
    },
    recipeCardMeta: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    chevron: {
      fontSize: 24,
      color: theme.textSecondary,
      paddingRight: Spacing.one,
    },
    emptyText: {
      textAlign: 'center',
      color: theme.textSecondary,
      fontSize: 15,
      paddingVertical: Spacing.four,
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
