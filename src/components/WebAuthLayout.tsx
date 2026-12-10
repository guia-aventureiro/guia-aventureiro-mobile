import React, { ReactNode } from 'react';
import {
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebSiteFooter, WebSiteHeader } from './WebSiteChrome';
import { useColors } from '../hooks/useColors';

const AUTH_IMAGE =
  'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=1400&auto=format&fit=crop&q=85';

interface WebAuthLayoutProps {
  navigation: any;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export const WebAuthLayout: React.FC<WebAuthLayoutProps> = ({
  navigation,
  eyebrow,
  title,
  description,
  children,
}) => {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <WebSiteHeader navigation={navigation} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.layout, isWide && styles.layoutWide]}>
          {isWide && (
            <ImageBackground
              source={{ uri: AUTH_IMAGE }}
              style={styles.storyPanel}
              resizeMode="cover"
            >
              <View style={styles.storyShade} />
              <View style={styles.storyContent}>
                <Text style={styles.storyEyebrow}>PLANEJE COM CLAREZA. VIAJE COM LIBERDADE.</Text>
                <Text style={styles.storyTitle}>
                  O mundo fica mais perto quando o plano começa.
                </Text>
                <Text style={styles.storyNote}>Inspiração: Rio de Janeiro, Brasil</Text>
              </View>
            </ImageBackground>
          )}
          <View
            style={[
              styles.formPanel,
              isWide && styles.formPanelWide,
              { backgroundColor: colors.white, borderColor: colors.border },
            ]}
          >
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
            <Text style={[styles.eyebrow, { color: colors.primary }]}>{eyebrow}</Text>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
            <View style={styles.formContent}>{children}</View>
          </View>
        </View>
      </ScrollView>
      <WebSiteFooter />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 32 },
  layout: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  layoutWide: { maxWidth: 1080, flexDirection: 'row', alignItems: 'stretch', gap: 24 },
  storyPanel: {
    flex: 1,
    minHeight: 540,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: '#173B40',
  },
  storyShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(7, 24, 31, 0.45)' },
  storyContent: { padding: 34 },
  storyEyebrow: { color: '#D8F0E7', fontSize: 11, fontWeight: '800', marginBottom: 14 },
  storyTitle: { maxWidth: 420, color: '#FFFFFF', fontSize: 34, lineHeight: 42, fontWeight: '800' },
  storyNote: { color: '#E3EAE7', fontSize: 12, marginTop: 22 },
  formPanel: { width: '100%', padding: 26, borderWidth: 1, borderRadius: 8 },
  formPanelWide: { width: 440, maxWidth: '46%', alignSelf: 'center', padding: 34 },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    marginBottom: 24,
  },
  backText: { fontSize: 14, fontWeight: '600' },
  eyebrow: { fontSize: 11, fontWeight: '800', marginBottom: 10 },
  title: { fontSize: 29, lineHeight: 36, fontWeight: '800' },
  description: { fontSize: 14, lineHeight: 22, marginTop: 10 },
  formContent: { marginTop: 28 },
});
