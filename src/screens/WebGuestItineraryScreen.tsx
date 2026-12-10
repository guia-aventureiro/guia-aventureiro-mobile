import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { PlaceAutocomplete } from '../components/PlaceAutocomplete';
import { DateInput } from '../platform/DateInput';
import { WebSiteFooter, WebSiteHeader } from '../components/WebSiteChrome';
import { useColors } from '../hooks/useColors';
import { Ionicons } from '@expo/vector-icons';

type BudgetLevel = 'economico' | 'medio' | 'luxo';
type TravelStyle = 'solo' | 'casal' | 'familia' | 'amigos' | 'mochileiro';

interface GuestDraft {
  city: string;
  country: string;
  startDate: string;
  endDate: string;
  budgetLevel: BudgetLevel;
  travelStyle: TravelStyle;
}

const DRAFT_KEY = 'guestItineraryDraft';
const readDraft = (): Partial<GuestDraft> => {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) || '{}');
  } catch {
    return {};
  }
};

const budgetOptions: Array<{ value: BudgetLevel; label: string; icon: string }> = [
  { value: 'economico', label: 'Econômico', icon: '💰' },
  { value: 'medio', label: 'Médio', icon: '💳' },
  { value: 'luxo', label: 'Luxo', icon: '💎' },
];

const travelOptions: Array<{ value: TravelStyle; label: string; icon: string }> = [
  { value: 'solo', label: 'Solo', icon: '🚶' },
  { value: 'casal', label: 'Casal', icon: '💑' },
  { value: 'familia', label: 'Família', icon: '👨‍👩‍👧‍👦' },
  { value: 'amigos', label: 'Amigos', icon: '👥' },
  { value: 'mochileiro', label: 'Mochileiro', icon: '🎒' },
];

