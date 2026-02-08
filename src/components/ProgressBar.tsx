import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useThemeStore } from '../stores/themeStore';
import { colors } from '../constants/colors';

interface ProgressBarProps {
  current: number;
  total: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ current, total }) => {
  const { isDark } = useThemeStore();
  const theme = isDark ? colors.dark : colors.light;
  const progress = (current / total) * 100;

  return (
    <View style={[styles.container, { backgroundColor: theme.border }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${progress}%`,
            backgroundColor: theme.primary,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
