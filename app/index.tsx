import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../src/stores/themeStore';
import { colors } from '../src/constants/colors';
import { ThemeToggle } from '../src/components/ThemeToggle';
import { CategoryCard } from '../src/components/CategoryCard';
import { api } from '../src/lib/api';

export default function HomeScreen() {
  const router = useRouter();
  const { isDark } = useThemeStore();
  const theme = isDark ? colors.dark : colors.light;

  const { data: tagsData, isLoading } = useQuery({
    queryKey: ['tags'],
    queryFn: api.getTags,
  });

  const { data: quizzesData } = useQuery({
    queryKey: ['quizzes'],
    queryFn: api.getQuizzes,
  });

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: theme.textSecondary }]}>
            Բարի գալուստ
          </Text>
          <Text style={[styles.title, { color: theme.text }]}>
            Վարորդ
          </Text>
        </View>
        <ThemeToggle />
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Start Practice Button */}
        <TouchableOpacity
          style={[
            styles.startButton,
            {
              backgroundColor: theme.primary,
            },
          ]}
          onPress={() => router.push('/quizzes')}
          activeOpacity={0.8}
        >
          <Text style={styles.startButtonText}>Սկսել պարապել</Text>
          <Ionicons name="arrow-forward" size={24} color="white" />
        </TouchableOpacity>

        {/* Quick Stats */}
        {quizzesData?.data && (
          <View style={styles.statsContainer}>
            <View
              style={[
                styles.statCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              <Ionicons name="document-text" size={32} color={theme.primary} />
              <Text style={[styles.statNumber, { color: theme.text }]}>
                {quizzesData.data.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Թեստեր
              </Text>
            </View>
            <View
              style={[
                styles.statCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              <Ionicons name="folder" size={32} color={theme.primary} />
              <Text style={[styles.statNumber, { color: theme.text }]}>
                {tagsData?.data.length || 0}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Կատեգորիաներ
              </Text>
            </View>
          </View>
        )}

        {/* Categories Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Կատեգորիաներ
            </Text>
            <TouchableOpacity onPress={() => router.push('/categories')}>
              <Text style={[styles.seeAll, { color: theme.primary }]}>
                Տեսնել բոլորը
              </Text>
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color={theme.primary} />
            </View>
          ) : (
            <View style={styles.categoriesGrid}>
              {tagsData?.data.slice(0, 6).map((tag) => (
                <View key={tag.id} style={styles.categoryItem}>
                  <CategoryCard
                    tag={tag}
                    onPress={() =>
                      router.push({
                        pathname: '/practice',
                        params: { tagId: tag.id, tagName: tag.name },
                      })
                    }
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  startButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  categoryItem: {
    width: '47%',
  },
  loader: {
    padding: 40,
    alignItems: 'center',
  },
});
