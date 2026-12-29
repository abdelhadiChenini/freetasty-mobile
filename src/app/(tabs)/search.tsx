import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SettingsButton } from '@/components/settings-button';
import { Colors, Spacing } from '@/constants/theme';
import { fetchRecipes } from '@/services/api';
import type { Recipe } from '@/types/recipe';
import { formatTimeLine } from '@/utils/format';

const ACCENT = '#E8532F';

function recipeHref(slug: string): `/recipe/${string}` {
  return `/recipe/${encodeURIComponent(slug)}`;
}

export default function SearchScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    void fetchRecipes(1, undefined, debouncedQuery).then((result) => {
      if (!active) return;
      setResults(result.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  const handleQueryChange = (text: string) => {
    setQuery(text);
    setLoading(true);
  };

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
        <Text style={styles.chevron}>{'>'}</Text>
      </Pressable>
    </Link>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={results}
        keyExtractor={(item) => item.slug}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View style={styles.headerTop}>
                <Text style={styles.heading}>Search</Text>
                <SettingsButton />
              </View>
              <View style={styles.searchBar}>
                <TextInput
                  value={query}
                  onChangeText={handleQueryChange}
                  placeholder="Search recipes..."
                  placeholderTextColor={theme.textSecondary}
                  autoCapitalize="none"
                  returnKeyType="search"
                  style={styles.input}
                />
                {query.length > 0 && (
                  <Pressable
                    style={styles.clearButton}
                    onPress={() => handleQueryChange('')}>
                    <Text style={styles.clearText}>Clear</Text>
                  </Pressable>
                )}
              </View>
            </View>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>
                {debouncedQuery
                  ? `Results for "${debouncedQuery}"`
                  : 'Browse recipes'}
              </Text>
              {loading && (
                <ActivityIndicator size="small" color={ACCENT} />
              )}
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? undefined : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No recipes found</Text>
              <Text style={styles.emptyBody}>
                Try another keyword or browse all recipes.
              </Text>
            </View>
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
    },
    header: {
      paddingTop: Spacing.four,
      paddingBottom: Spacing.three,
      gap: Spacing.three,
    },
    headerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.two,
    },
    heading: {
      fontSize: 30,
      fontWeight: '800',
      color: ACCENT,
      letterSpacing: -0.5,
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundElement,
      borderRadius: 14,
      paddingHorizontal: Spacing.three,
      height: 48,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: theme.text,
    },
    clearButton: {
      paddingHorizontal: Spacing.two,
      paddingVertical: Spacing.one,
    },
    clearText: {
      fontSize: 14,
      fontWeight: '700',
      color: ACCENT,
    },
    resultsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: Spacing.two,
    },
    resultsTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.text,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#18181b',
      padding: 12,
      borderRadius: 14,
      marginBottom: 10,
      gap: 12,
    },
    thumbnail: {
      width: 72,
      height: 72,
      borderRadius: 10,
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
      color: '#ffffff',
    },
    meta: {
      fontSize: 13,
      color: '#a1a1aa',
    },
    chevron: {
      fontSize: 20,
      fontWeight: '700',
      color: '#a1a1aa',
      marginLeft: 'auto',
      textAlign: 'right',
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
