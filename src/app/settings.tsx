import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import { useMemo } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { clearSavedRecipes } from '@/services/saved-recipes';

const ACCENT = '#E8532F';

const LINKS = [
  {
    label: 'Privacy Policy',
    subtitle: 'freetasty.com/privacy-policy',
    url: 'https://freetasty.com/privacy-policy',
  },
  {
    label: 'Visit FreeTasty Website',
    subtitle: 'freetasty.com',
    url: 'https://freetasty.com',
  },
  {
    label: 'Contact Support',
    subtitle: 'freetasty.com/contact-us',
    url: 'https://freetasty.com/contact-us',
  },
] as const;

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const styles = useMemo(() => createStyles(theme), [theme]);
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  const handleOpenLink = (url: string) => {
    void Linking.openURL(url).catch(() => {
      Alert.alert('Could not open link', 'Please try again in your browser.');
    });
  };

  const handleClearSaved = () => {
    Alert.alert(
      'Clear Saved Recipes',
      'This removes all recipes saved on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            void clearSavedRecipes().then((cleared) => {
              Alert.alert(
                cleared ? 'Saved recipes cleared' : 'Could not clear recipes',
                cleared
                  ? 'Your saved recipes have been removed from this device.'
                  : 'Please try again.',
              );
            });
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Settings',
          headerTintColor: theme.text,
          headerStyle: { backgroundColor: theme.background },
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.aboutCard}>
          <Text style={styles.brand}>FreeTasty</Text>
          <Text style={styles.tagline}>Fresh recipes for every craving</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>Version {appVersion}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Links</Text>
        <View style={styles.sectionCard}>
          {LINKS.map((link, index) => (
            <Pressable
              key={link.url}
              style={({ pressed }) => [
                styles.row,
                index > 0 && styles.rowDivider,
                pressed && styles.pressed,
              ]}
              onPress={() => handleOpenLink(link.url)}>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{link.label}</Text>
                <Text style={styles.rowSubtitle}>{link.subtitle}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Data</Text>
        <View style={styles.sectionCard}>
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            onPress={handleClearSaved}>
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, styles.destructiveText]}>
                Clear Saved Recipes
              </Text>
              <Text style={styles.rowSubtitle}>
                Remove recipes stored on this device
              </Text>
            </View>
            <Text style={[styles.chevron, styles.destructiveText]}>›</Text>
          </Pressable>
        </View>
      </ScrollView>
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
    content: {
      paddingHorizontal: Spacing.three,
      paddingBottom: Spacing.five,
      gap: Spacing.two,
    },
    aboutCard: {
      marginTop: Spacing.two,
      padding: Spacing.three,
      borderRadius: 16,
      backgroundColor: theme.backgroundElement,
      gap: Spacing.one,
    },
    brand: {
      fontSize: 28,
      fontWeight: '800',
      color: ACCENT,
      letterSpacing: -0.5,
    },
    tagline: {
      fontSize: 15,
      color: theme.textSecondary,
    },
    versionBadge: {
      alignSelf: 'flex-start',
      marginTop: Spacing.one,
      paddingHorizontal: Spacing.two,
      paddingVertical: Spacing.one,
      borderRadius: 999,
      backgroundColor: theme.backgroundSelected,
    },
    versionText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.text,
      marginTop: Spacing.two,
      marginBottom: Spacing.one,
    },
    sectionCard: {
      borderRadius: 14,
      backgroundColor: theme.backgroundElement,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.three,
      paddingHorizontal: Spacing.three,
      gap: Spacing.two,
    },
    rowDivider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.backgroundSelected,
    },
    rowText: {
      flex: 1,
      gap: Spacing.half,
    },
    rowTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.text,
    },
    rowSubtitle: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    destructiveText: {
      color: ACCENT,
    },
    chevron: {
      fontSize: 24,
      color: theme.textSecondary,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
