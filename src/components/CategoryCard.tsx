import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeStore } from '../stores/themeStore';
import { colors } from '../constants/colors';
import { Tag } from '../types';
import { Ionicons } from '@expo/vector-icons';

interface CategoryCardProps {
  tag: Tag;
  onPress: () => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ tag, onPress }) => {
  const { isDark } = useThemeStore();
  const theme = isDark ? colors.dark : colors.light;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Ionicons name="folder-outline" size={32} color={theme.primary} />
      </View>
      <Text
        style={[styles.name, { color: theme.text }]}
        numberOfLines={2}
      >
        {tag.name}
      </Text>
      <View
        style={[
          styles.badge,
          {
            backgroundColor: theme.primary + '20',
          },
        ]}
      >
        <Text style={[styles.badgeText, { color: theme.primary }]}>
          {tag.questions_count} հարց
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    minHeight: 140,
    justifyContent: 'space-between',
  },
  iconContainer: {
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