export const WebGuestItineraryScreen = ({ navigation }: any) => {
  const colors = useColors();
  const draft = readDraft();
  const [city, setCity] = useState(draft.city || '');
  const [country, setCountry] = useState(draft.country || '');
  const [startDate, setStartDate] = useState(draft.startDate || '');
  const [endDate, setEndDate] = useState(draft.endDate || '');
  const [budgetLevel, setBudgetLevel] = useState<BudgetLevel>(draft.budgetLevel || 'medio');
  const [travelStyle, setTravelStyle] = useState<TravelStyle>(draft.travelStyle || 'solo');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyHeight = document.body.style.height;
    const previousHtmlHeight = document.documentElement.style.height;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.height = '100%';
    document.documentElement.style.height = '100%';

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.height = previousBodyHeight;
      document.documentElement.style.height = previousHtmlHeight;
    };
  }, []);

  const continueToAccount = () => {
    if (!city.trim() || !country.trim()) {
      setFormError('Escolha um destino para continuar.');
      return;
    }
    if (!startDate || !endDate) {
      setFormError('Informe as datas da viagem para continuar.');
      return;
    }

    const guestDraft: GuestDraft = {
      city: city.trim(),
      country: country.trim(),
      startDate,
      endDate,
      budgetLevel,
      travelStyle,
    };

    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(guestDraft));
    navigation.navigate('Signup');
  };

  const selectDestination = (details: { city: string; country: string }) => {
    setCity(details.city);
    setCountry(details.country);
    setFormError('');
  };

  const renderChoices = <T extends string>(
    options: Array<{ value: T; label: string; icon: string }>,
    selected: T,
    onSelect: (value: T) => void
  ) => (
    <View style={styles.optionsRow}>
      {options.map((option) => {
        const active = selected === option.value;
        return (
          <TouchableOpacity
            key={option.value}
            onPress={() => onSelect(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            style={[
              styles.option,
              {
                backgroundColor: active ? '#E8F2F4' : colors.card,
                borderColor: active ? colors.primary : colors.border,
              },
            ]}
          >
            <Text style={styles.optionIcon}>{option.icon}</Text>
            <Text style={[styles.optionLabel, { color: active ? colors.primary : colors.text }]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <View
      style={[
        styles.root,
        Platform.OS === 'web' && (styles.webRoot as object),
        { backgroundColor: colors.background },
      ]}
    >
      <WebSiteHeader navigation={navigation} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
        bounces={false}
        nestedScrollEnabled
      >
        <View style={styles.intro}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                window.history.back();
                return;
              }
              navigation.navigate('Landing');
            }}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={18} color={colors.primary} />
            <Text style={[styles.backText, { color: colors.primary }]}>Voltar</Text>
          </TouchableOpacity>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>COMECE SEM COMPLICAÇÃO</Text>
          <Text style={[styles.title, { color: colors.text }]}>Vamos planejar sua viagem.</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Escolha o destino e conte como quer viajar. Você cria a conta só antes da geração do
            roteiro.
          </Text>
        </View>

        <View style={styles.columns}>
          <View style={styles.mainColumn}>
            <View
              style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>1. Destino e datas</Text>
              <PlaceAutocomplete
                label="Buscar cidade"
                placeholder="Digite uma cidade, como Turim"
                onPlaceSelected={selectDestination}
                initialValue={city && country ? `${city}, ${country}` : ''}
                testID="guest-destination"
              />
              <View style={styles.manualInputs}>
                <Input
                  label="Cidade"
                  placeholder="Ex.: Turim"
                  value={city}
                  onChangeText={setCity}
                  containerStyle={styles.halfInput}
                  testID="guest-city"
                />
                <Input
                  label="País"
                  placeholder="Ex.: Itália"
                  value={country}
                  onChangeText={setCountry}
                  containerStyle={styles.halfInput}
                  testID="guest-country"
                />
              </View>
              <View style={styles.manualInputs}>
                <DateInput
                  label="Data de início"
                  value={startDate}
                  onChangeText={setStartDate}
                  testID="guest-start-date"
                />
                <DateInput
                  label="Data de término"
                  value={endDate}
                  onChangeText={setEndDate}
                  testID="guest-end-date"
                />
              </View>
            </View>

            <View
              style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>2. Orçamento</Text>
              {renderChoices<BudgetLevel>(budgetOptions, budgetLevel, setBudgetLevel)}
            </View>

            <View
              style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>3. Estilo de viagem</Text>
              {renderChoices<TravelStyle>(travelOptions, travelStyle, setTravelStyle)}
            </View>
          </View>

          <View style={[styles.summary, { backgroundColor: '#173B40' }]}>
            <Text style={styles.summaryEyebrow}>PRÓXIMO PASSO</Text>
            <Text style={styles.summaryTitle}>Seu roteiro começa aqui.</Text>
            <Text style={styles.summaryText}>
              Depois de criar sua conta, a IA monta uma primeira versão para você revisar e
              personalizar.
            </Text>
            {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
            <Button
              title="Continuar com cadastro"
              onPress={continueToAccount}
              style={styles.continueButton}
              testID="guest-continue-signup"
            />
            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.loginLink}>
              <Text style={styles.loginText}>
                Já tenho uma conta <Text style={styles.loginTextBold}>Entrar</Text>
              </Text>
            </TouchableOpacity>
            <Text style={styles.costNote}>
              A geração só começa depois do login e usa os limites do seu plano.
            </Text>
          </View>
        </View>
      </ScrollView>
      <WebSiteFooter />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, width: '100%' },
  webRoot: { height: '100vh', minHeight: '100vh', overflow: 'hidden' } as any,
  scroll: {
    width: '100%',
    height: 'calc(100vh - 164px)',
    maxHeight: 'calc(100vh - 164px)',
    minHeight: 240,
    overflowY: 'scroll',
  } as any,
  page: {
    width: '100%',
    maxWidth: 1320,
    alignSelf: 'center',
    paddingHorizontal: 32,
    paddingVertical: 36,
    flexGrow: 1,
  },
  intro: { maxWidth: 760, marginBottom: 28 },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  backText: { fontSize: 14, fontWeight: '600' },
  eyebrow: { fontSize: 11, fontWeight: '800', marginBottom: 10 },
  title: { fontSize: 32, lineHeight: 40, fontWeight: '800' },
  description: { fontSize: 15, lineHeight: 23, marginTop: 10 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 24 },
  mainColumn: { flex: 1, minWidth: 0, gap: 16 },
  section: { padding: 22, borderWidth: 1, borderRadius: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 18 },
  manualInputs: { flexDirection: 'row', gap: 14 },
  halfInput: { flex: 1, minWidth: 0 },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: {
    minWidth: 122,
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 13,
    paddingHorizontal: 14,
    alignItems: 'center',
    gap: 7,
  },
  optionIcon: { fontSize: 22 },
  optionLabel: { fontSize: 13, fontWeight: '600' },
  summary: { width: 310, borderRadius: 8, padding: 22 },
  summaryEyebrow: { color: '#BFD7D7', fontSize: 10, fontWeight: '800', marginBottom: 9 },
  summaryTitle: { color: '#FFFFFF', fontSize: 22, lineHeight: 28, fontWeight: '800' },
  summaryText: { color: '#D9E7E6', fontSize: 14, lineHeight: 21, marginTop: 12 },
  continueButton: { width: '100%', marginTop: 24 },
  loginLink: { alignItems: 'center', paddingVertical: 14 },
  loginText: { color: '#D9E7E6', fontSize: 13 },
  loginTextBold: { color: '#FFFFFF', fontWeight: '800' },
  costNote: { color: '#BFD7D7', fontSize: 11, lineHeight: 16, marginTop: 6 },
  errorText: { color: '#FFC3AE', fontSize: 13, fontWeight: '600', marginTop: 14 },
});
