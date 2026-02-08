import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../src/stores/themeStore";
import { colors } from "../src/constants/colors";
import { api } from "../src/lib/api";
import { QuizCard } from "@/src/components/QuizCard";

export default function QuizzesScreen() {
  const router = useRouter();
  const { isDark } = useThemeStore();
  const theme = isDark ? colors.dark : colors.light;

  const { data: quizzes, isLoading } = useQuery({
    queryKey: ["quizzes"],
    queryFn: api.getQuizzes,
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Թեստեր</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={theme.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={quizzes?.data}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}  
          renderItem={({ item }) => (
            <QuizCard
              quiz={item}
              onPress={() =>
                router.push({
                  pathname: "/practice",
                  params: { quizId: item.id },
                })
              }
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 22, fontWeight: "bold" },
  loader: { flex: 1, justifyContent: "center" },
  listContent: { 
    paddingHorizontal: 16, 
    paddingBottom: 20 
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 16, // Տողերի արանքի հեռավորությունը
  },
});

