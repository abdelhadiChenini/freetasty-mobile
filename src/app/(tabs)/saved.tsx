import { Image } from 'expo-image';
import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SettingsButton } from '@/components/settings-button';
import { Colors, Spacing } from '@/constants/theme';
import { readSavedRecipes } from '@/services/saved-recipes';
import type { Recipe } from '@/types/recipe';
import { formatTimeLine } from '@/utils/format';

const ACCENT = '#E8532F';

function recipeHref(slug: string): `/recipe/${string}` {
  return `/recipe/${encodeURIComponent(slug)}`;
}

export default function SavedScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void readSavedRecipes().then((savedRecipes) => {
        if (active) {
          setRecipes(savedRecipes);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const renderItem = ({ item }: { item: Recipe }) => (
    <Link href={recipeHref(item.slug)} asChild>
      <Pressable
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        <Image
          source={item.image_url}
          contentFit="cover"
          style={styles.thumbnail}
          transition={200}
        />
        <View style={styles.cardBody}>
          <Text style={styles.category}>{item.category.name}</Text>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.meta}>
            {formatTimeLine(item.prep_time, item.cook_time)}
          </Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
    </Link>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.slug}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.heading}>Saved Recipes</Text>
              <Text style={styles.subtitle}>
                {recipes.length === 0
                  ? 'Your offline cookbook'
                  : `${recipes.length} saved ${
                      recipes.length === 1 ? 'recipe' : 'recipes'
                    }`}
              </Text>
            </View>
            <SettingsButton />
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No saved recipes yet</Text>
            <Text style={styles.emptyBody}>
              Open any recipe and tap Save recipe to keep it here for offline
              cooking.
            </Text>
          </View>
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
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.two,
      paddingTop: Spacing.two,
      paddingBottom: Spacing.three,
    },
    headerText: {
      flex: 1,
      minWidth: 0,
    },
    heading: {
      fontSize: 30,
      fontWeight: '800',
      color: ACCENT,
      letterSpacing: -0.5,
    },
    subtitle: {
      marginTop: Spacing.one,
      fontSize: 15,
      color: theme.textSecondary,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: Spacing.two,
      borderRadius: 16,
      backgroundColor: theme.backgroundElement,
      gap: Spacing.three,
    },
    thumbnail: {
      width: 84,
      height: 84,
      borderRadius: 12,
    },
    cardBody: {
      flex: 1,
      gap: Spacing.half + 2,
    },
    category: {
      fontSize: 12,
      fontWeight: '700',
      color: ACCENT,
      textTransform: 'uppercase',
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.text,
    },
    meta: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    chevron: {
      fontSize: 24,
      color: theme.textSecondary,
      paddingRight: Spacing.one,
    },
    emptyState: {
      alignItems: 'center',
      paddingHorizontal: Spacing.four,
      paddingVertical: Spacing.six,
      gap: Spacing.two,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.text,
    },
    emptyBody: {
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
      color: theme.textSecondary,
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
