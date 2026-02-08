import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../src/stores/themeStore';
import { useQuizStore } from '../src/stores/quizStore';
import { colors } from '../src/constants/colors';
import { QuizScore } from '../src/types';

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { isDark } = useThemeStore();
  const { resetQuiz, saveScore } = useQuizStore();
  const theme = isDark ? colors.dark : colors.light;

  const correct = Number(params.correct);
  const wrong = Number(params.wrong);
  const total = Number(params.total);
  const quizId = params.quizId as string;

  const percentage = Math.round((correct / total) * 100);

  // Save score on mount
  React.useEffect(() => {
    const score: QuizScore = {
      quizId,
      score: correct,
      total,
      percentage,
      date: new Date().toISOString(),
    };
    saveScore(score);
  }, []);

  const getEmoji = () => {
    if (percentage >= 90) return '🎉';
    if (percentage >= 70) return '😊';
    if (percentage >= 50) return '😐';
    return '😢';
  };

  const getMessage = () => {
    if (percentage >= 90) return 'Պատասխանելի արդյունք!';
    if (percentage >= 70) return 'Լավ արդյունք!';
    if (percentage >= 50) return 'Ոչ վատ, բայց կարող է լավ!';
    return 'Պետք է ավելի շատ պարապել';
  };

  const handleTryAgain = () => {
    resetQuiz();
    router.back();
  };

  const handleGoHome = () => {
    resetQuiz();
    router.push('/');
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Result Card */}
        <View
          style={[
            styles.resultCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <Text style={styles.emoji}>{getEmoji()}</Text>
          <Text style={[styles.message, { color: theme.text }]}>
            {getMessage()}
          </Text>

          {/* Score Circle */}
          <View
            style={[
              styles.scoreCircle,
              {
                borderColor: percentage >= 70 ? theme.success : theme.error,
              },
            ]}
          >
            <Text
              style={[
                styles.scorePercentage,
                {
                  color: percentage >= 70 ? theme.success : theme.error,
                },
              ]}
            >
              {percentage}%
            </Text>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: theme.success + '20' },
                ]}
              >
                <Ionicons name="checkmark" size={24} color={theme.success} />
              </View>
              <Text style={[styles.statValue, { color: theme.text }]}>
                {correct}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Չիշտ
              </Text>
            </View>

            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: theme.error + '20' },
                ]}
              >
                <Ionicons name="close" size={24} color={theme.error} />
              </View>
              <Text style={[styles.statValue, { color: theme.text }]}>
                {wrong}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Սխալ
              </Text>
            </View>

            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: theme.primary + '20' },
                ]}
              >
                <Ionicons name="document-text" size={24} color={theme.primary} />
              </View>
              <Text style={[styles.statValue, { color: theme.text }]}>
                {total}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Ընդամենը
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor: theme.primary,
              },
            ]}
            onPress={handleTryAgain}
            activeOpacity={0.8}
          >
            <Ionicons name="refresh" size={20} color="white" />
            <Text style={styles.actionButtonText}>Վերափորձել</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
            onPress={handleGoHome}
            activeOpacity={0.8}
          >
            <Ionicons name="home" size={20} color={theme.text} />
            <Text style={[styles.actionButtonText, { color: theme.text }]}>
              Գլխավոր
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  resultCard: {
    width: '100%',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 24,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  message: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 32,
  },
  scoreCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  scorePercentage: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
    gap: 8,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
  },
  actions: {
    width: '100%',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
