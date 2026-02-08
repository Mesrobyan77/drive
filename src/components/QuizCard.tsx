import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../stores/themeStore';
import { colors } from '../constants/colors';

// Ստանում ենք էկրանի լայնությունը սյուների արանքը ճիշտ հաշվելու համար
const { width } = Dimensions.get('window');

interface Quiz {
  id: number;
  number: string;
  created_at: string;
}

interface QuizCardProps {
  quiz: Quiz;
  onPress: () => void;
}

export const QuizCard: React.FC<QuizCardProps> = ({ quiz, onPress }) => {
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
      activeOpacity={0.8}
    >
      <View style={styles.headerRow}>
        <View style={[styles.iconContainer, { backgroundColor: theme.primary + '15' }]}>
          <Ionicons name="document-text-outline" size={22} color={theme.primary} />
        </View>
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
          Թեստ №{quiz.number}
        </Text>
        
        <View style={[styles.fakeButton, { backgroundColor: theme.primary }]}>
          <Text style={styles.buttonText}>Սկսել</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    height: 150, // Մի փոքր բարձրացրինք, որ կոճակը տեղավորվի
    justifyContent: 'space-between',
    width: (width - 56) / 2, // Դինամիկ հաշվարկ (screen width - padding) / 2
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconContainer: {
    padding: 8,
    borderRadius: 12,
  },
  quizId: {
    fontSize: 10,
    fontWeight: '600',
    opacity: 0.6,
  },
  body: {
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  fakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    width: '100%',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
});