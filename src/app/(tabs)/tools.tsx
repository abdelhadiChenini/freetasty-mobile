import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SettingsButton } from '@/components/settings-button';
import { Colors, Spacing } from '@/constants/theme';

const ACCENT = '#E8532F';

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function ToolsScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [ovenTempInput, setOvenTempInput] = useState('350');
  const [ovenTimeInput, setOvenTimeInput] = useState('30');

  const ovenTemp = Number(ovenTempInput);
  const ovenTime = Number(ovenTimeInput);
  const conversionValid =
    Number.isFinite(ovenTemp) &&
    ovenTemp > 0 &&
    Number.isFinite(ovenTime) &&
    ovenTime > 0;
  const airFryerTemp = conversionValid ? Math.max(0, Math.round(ovenTemp - 25)) : 0;
  const airFryerTime = conversionValid
    ? Math.max(0, Math.round(ovenTime * 0.8))
    : 0;

  const [minutesInput, setMinutesInput] = useState('10');
  const [durationSeconds, setDurationSeconds] = useState(600);
  const [remainingSeconds, setRemainingSeconds] = useState(600);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setRemainingSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  const handleMinutesChange = (text: string) => {
    setMinutesInput(text);
    const parsed = Number(text);
    if (!running && Number.isFinite(parsed) && parsed > 0) {
      const next = Math.floor(parsed * 60);
      setDurationSeconds(next);
      setRemainingSeconds(next);
    }
  };

  const handleStart = () => {
    if (remainingSeconds === 0) {
      setRemainingSeconds(durationSeconds);
    }
    setRunning(true);
  };

  const handleReset = () => {
    setRunning(false);
    setRemainingSeconds(durationSeconds);
  };

  const timerStatus =
    remainingSeconds === 0 ? "Time's up!" : running ? 'Running' : 'Paused';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.heading}>Kitchen Tools</Text>
            <Text style={styles.subtitle}>
              Quick helpers for everyday cooking
            </Text>
          </View>
          <SettingsButton />
        </View>

        <Text style={styles.sectionTitle}>Air Fryer Converter</Text>
        <View style={styles.card}>
          <Text style={styles.cardHint}>
            Converts oven temperature by -25°F and time by -20%.
          </Text>

          <View style={styles.inputRow}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Oven temp (°F)</Text>
              <TextInput
                value={ovenTempInput}
                onChangeText={setOvenTempInput}
                keyboardType="numeric"
                style={styles.input}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Oven time (min)</Text>
              <TextInput
                value={ovenTimeInput}
                onChangeText={setOvenTimeInput}
                keyboardType="numeric"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.resultRow}>
            <View style={styles.resultBox}>
              <Text style={styles.resultLabel}>Air fryer temp</Text>
              <Text style={styles.resultValue}>
                {conversionValid ? `${airFryerTemp}°F` : '—'}
              </Text>
            </View>
            <View style={styles.resultBox}>
              <Text style={styles.resultLabel}>Air fryer time</Text>
              <Text style={styles.resultValue}>
                {conversionValid ? `${airFryerTime} min` : '—'}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Countdown Cooking Timer</Text>
        <View style={styles.card}>
          <View style={styles.timerInputRow}>
            <Text style={styles.label}>Minutes</Text>
            <TextInput
              value={minutesInput}
              onChangeText={handleMinutesChange}
              keyboardType="numeric"
              style={[styles.input, styles.timerInput]}
            />
          </View>

          <Text style={styles.timerDisplay}>{formatTime(remainingSeconds)}</Text>
          <Text style={styles.timerStatus}>{timerStatus}</Text>

          <View style={styles.timerButtons}>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
              onPress={handleStart}>
              <Text style={styles.primaryButtonText}>Start</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
              onPress={() => setRunning(false)}>
              <Text style={styles.secondaryButtonText}>Pause</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
              onPress={handleReset}>
              <Text style={styles.secondaryButtonText}>Reset</Text>
            </Pressable>
          </View>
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
    sectionTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.text,
      marginTop: Spacing.two,
      marginBottom: Spacing.one,
    },
    card: {
      padding: Spacing.three,
      borderRadius: 16,
      backgroundColor: theme.backgroundElement,
      gap: Spacing.three,
    },
    cardHint: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    inputRow: {
      flexDirection: 'row',
      gap: Spacing.three,
    },
    inputGroup: {
      flex: 1,
      gap: Spacing.one,
    },
    timerInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.three,
    },
    label: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    input: {
      height: 48,
      paddingHorizontal: Spacing.three,
      borderRadius: 12,
      backgroundColor: theme.background,
      color: theme.text,
      fontSize: 17,
      fontWeight: '700',
    },
    timerInput: {
      width: 100,
      textAlign: 'center',
    },
    resultRow: {
      flexDirection: 'row',
      gap: Spacing.two,
    },
    resultBox: {
      flex: 1,
      padding: Spacing.three,
      borderRadius: 12,
      backgroundColor: theme.background,
      gap: Spacing.half,
    },
    resultLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
      textTransform: 'uppercase',
    },
    resultValue: {
      fontSize: 22,
      fontWeight: '800',
      color: ACCENT,
    },
    timerDisplay: {
      fontSize: 56,
      fontWeight: '800',
      textAlign: 'center',
      color: theme.text,
      fontVariant: ['tabular-nums'],
    },
    timerStatus: {
      fontSize: 14,
      fontWeight: '600',
      textAlign: 'center',
      color: theme.textSecondary,
    },
    timerButtons: {
      flexDirection: 'row',
      gap: Spacing.two,
    },
    primaryButton: {
      flex: 1,
      paddingVertical: Spacing.three,
      borderRadius: 12,
      backgroundColor: ACCENT,
      alignItems: 'center',
    },
    primaryButtonText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    secondaryButton: {
      flex: 1,
      paddingVertical: Spacing.three,
      borderRadius: 12,
      backgroundColor: theme.background,
      alignItems: 'center',
    },
    secondaryButtonText: {
      color: theme.text,
      fontSize: 15,
      fontWeight: '700',
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
