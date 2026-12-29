import { Platform, StyleSheet, View } from 'react-native';
import { NativeModules, useColorScheme } from 'react-native';
import Constants from 'expo-constants';

import { Colors, Spacing } from '@/constants/theme';

const { GoogleMobileAdsNativeModule } = NativeModules;

let BannerAd: any;
let BannerAdSize: any;
let TestIds: any;

function loadAdsModule() {
  if (BannerAd) return;
  try {
    const module = require('react-native-google-mobile-ads');
    BannerAd = module.BannerAd;
    BannerAdSize = module.BannerAdSize;
    TestIds = module.TestIds;
  } catch {
    BannerAd = null;
    BannerAdSize = null;
    TestIds = null;
  }
}

const isGoogleMobileAdsAvailable =
  Platform.OS !== 'web' &&
  Constants.appOwnership !== 'expo' &&
  !!GoogleMobileAdsNativeModule;

export default function AdBanner() {
  const scheme = useColorScheme();
  const theme = Colors[scheme === 'dark' ? 'dark' : 'light'];

  if (!isGoogleMobileAdsAvailable) {
    return null;
  }

  loadAdsModule();

  if (!BannerAd || !BannerAdSize || !TestIds) {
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
