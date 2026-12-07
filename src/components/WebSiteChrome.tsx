import React, { ReactNode } from 'react';
import {
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../contexts/UserContext';
import { useColors } from '../hooks/useColors';

export const WebSiteHeader = ({ navigation }: any) => {
  const colors = useColors();
  const { user } = useAuth();
  const { isPremium } = useUser();
  const { width } = useWindowDimensions();
  const isNarrow = width < 480;
  const greetingName = user?.name?.trim() || 'viajante';

  const navigatePublicRoute = (routeName: 'Landing' | 'Login' | 'Signup' | 'GuestItinerary') => {
    const routeNames = navigation.getState?.().routeNames || [];
    if (routeNames.includes(routeName)) {
      navigation.navigate(routeName);
      return;
    }
    if (routeNames.includes('Main')) {
      navigation.navigate('Main', { screen: routeName });
      return;
    }
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const authRoute = routeName === 'Login' ? 'login' : routeName === 'Signup' ? 'signup' : '';
      window.location.assign(
        routeName === 'GuestItinerary'
          ? '/?journey=create'
          : authRoute
            ? `/?auth=${authRoute}`
            : '/'
      );
    }
  };

  const handleBrandPress = () => {
    if (user) {
      navigation.navigate('Main', { screen: 'Dashboard' });
      return;
    }
    navigatePublicRoute('Landing');
  };

  return (
    <View style={[styles.nav, isNarrow && styles.navCompact, { borderBottomColor: colors.border }]}>
      <TouchableOpacity
        onPress={handleBrandPress}
        style={styles.brand}
        accessibilityRole="button"
        accessibilityLabel="Ir para a página inicial"
      >
        <Text style={[styles.brandMark, isNarrow && styles.brandMarkCompact]}>🗺️</Text>
        <Text
          style={[styles.brandName, isNarrow && styles.brandNameCompact, { color: colors.text }]}
        >
          Guia do Aventureiro
        </Text>
      </TouchableOpacity>
      {user ? (
        <View style={styles.authActions}>
          {!isPremium && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('Main', { screen: 'Profile', params: { screen: 'Pricing' } })
              }
              style={[styles.upgradeButton, isNarrow && styles.upgradeButtonCompact]}
              accessibilityRole="button"
              accessibilityLabel="Ver planos Premium"
            >
              <Text style={styles.upgradeButtonText}>Upgrade</Text>
            </TouchableOpacity>
          )}
          <Text
            style={[styles.greeting, { color: colors.text }, isNarrow && styles.greetingCompact]}
            numberOfLines={1}
          >
            Olá, {greetingName}
          </Text>
        </View>
      ) : (
        <View style={[styles.navActions, isNarrow && styles.navActionsCompact]}>
          <TouchableOpacity
            onPress={() => navigatePublicRoute('Login')}
            style={[styles.loginButton, isNarrow && styles.loginButtonCompact]}
            accessibilityRole="button"
          >
            <Text style={[styles.loginText, { color: colors.text }]}>Entrar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigatePublicRoute('GuestItinerary')}
            style={[
              styles.navCta,
              isNarrow && styles.navCtaCompact,
              { backgroundColor: colors.primary },
            ]}
            accessibilityRole="button"
          >
            <Text style={[styles.navCtaText, isNarrow && styles.navCtaTextCompact]}>
              Criar roteiro
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export const WebSiteFooter = ({ compact = false }: { compact?: boolean }) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  const renderLink = (label: string, url: string) =>
    Platform.OS === 'web' ? (
      React.createElement(
        'a',
        { href: url, style: { color: '#FFFFFF', textDecoration: 'none' } },
        <Text style={styles.footerLinkText}>{label}</Text>
      )
    ) : (
      <TouchableOpacity onPress={() => void Linking.openURL(url)} accessibilityRole="link">
        <Text style={styles.footerLinkText}>{label}</Text>
      </TouchableOpacity>
    );

  return (
    <View style={[styles.footer, compact && styles.footerCompact]}>
      <View style={styles.footerContent}>
        <View style={[styles.footerMain, !isWide && styles.footerMainCompact]}>
          <Text style={styles.footerTagline}>Planejamento de viagem, no seu ritmo.</Text>
          <View style={[styles.footerLinks, !isWide && styles.footerLinksCompact]}>
            {renderLink('Privacidade', '/privacy.html')}
            {renderLink('Termos de uso', '/terms.html')}
            {renderLink('Contato', 'mailto:suporte@guiaaventureiro.com')}
          </View>
        </View>
        <View style={[styles.footerDivider, compact && styles.footerDividerCompact]} />
        <Text style={styles.footerCopyright}>
          © {new Date().getFullYear()} Guia do Aventureiro. Todos os direitos reservados.
        </Text>
      </View>
    </View>
  );
};

export const WebSiteLayout: React.FC<{ navigation: any; children: ReactNode }> = ({
  navigation,
  children,
}) => {
  const colors = useColors();
  return (
    <View style={[styles.layout, { backgroundColor: colors.background }]}>
      <WebSiteHeader navigation={navigation} />
      <View style={styles.layoutContent}>{children}</View>
      <WebSiteFooter compact />
    </View>
  );
};

const styles = StyleSheet.create({
  layout: { flex: 1 },
  layoutContent: { flex: 1, minHeight: 0 },
  nav: {
    minHeight: 68,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    backgroundColor: '#FFFFFF',
  },
  navCompact: { paddingHorizontal: 12 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: { fontSize: 24 },
  brandMarkCompact: { fontSize: 20 },
  brandName: { fontSize: 17, fontWeight: '700' },
  brandNameCompact: { fontSize: 14 },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  navActionsCompact: { gap: 6 },
  loginButton: { paddingVertical: 10, paddingHorizontal: 8 },
  loginButtonCompact: { paddingHorizontal: 4 },
  loginText: { fontSize: 15, fontWeight: '600' },
  navCta: { paddingVertical: 11, paddingHorizontal: 18, borderRadius: 8 },
  navCtaCompact: { paddingHorizontal: 10, paddingVertical: 9 },
  navCtaText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  navCtaTextCompact: { fontSize: 12 },
  authActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  upgradeButton: {
    borderWidth: 1,
    borderColor: '#005A8D',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  upgradeButtonCompact: { paddingHorizontal: 8, paddingVertical: 7 },
  upgradeButtonText: { color: '#005A8D', fontSize: 13, fontWeight: '700' },
  greeting: { maxWidth: 360, fontSize: 15, fontWeight: '600' },
  greetingCompact: { maxWidth: 165, fontSize: 13 },
  footer: { backgroundColor: '#173B40', paddingVertical: 32, paddingHorizontal: 24 },
  footerCompact: { paddingVertical: 12 },
  footerContent: { width: '100%', maxWidth: 1000, alignSelf: 'center' },
  footerMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 24,
  },
  footerMainCompact: { flexDirection: 'column', alignItems: 'flex-start', gap: 20 },
  footerTagline: { color: '#C4D5D4', fontSize: 12 },
  footerLinks: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  footerLinksCompact: { flexWrap: 'wrap', gap: 18 },
  footerLinkText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  footerDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#496367',
    marginVertical: 20,
  },
  footerDividerCompact: { marginVertical: 8 },
  footerCopyright: { color: '#C4D5D4', fontSize: 11 },
});
