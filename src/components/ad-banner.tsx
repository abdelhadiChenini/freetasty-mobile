import { Platform, StyleSheet, View } from 'react-native';
import { NativeModules, useColorScheme } from 'react-native';

import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

import { Colors, Spacing } from '@/constants/theme';

const { GoogleMobileAdsNativeModule } = NativeModules;

const isGoogleMobileAdsAvailable =
  Platform.OS !== 'web' && !!GoogleMobileAdsNativeModule;

export default function AdBanner() {
  const scheme = useColorScheme();
  const theme = Colors[scheme === 'dark' ? 'dark' : 'light'];

  if (!isGoogleMobileAdsAvailable) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <BannerAd
        unitId={TestIds.BANNER}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        onAdLoaded={() => {
          // Intentionally empty — ad loads silently in the background.
        }}
        onAdFailedToLoad={() => {
          // Intentionally empty — no-fill or test failures must not crash UI.
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.three,
    alignItems: 'center',
    width: '100%',
  },
});
