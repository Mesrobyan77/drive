import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ActivityIndicator,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../src/stores/themeStore';
import { useQuizStore, Question } from '../src/stores/quizStore';
import { colors } from '../src/constants/colors';
import { ProgressBar } from '../src/components/ProgressBar';
import { QuestionCard } from '../src/components/QuestionCard';
import { api } from '../src/lib/api';

export default function PracticeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { isDark } = useThemeStore();
  const theme = isDark ? colors.dark : colors.light;
  const scrollRef = useRef<ScrollView>(null);

  const {
    questions, currentIndex, answers, correctCount, wrongCount,
    completed, startQuiz, answerQuestion, nextQuestion, resetQuiz,
  } = useQuizStore();

  const [showFeedback, setShowFeedback] = useState(false);

  const quizId = params.quizId ? Number(params.quizId) : null;
  const tagId = params.tagId ? Number(params.tagId) : null;

  const { data, isLoading } = useQuery({
    queryKey: quizId ? ['quiz', quizId] : ['tag-questions', tagId],
    queryFn: async () => {
      if (quizId) return await api.getQuiz(quizId);
      if (tagId) return await api.getTagQuestions(tagId);
      throw new Error('No ID');
    },
  });

  useEffect(() => {
    if (data) {
      let loaded: Question[] = [];
  
      if ('data' in data && !Array.isArray(data.data) && 'questions' in data.data) {
        loaded = data?.data?.questions ;
      } 

      else if ('data' in data && Array.isArray(data.data)) {
        loaded = data.data;
      }

      else if ('questions' in data) {
        loaded = data.questions;
      }
  
      if (loaded.length > 0) {
        const id = (quizId || tagId)?.toString() || 'unknown';
        startQuiz(loaded, id);
      }
    }
  }, [data, quizId, tagId, startQuiz]);

  useEffect(() => {
    if (completed) {
      router.push({
        pathname: '/result',
        params: {
          correct: correctCount,
          wrong: wrongCount,
          total: questions.length,
          quizId: (quizId || tagId)?.toString() || 'unknown',
        },
      });
    }
  }, [completed]);

  const handleAnswerSelect = (index: number) => {
    if (showFeedback) return;
    answerQuestion(index);
    setShowFeedback(true);
  };

  const handleNext = () => {
    setShowFeedback(false);
    nextQuestion();
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  if (isLoading) return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ActivityIndicator size="large" color={theme.primary} style={{ flex: 1 }} />
    </SafeAreaView>
  );

  const currentQuestion = questions[currentIndex];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { resetQuiz(); router.back(); }}>
          <Ionicons name="close" size={28} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>
          {currentIndex + 1} / {questions.length}
        </Text>
        <View style={styles.stats}>
          <Text style={{ color: '#4CAF50', fontWeight: 'bold' }}>{correctCount}</Text>
          <Text style={{ color: '#F44336', fontWeight: 'bold', marginLeft: 10 }}>{wrongCount}</Text>
        </View>
      </View>

      <ProgressBar current={currentIndex + 1} total={questions.length} />

      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 20 }}>
        {currentQuestion && (
          <QuestionCard
            question={currentQuestion}
            selectedAnswer={answers[currentIndex]}
            onAnswerSelect={handleAnswerSelect}
            showFeedback={showFeedback}
          />
        )}
      </ScrollView>

      {showFeedback && (
        <View style={[styles.footer, { borderTopColor: theme.border }]}>
          <TouchableOpacity style={[styles.nextBtn, { backgroundColor: theme.primary }]} onPress={handleNext}>
            <Text style={styles.nextBtnText}>
              {currentIndex + 1 === questions.length ? "Ավարտել" : "Հաջորդը"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  title: { fontSize: 18, fontWeight: 'bold' },
  stats: { flexDirection: 'row' },
  footer: { padding: 20, borderTopWidth: 1 },
  nextBtn: { padding: 16, borderRadius: 12, alignItems: 'center' },
  nextBtnText: { color: 'white', fontSize: 18, fontWeight: 'bold' }
});