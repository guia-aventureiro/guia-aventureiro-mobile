// mobile/src/screens/WebLandingScreen.tsx
// Public web entry point. Native users continue through the existing onboarding.
import React from 'react';
import {
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '../hooks/useColors';
import { WebSiteFooter, WebSiteHeader } from '../components/WebSiteChrome';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=2000&auto=format&fit=crop&q=85';

const steps = [
  {
    number: '01',
    title: 'Escolha o destino',
    description: 'Informe cidade, datas, estilo de viagem e faixa de orçamento.',
  },
  {
    number: '02',
    title: 'Receba um ponto de partida',
    description: 'A IA organiza uma sugestão de roteiro por dia para você revisar.',
  },
  {
    number: '03',
    title: 'Ajuste e acompanhe',
    description: 'Edite o plano, registre despesas e compartilhe o roteiro.',
  },
];

export const WebLandingScreen = ({ navigation }: any) => {
  const colors = useColors();
  const { width, height } = useWindowDimensions();
  const isWide = width >= 820;

  const goToGuestItinerary = () => navigation.navigate('GuestItinerary');
  const goToLogin = () => navigation.navigate('Login');

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView style={{ height }} showsVerticalScrollIndicator={false}>
        <WebSiteHeader navigation={navigation} />

        <ImageBackground
          source={{ uri: HERO_IMAGE }}
          style={[styles.hero, { minHeight: isWide ? 520 : 560 }]}
          resizeMode="cover"
          accessibilityLabel="Vista do Rio de Janeiro entre montanhas e mar"
        >
          <View style={styles.heroShade} />
          <View style={[styles.heroContent, isWide && styles.heroContentWide]}>
            <Text style={styles.eyebrow}>PLANEJE COM CLAREZA. VIAJE COM LIBERDADE.</Text>
            <Text style={[styles.heroTitle, isWide && styles.heroTitleWide]}>
              Sua próxima viagem começa com um bom plano.
            </Text>
            <Text style={styles.heroDescription}>
              Crie um roteiro personalizado, ajuste cada dia e acompanhe os gastos em um só lugar.
            </Text>
            <View style={styles.heroActions}>
              <TouchableOpacity
                onPress={goToGuestItinerary}
                style={styles.primaryCta}
                accessibilityRole="button"
                testID="web-landing-signup"
              >
                <Text style={styles.primaryCtaText}>Começar meu roteiro</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={goToLogin}
                style={styles.secondaryCta}
                accessibilityRole="button"
                testID="web-landing-login"
              >
                <Text style={styles.secondaryCtaText}>Já tenho uma conta</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.heroNote}>Você revisa e decide. A IA só ajuda a começar.</Text>
          </View>
          <View style={styles.photoCredit}>
            <Text style={styles.photoCreditText}>Inspiração: Rio de Janeiro, Brasil</Text>
          </View>
        </ImageBackground>

        <View style={[styles.intro, isWide && styles.contentWide]}>
          <Text style={[styles.sectionEyebrow, { color: colors.primary }]}>DO PLANO À VIAGEM</Text>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Menos pesquisa espalhada. Mais viagem do seu jeito.
          </Text>
          <Text style={[styles.sectionDescription, { color: colors.textSecondary }]}>
            O Guia organiza as primeiras ideias e deixa o controle com você: personalize o roteiro,
            confira as sugestões e mantenha o orçamento visível.
          </Text>
        </View>

        <View style={[styles.steps, isWide && styles.stepsWide]}>
          {steps.map((step) => (
            <View key={step.number} style={[styles.step, { borderTopColor: colors.primary }]}>
              <Text style={[styles.stepNumber, { color: colors.primary }]}>{step.number}</Text>
              <Text style={[styles.stepTitle, { color: colors.text }]}>{step.title}</Text>
              <Text style={[styles.stepDescription, { color: colors.textSecondary }]}>
                {step.description}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.previewSection}>
          <View style={[styles.previewIntro, isWide && styles.contentWide]}>
            <Text style={[styles.sectionEyebrow, { color: colors.primary }]}>
              VEJA O GUIA EM AÇÃO
            </Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Da sua área de viagens à criação do roteiro.
            </Text>
            <Text style={[styles.sectionDescription, { color: colors.textSecondary }]}>
              Organize seus planos e comece uma nova viagem com as informações que importam para
              você.
            </Text>
          </View>

          <View style={[styles.previewGrid, isWide && styles.previewGridWide]}>
            <View
              style={[
                styles.previewPanel,
                { backgroundColor: colors.white, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.previewLabel, { color: colors.primary }]}>ÁREA LOGADA</Text>
              <Text style={[styles.previewTitle, { color: colors.text }]}>
                Seus roteiros em um só lugar
              </Text>
              <View style={[styles.previewWindow, { borderColor: colors.border }]}>
                <View style={[styles.previewWindowBar, { borderBottomColor: colors.border }]}>
                  <View style={styles.previewWindowDots}>
                    <View style={[styles.previewDot, { backgroundColor: '#E87852' }]} />
                    <View style={[styles.previewDot, { backgroundColor: '#E7B84B' }]} />
                    <View style={[styles.previewDot, { backgroundColor: '#5DAB7D' }]} />
                  </View>
                  <Text style={[styles.previewAddress, { color: colors.textSecondary }]}>
                    guia-aventureiro.app
                  </Text>
                </View>
                <View style={styles.previewScreen}>
                  <View style={styles.previewDashboardHeader}>
                    <Text style={[styles.previewGreeting, { color: colors.text }]}>
                      Olá, viajante!
                    </Text>
                    <View style={[styles.previewNewButton, { backgroundColor: colors.primary }]}>
                      <Text style={styles.previewNewButtonText}>+ Criar roteiro</Text>
                    </View>
                  </View>
                  <Text style={[styles.previewOverline, { color: colors.textSecondary }]}>
                    MEUS ROTEIROS
                  </Text>
                  <View
                    style={[
                      styles.previewTripCard,
                      { borderColor: colors.border, backgroundColor: colors.white },
                    ]}
                  >
                    <ImageBackground
                      source={{ uri: HERO_IMAGE }}
                      style={styles.previewTripImage}
                      resizeMode="cover"
                    >
                      <View style={styles.previewAiBadge}>
                        <Text style={styles.previewAiBadgeText}>✦ IA</Text>
                      </View>
                    </ImageBackground>
                    <View style={styles.previewTripContent}>
                      <Text style={[styles.previewTripName, { color: colors.text }]}>
                        Uma semana no Rio
                      </Text>
                      <Text style={[styles.previewTripMeta, { color: colors.textSecondary }]}>
                        Rio de Janeiro, Brasil
                      </Text>
                      <Text style={[styles.previewTripMeta, { color: colors.textSecondary }]}>
                        10–16 jun · 7 dias
                      </Text>
                      <View style={styles.previewStatusRow}>
                        <View style={styles.previewStatusBadge}>
                          <Text style={styles.previewStatusText}>Planejando</Text>
                        </View>
                        <Text style={[styles.previewTripMeta, { color: colors.textSecondary }]}>
                          Orçamento visível
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
              <Text style={[styles.previewCaption, { color: colors.textSecondary }]}>
                Prévia ilustrativa da área logada
              </Text>
            </View>

            <View
              style={[
                styles.previewPanel,
                { backgroundColor: colors.white, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.previewLabel, { color: colors.primary }]}>NOVO ROTEIRO</Text>
              <Text style={[styles.previewTitle, { color: colors.text }]}>
                Você escolhe como quer viajar
              </Text>
              <View style={[styles.previewWindow, { borderColor: colors.border }]}>
                <View style={[styles.previewWindowBar, { borderBottomColor: colors.border }]}>
                  <View style={styles.previewWindowDots}>
                    <View style={[styles.previewDot, { backgroundColor: '#E87852' }]} />
                    <View style={[styles.previewDot, { backgroundColor: '#E7B84B' }]} />
                    <View style={[styles.previewDot, { backgroundColor: '#5DAB7D' }]} />
                  </View>
                  <Text style={[styles.previewAddress, { color: colors.textSecondary }]}>
                    Criar roteiro com IA
                  </Text>
                </View>
                <View style={styles.previewForm}>
                  <View style={styles.previewField}>
                    <Text style={[styles.previewFieldLabel, { color: colors.textSecondary }]}>
                      DESTINO
                    </Text>
                    <Text style={[styles.previewFieldValue, { color: colors.text }]}>
                      Rio de Janeiro, Brasil
                    </Text>
                  </View>
                  <View style={styles.previewField}>
                    <Text style={[styles.previewFieldLabel, { color: colors.textSecondary }]}>
                      DATAS
                    </Text>
                    <Text style={[styles.previewFieldValue, { color: colors.text }]}>
                      10 jun – 16 jun
                    </Text>
                  </View>
                  <View style={styles.previewFormRow}>
                    <View style={[styles.previewField, styles.previewHalfField]}>
                      <Text style={[styles.previewFieldLabel, { color: colors.textSecondary }]}>
                        ORÇAMENTO
                      </Text>
                      <Text style={[styles.previewFieldValue, { color: colors.text }]}>Médio</Text>
                    </View>
                    <View style={[styles.previewField, styles.previewHalfField]}>
                      <Text style={[styles.previewFieldLabel, { color: colors.textSecondary }]}>
                        ESTILO
                      </Text>
                      <Text style={[styles.previewFieldValue, { color: colors.text }]}>Casal</Text>
                    </View>
                  </View>
                  <View style={[styles.previewGenerateButton, { backgroundColor: colors.primary }]}>
                    <Text style={styles.previewGenerateButtonText}>Gerar roteiro com IA</Text>
                  </View>
                </View>
              </View>
              <Text style={[styles.previewCaption, { color: colors.textSecondary }]}>
                Prévia ilustrativa da criação
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.budgetBand, { backgroundColor: '#E8F2F4' }]}>
          <View style={[styles.budgetContent, isWide && styles.contentWide]}>
            <View style={styles.budgetCopy}>
              <Text style={[styles.sectionEyebrow, { color: colors.primary }]}>
                ORÇAMENTO À VISTA
              </Text>
              <Text style={[styles.budgetTitle, { color: colors.text }]}>
                Planeje. Registre. Reavalie.
              </Text>
              <Text style={[styles.sectionDescription, { color: colors.textSecondary }]}>
                Veja a estimativa da viagem e registre despesas por categoria para acompanhar o que
                já foi gasto e o que ainda resta.
              </Text>
            </View>
            <View style={[styles.budgetExample, { backgroundColor: colors.white }]}>
              <View style={styles.budgetRow}>
                <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Estimado</Text>
                <Text style={[styles.budgetValue, { color: colors.text }]}>Seu plano</Text>
              </View>
              <View style={styles.budgetRule} />
              <View style={styles.budgetRow}>
                <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Gastos</Text>
                <Text style={[styles.budgetValue, { color: colors.primary }]}>Por categoria</Text>
              </View>
              <View style={styles.budgetRule} />
              <View style={styles.budgetRow}>
                <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Controle</Text>
                <Text style={[styles.budgetValue, { color: '#287A55' }]}>Sempre visível</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.finalCta, isWide && styles.contentWide]}>
          <Text style={[styles.finalTitle, { color: colors.text }]}>
            Comece pelo próximo destino.
          </Text>
          <Text style={[styles.finalDescription, { color: colors.textSecondary }]}>
            Monte uma primeira versão do roteiro e personalize o que importa para você.
          </Text>
          <TouchableOpacity
            onPress={goToGuestItinerary}
            style={[styles.navCta, { backgroundColor: colors.primary }]}
            accessibilityRole="button"
          >
            <Text style={styles.navCtaText}>Criar minha conta</Text>
          </TouchableOpacity>
        </View>

        <WebSiteFooter />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  navCta: { paddingVertical: 11, paddingHorizontal: 18, borderRadius: 8 },
  navCtaText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  hero: { width: '100%', justifyContent: 'center', overflow: 'hidden' },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(7, 24, 31, 0.48)' },
  heroContent: {
    width: '100%',
    maxWidth: 760,
    paddingHorizontal: 28,
    paddingVertical: 54,
    alignSelf: 'center',
  },
  heroContentWide: { paddingHorizontal: 56 },
  eyebrow: { color: '#D8F0E7', fontSize: 12, fontWeight: '700', marginBottom: 18 },
  heroTitle: { color: '#FFFFFF', fontSize: 42, lineHeight: 49, fontWeight: '800', maxWidth: 670 },
  heroTitleWide: { fontSize: 58, lineHeight: 66 },
  heroDescription: { color: '#F1F5F3', fontSize: 17, lineHeight: 26, maxWidth: 550, marginTop: 16 },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    marginTop: 26,
  },
  primaryCta: {
    backgroundColor: '#E87852',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  primaryCtaText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryCta: { paddingVertical: 14, paddingHorizontal: 16 },
  secondaryCtaText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  heroNote: { color: '#E3EAE7', fontSize: 13, marginTop: 18 },
  photoCredit: {
    position: 'absolute',
    right: 16,
    bottom: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 4,
  },
  photoCreditText: { color: '#FFFFFF', fontSize: 11 },
  intro: {
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 32,
  },
  contentWide: { paddingHorizontal: 40 },
  sectionEyebrow: { fontSize: 12, fontWeight: '700', marginBottom: 12 },
  sectionTitle: { fontSize: 30, lineHeight: 37, fontWeight: '700', maxWidth: 680 },
  sectionDescription: { fontSize: 16, lineHeight: 25, maxWidth: 680, marginTop: 12 },
  steps: {
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingBottom: 64,
    gap: 18,
  },
  stepsWide: { flexDirection: 'row', gap: 28, paddingHorizontal: 40 },
  step: { flex: 1, borderTopWidth: 3, paddingTop: 16, minWidth: 0 },
  stepNumber: { fontSize: 13, fontWeight: '800', marginBottom: 14 },
  stepTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  stepDescription: { fontSize: 14, lineHeight: 22 },
  previewSection: {
    width: '100%',
    backgroundColor: '#F4F7F6',
    paddingVertical: 56,
    paddingHorizontal: 24,
  },
  previewIntro: { width: '100%', maxWidth: 1000, alignSelf: 'center', marginBottom: 28 },
  previewGrid: { width: '100%', maxWidth: 1000, alignSelf: 'center', gap: 20 },
  previewGridWide: { flexDirection: 'row', alignItems: 'stretch' },
  previewPanel: { flex: 1, minWidth: 0, borderWidth: 1, borderRadius: 8, padding: 18 },
  previewLabel: { fontSize: 11, fontWeight: '800', marginBottom: 8 },
  previewTitle: { fontSize: 19, lineHeight: 25, fontWeight: '700', marginBottom: 16 },
  previewWindow: { borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
  previewWindowBar: {
    minHeight: 34,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
  },
  previewWindowDots: { flexDirection: 'row', gap: 4 },
  previewDot: { width: 7, height: 7, borderRadius: 4 },
  previewAddress: { fontSize: 10 },
  previewScreen: { padding: 12 },
  previewDashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  previewGreeting: { fontSize: 14, fontWeight: '700' },
  previewNewButton: { paddingHorizontal: 9, paddingVertical: 7, borderRadius: 5 },
  previewNewButtonText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  previewOverline: { fontSize: 9, fontWeight: '700', marginBottom: 7 },
  previewTripCard: { borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
  previewTripImage: {
    height: 96,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    padding: 8,
  },
  previewAiBadge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  previewAiBadgeText: { color: '#287A55', fontSize: 9, fontWeight: '700' },
  previewTripContent: { padding: 11 },
  previewTripName: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
  previewTripMeta: { fontSize: 10, lineHeight: 16 },
  previewStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  previewStatusBadge: {
    backgroundColor: '#E8F2F4',
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  previewStatusText: { color: '#276B73', fontSize: 9, fontWeight: '700' },
  previewCaption: { fontSize: 10, marginTop: 10 },
  previewForm: { padding: 12, gap: 10 },
  previewField: {
    borderWidth: 1,
    borderColor: '#D9E1E2',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  previewFieldLabel: { fontSize: 8, fontWeight: '700', marginBottom: 4 },
  previewFieldValue: { fontSize: 11, fontWeight: '600' },
  previewFormRow: { flexDirection: 'row', gap: 8 },
  previewHalfField: { flex: 1, minWidth: 0 },
  previewGenerateButton: {
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 5,
    marginTop: 2,
  },
  previewGenerateButtonText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  budgetBand: { width: '100%', paddingVertical: 50, paddingHorizontal: 24 },
  budgetContent: { width: '100%', maxWidth: 1000, alignSelf: 'center', gap: 30 },
  budgetCopy: { flex: 1 },
  budgetTitle: { fontSize: 27, lineHeight: 34, fontWeight: '700' },
  budgetExample: {
    width: '100%',
    maxWidth: 470,
    padding: 18,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 9 },
  budgetLabel: { fontSize: 14 },
  budgetValue: { fontSize: 14, fontWeight: '700' },
  budgetRule: { height: StyleSheet.hairlineWidth, backgroundColor: '#D7E1E3' },
  finalCta: {
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 58,
    alignItems: 'flex-start',
  },
  finalTitle: { fontSize: 28, fontWeight: '700' },
  finalDescription: { fontSize: 15, lineHeight: 23, marginTop: 9, marginBottom: 20 },
});
