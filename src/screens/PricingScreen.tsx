// mobile/src/screens/PricingScreen.tsx
import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../hooks/useColors';
import { usePlans, useMySubscription } from '../hooks/useSubscription';
import { Button } from '../components/Button';
import { PlanBadge } from '../components/PlanBadge';
import { Plan, BillingCycle, PlanDetails } from '../types/subscription';
import { showAlert } from '../components/CustomAlert';
import * as subscriptionService from '../services/subscriptionService';

export const PricingScreen = ({ navigation }: any) => {
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 900;
  const colors = useColors();
  const { data: plansData, isLoading: loadingPlans } = usePlans();
  const {
    data: subscriptionData,
    isLoading: loadingSub,
    refetch: refetchSubscription,
  } = useMySubscription();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const currentPlan = subscriptionData?.subscription?.plan || 'free';
  const plans = plansData?.plans || [];

  // Refetch ao ganhar foco para sempre mostrar dados atualizados
  useFocusEffect(
    useCallback(() => {
      console.log('👁️ PricingScreen GANHOU FOCO - refetching subscription...');
      refetchSubscription();
    }, [refetchSubscription])
  );

  /**
   * Abre Stripe Checkout para assinar Premium
   */
  const handleSubscribePremium = async () => {
    try {
      setCheckoutLoading(true);
      navigation.navigate('UpgradeWebview');
    } catch (error: any) {
      console.error('Erro ao criar checkout:', error);

      if (error.response?.data?.error === 'already_premium') {
        showAlert('Aviso', 'Você já possui o plano Premium ativo!');
      } else {
        showAlert(
          'Erro',
          error.response?.data?.message || 'Erro ao abrir checkout. Tente novamente.'
        );
      }
    } finally {
      setCheckoutLoading(false);
    }
  };

  /**
   * Abre Customer Portal para gerenciar assinatura
   */
  const handleManageSubscription = async () => {
    try {
      setPortalLoading(true);

      // Obter URL do Customer Portal
      const { url } = await subscriptionService.getCustomerPortalUrl(
        Platform.OS === 'web' ? 'web' : undefined
      );

      // Abrir Customer Portal (web: nova aba do navegador)
      if (Platform.OS === 'web') {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        const supported = await Linking.canOpenURL(url);
        if (supported) {
          await Linking.openURL(url);
        } else {
          throw new Error('Não foi possível abrir o navegador');
        }
      }
    } catch (error: any) {
      console.error('Erro ao abrir portal:', error);
      showAlert(
        'Erro',
        error.response?.data?.message ||
          'Erro ao abrir gerenciamento de assinatura. Tente novamente.'
      );
    } finally {
      setPortalLoading(false);
    }
  };

  const handleUpgrade = async (targetPlan: Plan) => {
    if (targetPlan === currentPlan) {
      showAlert('Aviso', 'Você já está neste plano!');
      return;
    }

    // Premium: abrir Stripe Checkout
    if (targetPlan === 'premium') {
      await handleSubscribePremium();
      return;
    }

    showAlert(
      'Plano indisponível',
      'Neste momento, apenas o upgrade para Premium está disponível pelo checkout seguro.'
    );
  };

  const renderPlanCard = (plan: PlanDetails) => {
    const isCurrentPlan = plan.id === currentPlan;
    const price = billingCycle === 'monthly' ? plan.price.monthly : plan.price.yearly;
    const pricePerMonth = billingCycle === 'yearly' ? price / 12 : price;

    return (
      <View
        key={plan.id}
        style={[
          styles.planCard,
          isDesktopWeb && styles.planCardWeb,
          { backgroundColor: colors.card, borderColor: colors.border },
          plan.popular && styles.popularCard,
          isCurrentPlan && [styles.currentPlanCard, { borderColor: colors.primary }],
        ]}
      >
        {/* Popular Badge */}
        {plan.popular && (
          <View style={[styles.popularBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.popularText}>⭐ Mais Popular</Text>
          </View>
        )}

        {/* Header */}
        <View style={styles.cardHeader}>
          <Text style={[styles.planName, { color: colors.text }]}>{plan.name}</Text>
          {isCurrentPlan && <PlanBadge plan={plan.id} size="small" />}
        </View>

        {/* Price */}
        <View style={styles.priceContainer}>
          {price === 0 ? (
            <Text style={[styles.priceMain, { color: colors.text }]}>Gratuito</Text>
          ) : (
            <>
              <Text style={[styles.currency, { color: colors.textSecondary }]}>R$</Text>
              <Text style={[styles.priceMain, { color: colors.text }]}>{Math.floor(price)}</Text>
              <Text style={[styles.priceCents, { color: colors.textSecondary }]}>
                ,{(price % 1).toFixed(2).split('.')[1]}
              </Text>
              <Text style={[styles.pricePeriod, { color: colors.textSecondary }]}>
                /{billingCycle === 'monthly' ? 'mês' : 'ano'}
              </Text>
            </>
          )}
        </View>

        {billingCycle === 'yearly' && price > 0 && plan.savings && (
          <View style={styles.savingsContainer}>
            <Ionicons name="pricetag" size={14} color={colors.success} />
            <Text style={[styles.savingsText, { color: colors.success }]}>
              Economize {plan.savings.percentage}% (R$ {plan.savings.absolute.toFixed(2)})
            </Text>
          </View>
        )}

        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {plan.description}
        </Text>

        {/* Features */}
        <View style={styles.featuresContainer}>
          {plan.highlights.map((highlight, index) => (
            <View key={index} style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={[styles.featureText, { color: colors.text }]}>{highlight}</Text>
            </View>
          ))}
        </View>

        {/* CTA Button */}
        <Button
          title={isCurrentPlan ? 'Plano Atual' : plan.cta}
          onPress={() => handleUpgrade(plan.id)}
          disabled={isCurrentPlan || checkoutLoading}
          loading={checkoutLoading}
          variant={plan.popular ? 'primary' : 'outline'}
        />
      </View>
    );
  };

  /**
   * FAQ Section
   */
  const faqItems = [
    {
      question: 'Posso cancelar a qualquer momento?',
      answer:
        'Sim! Você pode cancelar sua assinatura a qualquer momento sem taxas. O acesso continuará até o fim do período pago.',
    },
    {
      question: 'O que acontece com meus roteiros se eu cancelar?',
      answer:
        'Você mantém acesso a todos os roteiros criados. Apenas o limite de criação volta para 5 roteiros ativos.',
    },
    {
      question: 'Como funciona o pagamento?',
      answer:
        'Os pagamentos são processados de forma segura pelo Stripe. Aceitamos cartões de crédito e débito. Você receberá um recibo por email.',
    },
    {
      question: 'Posso fazer upgrade/downgrade depois?',
      answer:
        'Sim! Você pode fazer upgrade a qualquer momento. Para downgrade, basta cancelar e aguardar o fim do período pago.',
    },
  ];

  const renderFaqItem = (item: (typeof faqItems)[0], index: number) => {
    const isExpanded = expandedFaq === index;

    return (
      <TouchableOpacity
        key={index}
        style={[styles.faqItem, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => setExpandedFaq(isExpanded ? null : index)}
        activeOpacity={0.7}
      >
        <View style={styles.faqHeader}>
          <Text style={[styles.faqQuestion, { color: colors.text }]}>{item.question}</Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.textSecondary}
          />
        </View>
        {isExpanded && (
          <Text style={[styles.faqAnswer, { color: colors.textSecondary }]}>{item.answer}</Text>
        )}
      </TouchableOpacity>
    );
  };

  if (loadingPlans || loadingSub) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
        edges={['top']}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Carregando planos...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={[styles.header, isDesktopWeb && styles.headerWeb]}>
        <TouchableOpacity
          onPress={() => {
            if (Platform.OS === 'web' && navigation.getState().routeNames.includes('ProfileMain')) {
              navigation.navigate('ProfileMain');
            } else {
              navigation.goBack();
            }
          }}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Planos</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, isDesktopWeb && styles.scrollContentWeb]}
      >
        {/* Billing Cycle Toggle */}
        <View style={[styles.cycleContainer, isDesktopWeb && styles.cycleContainerWeb]}>
          <TouchableOpacity
            style={[
              styles.cycleButton,
              { backgroundColor: colors.card, borderColor: colors.border },
              billingCycle === 'monthly' && [
                styles.cycleButtonActive,
                { backgroundColor: colors.primary },
              ],
            ]}
            onPress={() => setBillingCycle('monthly')}
          >
            <Text
              style={[
                styles.cycleButtonText,
                { color: billingCycle === 'monthly' ? colors.white : colors.text },
              ]}
            >
              Mensal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.cycleButton,
              { backgroundColor: colors.card, borderColor: colors.border },
              billingCycle === 'yearly' && [
                styles.cycleButtonActive,
                { backgroundColor: colors.primary },
              ],
            ]}
            onPress={() => setBillingCycle('yearly')}
          >
            <Text
              style={[
                styles.cycleButtonText,
                { color: billingCycle === 'yearly' ? colors.white : colors.text },
              ]}
            >
              Anual
            </Text>
            <View style={[styles.discountBadge, { backgroundColor: colors.success }]}>
              <Text style={styles.discountText}>-17%</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Plans */}
        <View style={[styles.plansContainer, isDesktopWeb && styles.plansContainerWeb]}>
          {plans.map((plan) => renderPlanCard(plan))}
        </View>

        {/* Manage Subscription (apenas para Premium) */}
        {currentPlan === 'premium' && (
          <TouchableOpacity
            style={[
              styles.manageButton,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={handleManageSubscription}
            disabled={portalLoading}
          >
            {portalLoading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <Ionicons name="settings-outline" size={20} color={colors.primary} />
                <Text style={[styles.manageButtonText, { color: colors.primary }]}>
                  Gerenciar Assinatura
                </Text>
                <Ionicons name="open-outline" size={16} color={colors.textSecondary} />
              </>
            )}
          </TouchableOpacity>
        )}

        {/* FAQ Section */}
        <View style={styles.faqSection}>
          <Text style={[styles.faqTitle, { color: colors.text }]}>Perguntas Frequentes</Text>
          {faqItems.map((item, index) => renderFaqItem(item, index))}
        </View>

        {/* Footer Info */}
        <View style={[styles.footerInfo, { backgroundColor: colors.card }]}>
          <Ionicons name="information-circle" size={20} color={colors.primary} />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Você pode cancelar sua assinatura a qualquer momento. O acesso continuará até o fim do
            período pago.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerWeb: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingVertical: 22,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 20,
    gap: 24,
  },
  scrollContentWeb: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingBottom: 40,
  },
  cycleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  cycleContainerWeb: {
    width: 420,
    alignSelf: 'center',
  },
  cycleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    position: 'relative',
  },
  cycleButtonActive: {
    borderWidth: 0,
  },
  cycleButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  discountBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  discountText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  plansContainer: {
    gap: 20,
  },
  plansContainerWeb: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  planCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 2,
    gap: 16,
    position: 'relative',
  },
  planCardWeb: {
    flex: 1,
    minWidth: 0,
  },
  popularCard: {
    transform: [{ scale: 1.02 }],
  },
  currentPlanCard: {
    borderWidth: 3,
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  popularText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planName: {
    fontSize: 24,
    fontWeight: '700',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currency: {
    fontSize: 20,
    marginRight: 4,
  },
  priceMain: {
    fontSize: 48,
    fontWeight: '700',
    lineHeight: 48,
  },
  priceCents: {
    fontSize: 24,
  },
  pricePeriod: {
    fontSize: 16,
    marginLeft: 4,
  },
  savingsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  savingsText: {
    fontSize: 14,
    fontWeight: '600',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  featuresContainer: {
    gap: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    fontSize: 15,
    flex: 1,
  },
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    marginTop: 8,
  },
  manageButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  faqSection: {
    gap: 12,
    marginTop: 8,
  },
  faqTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  faqItem: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  faqAnswer: {
    fontSize: 14,
    lineHeight: 21,
  },
  footerInfo: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  footerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
});
