import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import { useThemeStore } from "../stores/themeStore";
import { colors } from "../constants/colors";
import { Question } from "../types";
const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;

interface QuestionCardProps {
  question: Question;
  selectedAnswer: number | null;
  onAnswerSelect: (index: number) => void;
  showFeedback: boolean;
}

const { width } = Dimensions.get("window"); 
export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  selectedAnswer,
  onAnswerSelect,
  showFeedback,
}) => {
  const { isDark } = useThemeStore();
  const theme = isDark ? colors.dark : colors.light;

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  // Երբ հարցը փոխվում է, մաքրում ենք AI-ի պատասխանը
  useEffect(() => {
    setAiResponse(null);
    setAiLoading(false);
  }, [question]);

  const getAiExplanation = async () => {
    setAiLoading(true);
    setAiResponse(null);

    // Ճիշտ պատասխանը և նկարի առկայության տեղեկությունը
    const correctVariant = question.variants[question.answer].value;
    const hasImage = !!question.image;

    const prompt = `
      ՀԱՐՑ: "${question.question}"
      ՃԻՇՏ ՊԱՏԱՍԽԱՆ: "${correctVariant}"
      ՊԱՇՏՈՆԱԿԱՆ ԿԱՆՈՆ: "${question.description.desc_text}"
      ՆԿԱՐՈՎ ՀԱՐՑ: ${hasImage ? "Այո" : "Ոչ"}

      ՀՐԱՀԱՆԳ: Բացատրիր ՏՐԱՄԱԲԱՆՈՒԹՅՈՒՆԸ, թե ինչու է "${correctVariant}" պատասխանը ճիշտ՝ հիմնվելով ՊԱՇՏՈՆԱԿԱՆ ԿԱՆՈՆԻ վրա:
      
      ԽԻՍՏ ՍԱՀՄԱՆԱՓԱԿՈՒՄՆԵՐ:
      - ՄԻ՛ օգտագործիր "Ուսանող", "Հարց ես տվել", "Պատասխանում եմ" կամ նմանատիպ դիմելաձևեր:
      - ՄԻ՛ կրկնիր "Պաշտոնական կանոն" կամ "Ճիշտ պատասխան" բառերը որպես վերնագիր:
      - Սկսիր ԱՆՄԻՋԱՊԵՍ բուն բացատրությունից:
      - Եթե կա նկար, հաշվի առ դա բացատրության մեջ:
      - Պատասխանը պետք է լինի մաքուր հայերենով, առանց տառասխալների և առավելագույնը 2-3 նախադասություն:
    `;

    try {
      const response = await axios.post(
        BASE_URL,
        {
          model: GROQ_MODEL,
          messages: [
            {
              role: "system",
              content:
                "Դու խիստ և պրոֆեսիոնալ վարորդական հրահանգիչ ես: Պատասխանում ես կարճ, առանց ավելորդությունների և ներածական խոսքերի: Չես օգտագործում 'Այո', 'Ճիշտ է' կամ 'Ուսանող' բառերը: Գրում ես միայն բուն բացատրությունը:",
            },
            { role: "user", content: prompt },
          ],
          temperature: 0, // Որպեսզի լինի կոնկրետ և չշեղվի
        },
        {
          headers: {
            Authorization: `Bearer ${GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 7000,
        }
      );

      // Եթե AI-ն պատասխանը սկսում է մեծատառ "Այո"-ով կամ նմանատիպ բառով, կտրում ենք (extra safety)
      let cleanedContent = response.data.choices[0].message.content.trim();
      cleanedContent = cleanedContent.replace(
        /^(Այո|Ճիշտ է|Իհարկե)[,.\s]*/i,
        ""
      );

      setAiResponse(cleanedContent);
    } catch (error) {
      setAiResponse(
        question.description.desc_text ||
          "Բացատրությունը ժամանակավորապես անհասանելի է:"
      );
    } finally {
      setAiLoading(false);
    }
  };

  const getVariantStyle = (index: number) => {
    if (!showFeedback) {
      return selectedAnswer === index
        ? { backgroundColor: theme.primary + "40", borderColor: theme.primary }
        : { backgroundColor: theme.card, borderColor: theme.border };
    }
    if (index === question.answer)
      return {
        backgroundColor: theme.success + "40",
        borderColor: theme.success,
      };
    if (selectedAnswer === index)
      return { backgroundColor: theme.error + "40", borderColor: theme.error };
    return { backgroundColor: theme.card, borderColor: theme.border };
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.questionText, { color: theme.text }]}>
        {question.question}
      </Text>

      {question.image && (
        <Image
          source={{ uri: `${IMAGE_BASE_URL}${question.image}` }}
          style={styles.image}
          resizeMode="contain"
        />
      )}

      <View style={styles.variantsContainer}>
        {question.variants.map((variant, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.variantButton, getVariantStyle(index)]}
            onPress={() => !showFeedback && onAnswerSelect(index)}
            disabled={showFeedback}
          >
            <Text style={[styles.variantText, { color: theme.text }]}>
              {variant.value}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 1. Պաշտոնական պարզաբանում բազայից (երևում է միանգամից) */}
      {showFeedback && (
        <View style={styles.feedbackSection}>
          <Text style={[
            styles.sectionTitle,
            { color: theme.text },
          ]}>
            Պարզաբանում
          </Text>
          <View
            style={[
              styles.baseExplanation,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.explanationText, { color: theme.text }]}>
              {question.description.desc_text ||
                "Այս հարցի համար պաշտոնական տեքստ առկա չէ:"}
            </Text>
          </View>

          {/* 2. AI Կոճակը և պատասխանը */}
          {!aiResponse && !aiLoading && (
            <TouchableOpacity
              style={[styles.aiButton, { backgroundColor: theme.primary }]}
              onPress={getAiExplanation}
            >
              <Text style={styles.aiButtonText}>
                🪄 Չհասկացա՞ր, հարցրու AI-ին
              </Text>
            </TouchableOpacity>
          )}

          {aiLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={theme.primary} />
              <Text style={{ color: theme.text, marginTop: 5 }}>
                AI-ն վերլուծում է...
              </Text>
            </View>
          )}

          {aiResponse && (
            <View
              style={[
                styles.aiExplanation,
                {
                  backgroundColor: theme.primary + "15",
                  borderColor: theme.primary,
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.primary }]}>
                🤖 AI Պարզաբանում
              </Text>
              <Text style={[styles.explanationText, { color: theme.text }]}>
                {aiResponse}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingBottom: 20 },
  questionText: {
    fontSize: 19,
    fontWeight: "700",
    marginBottom: 15,
    lineHeight: 26,
  },
  image: {
    width: width - 40,
    height: 210,
    borderRadius: 15,
    marginBottom: 20,
    alignSelf: "center",
  },
  variantsContainer: { gap: 10 },
  variantButton: { padding: 16, borderRadius: 12, borderWidth: 2 },
  variantText: { fontSize: 16, fontWeight: "500" },
  feedbackSection: { marginTop: 20, gap: 12 },
  baseExplanation: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  aiExplanation: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderLeftWidth: 5,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 5,
    textTransform: "uppercase",
  },
  explanationText: { fontSize: 15, lineHeight: 22 },
  aiButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 5,
  },
  aiButtonText: { color: "white", fontWeight: "bold", fontSize: 15 },
  loadingContainer: { alignItems: "center", padding: 10 },
});
