import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { showAlert } from '../components/CustomAlert';
import { useAuth } from '../contexts/AuthContext';
import { useColors } from '../hooks/useColors';

export const EditPreferencesScreen = ({ navigation }: any) => {
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 900;
  const colors = useColors();
  const { user, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);

  const [preferences, setPreferences] = useState({
    travelStyle: user?.preferences?.travelStyle || '',
    interests: user?.preferences?.interests || [],
    budgetLevel: user?.preferences?.budgetLevel || '',
    pace: user?.preferences?.pace || '',
  });

  const travelStyles = [
    { value: 'solo', label: 'Solo', icon: '🚶' },
    { value: 'casal', label: 'Casal', icon: '💑' },
    { value: 'familia', label: 'Família', icon: '👨‍👩‍👧‍👦' },
    { value: 'amigos', label: 'Amigos', icon: '👥' },
    { value: 'mochileiro', label: 'Mochileiro', icon: '🎒' },
  ];

  const budgetOptions = [
    { value: 'economico', label: 'Econômico', icon: '💰' },
    { value: 'medio', label: 'Médio', icon: '💳' },
    { value: 'luxo', label: 'Luxo', icon: '💎' },
  ];

  const paceOptions = [
    { value: 'relaxado', label: 'Relaxado', icon: '🧘' },
    { value: 'moderado', label: 'Moderado', icon: '🚶' },
    { value: 'intenso', label: 'Intenso', icon: '🏃' },
  ];

  const interestOptions = [
    { value: 'cultura', label: 'Cultura', icon: '🎭' },
    { value: 'natureza', label: 'Natureza', icon: '🏞️' },
    { value: 'gastronomia', label: 'Gastronomia', icon: '🍽️' },
    { value: 'aventura', label: 'Aventura', icon: '🧗' },
    { value: 'praia', label: 'Praia', icon: '🏖️' },
    { value: 'historia', label: 'História', icon: '🏛️' },
    { value: 'compras', label: 'Compras', icon: '🛍️' },
    { value: 'vida-noturna', label: 'Vida Noturna', icon: '🎉' },
  ];

  const toggleInterest = (interest: string) => {
    setPreferences((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(user?.name || '', user?.avatar, preferences);
      showAlert('Sucesso', 'Preferências salvas!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      showAlert('Erro', 'Erro ao salvar preferências');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {Platform.OS === 'web' && (
        <View style={styles.webHeader}>
          <Text style={[styles.webTitle, { color: colors.text }]}>Preferências de viagem</Text>
          <Text style={[styles.webSubtitle, { color: colors.textSecondary }]}>
            Personalize as sugestões e os roteiros gerados para você.
          </Text>
        </View>
      )}
      <ScrollView
        style={[styles.scrollView, isDesktopWeb && styles.scrollViewWeb]}
        contentContainerStyle={[styles.scrollContent, isDesktopWeb && styles.scrollContentWeb]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.section,
            isDesktopWeb && [
              styles.sectionWeb,
              { backgroundColor: colors.card, borderColor: colors.border },
            ],
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Estilo de Viagem</Text>
          <View style={styles.optionsGrid}>
            {travelStyles.map((style) => (
              <TouchableOpacity
                key={style.value}
                style={[
                  styles.optionButton,
                  isDesktopWeb && styles.optionButtonWeb,
                  {
                    backgroundColor:
                      preferences.travelStyle === style.value
                        ? colors.primary + '20'
                        : colors.backgroundLight,
                    borderColor:
                      preferences.travelStyle === style.value ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setPreferences({ ...preferences, travelStyle: style.value })}
              >
                <Text style={{ fontSize: 20, marginBottom: 4 }}>{style.icon}</Text>
                <Text
                  style={[
                    styles.optionText,
                    {
                      color: preferences.travelStyle === style.value ? colors.primary : colors.text,
                    },
                  ]}
                >
                  {style.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View
          style={[
            styles.section,
            isDesktopWeb && [
              styles.sectionWeb,
              { backgroundColor: colors.card, borderColor: colors.border },
            ],
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Orçamento</Text>
          <View style={styles.optionsGrid}>
            {budgetOptions.map((budget) => (
              <TouchableOpacity
                key={budget.value}
                style={[
                  styles.optionButton,
                  isDesktopWeb && styles.optionButtonWeb,
                  {
                    backgroundColor:
                      preferences.budgetLevel === budget.value
                        ? colors.primary + '20'
                        : colors.backgroundLight,
                    borderColor:
                      preferences.budgetLevel === budget.value ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setPreferences({ ...preferences, budgetLevel: budget.value })}
              >
                <Text style={{ fontSize: 20, marginBottom: 4 }}>{budget.icon}</Text>
                <Text
                  style={[
                    styles.optionText,
                    {
                      color:
                        preferences.budgetLevel === budget.value ? colors.primary : colors.text,
                    },
                  ]}
                >
                  {budget.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View
          style={[
            styles.section,
            isDesktopWeb && [
              styles.sectionWeb,
              { backgroundColor: colors.card, borderColor: colors.border },
            ],
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ritmo da Viagem</Text>
          <View style={styles.optionsGrid}>
            {paceOptions.map((pace) => (
              <TouchableOpacity
                key={pace.value}
                style={[
                  styles.optionButton,
                  isDesktopWeb && styles.optionButtonWeb,
                  {
                    backgroundColor:
                      preferences.pace === pace.value
                        ? colors.primary + '20'
                        : colors.backgroundLight,
                    borderColor: preferences.pace === pace.value ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setPreferences({ ...preferences, pace: pace.value })}
              >
                <Text style={{ fontSize: 20, marginBottom: 4 }}>{pace.icon}</Text>
                <Text
                  style={[
                    styles.optionText,
                    {
                      color: preferences.pace === pace.value ? colors.primary : colors.text,
                    },
                  ]}
                >
                  {pace.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View
          style={[
            styles.section,
            isDesktopWeb && [
              styles.sectionWeb,
              { backgroundColor: colors.card, borderColor: colors.border },
            ],
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Interesses</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
            Selecione um ou mais
          </Text>
          <View style={styles.optionsGrid}>
            {interestOptions.map((interest) => (
              <TouchableOpacity
                key={interest.value}
                style={[
                  styles.optionButton,
                  isDesktopWeb && styles.optionButtonWeb,
                  {
                    backgroundColor: preferences.interests.includes(interest.value)
                      ? colors.primary + '20'
                      : colors.backgroundLight,
                    borderColor: preferences.interests.includes(interest.value)
                      ? colors.primary
                      : colors.border,
                  },
                ]}
                onPress={() => toggleInterest(interest.value)}
              >
                <Text style={{ fontSize: 20, marginBottom: 4 }}>{interest.icon}</Text>
                <Text
                  style={[
                    styles.optionText,
                    {
                      color: preferences.interests.includes(interest.value)
                        ? colors.primary
                        : colors.text,
                    },
                  ]}
                >
                  {interest.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          isDesktopWeb && styles.footerWeb,
          {
            backgroundColor: isDesktopWeb ? colors.background : colors.card,
            borderTopColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.saveButton,
            isDesktopWeb && styles.saveButtonWeb,
            { backgroundColor: colors.primary },
          ]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>Salvar Preferências</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  scrollViewWeb: {
    padding: 0,
  },
  scrollContent: {
    paddingBottom: 8,
  },
  scrollContentWeb: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 16,
  },
  webHeader: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingTop: 24,
  },
  webTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  webSubtitle: {
    fontSize: 14,
    marginTop: 6,
  },
  section: {
    marginBottom: 24,
  },
  sectionWeb: {
    width: '48%',
    borderWidth: 1,
    borderRadius: 8,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 12,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    minWidth: 100,
  },
  optionButtonWeb: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 120,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  footerWeb: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    alignItems: 'flex-end',
    borderTopWidth: 0,
    paddingHorizontal: 28,
    paddingBottom: 24,
  },
  saveButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonWeb: {
    width: 280,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
