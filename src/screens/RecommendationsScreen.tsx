// mobile/src/screens/RecommendationsScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  RefreshControl,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { useColors } from '../hooks/useColors';
import { SmartImage } from '../components/SmartImage';

interface Destination {
  city: string;
  country: string;
  coverImage?: string;
  popularity?: number;
}

interface Itinerary {
  _id: string;
  title: string;
  destination: {
    city: string;
    country: string;
    coverImage?: string;
  };
  duration: number;
  rating?: number;
  views?: number;
  likes?: string[];
  shareCount?: number;
  createdAt: string;
}

export const RecommendationsScreen = ({ navigation }: any) => {
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 900;
  const colors = useColors();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'for-you' | 'trending'>('for-you');

  const [forYouRecommendations, setForYouRecommendations] = useState<any[]>([]);
  const [trendingItineraries, setTrendingItineraries] = useState<Itinerary[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);

  const loadRecommendations = useCallback(async () => {
    try {
      setLoading(true);

      // Carregar múltiplos requests em paralelo com error handling por request
      const [forYouRes, destRes, trendingRes] = await Promise.allSettled([
        api.get('/recommendations/for-you'),
        api.get('/recommendations/destinations', { params: { limit: 5 } }),
        api.get('/recommendations/trending', { params: { limit: 10 } }),
      ]);

      // Processar resultados individuamente
      if (forYouRes.status === 'fulfilled') {
        setForYouRecommendations(forYouRes.value.data?.recommendations || []);
      } else {
        console.error('Erro ao carregar recomendações "Para Você":', forYouRes.reason);
        setForYouRecommendations([]);
      }

      if (destRes.status === 'fulfilled') {
        setDestinations(destRes.value.data || []);
      } else {
        console.error('Erro ao carregar destinos:', destRes.reason);
        setDestinations([]);
      }

      if (trendingRes.status === 'fulfilled') {
        setTrendingItineraries(trendingRes.value.data || []);
      } else {
        console.error('Erro ao carregar roteiros em alta:', trendingRes.reason);
        setTrendingItineraries([]);
      }
    } catch (error) {
      console.error('Erro crítico ao carregar recomendações:', error);
      // Show error state to user if needed
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  useEffect(() => {
    const imageUris = [
      ...destinations.map((d) => d.coverImage),
      ...trendingItineraries.map((i) => i.destination?.coverImage),
      ...forYouRecommendations.map((i) => i?.destination?.coverImage),
    ]
      .filter((uri): uri is string => typeof uri === 'string' && uri.length > 0)
      .slice(0, 10);

    imageUris.forEach((uri) => {
      void Image.prefetch(uri);
    });
  }, [destinations, trendingItineraries, forYouRecommendations]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadRecommendations();
  }, [loadRecommendations]);

  const renderDestinationCard = useCallback(
    (destination: Destination, index: number) => (
      <TouchableOpacity
        key={index}
        style={[
          styles.destinationCard,
          isDesktopWeb && styles.destinationCardWeb,
          { backgroundColor: colors.card },
        ]}
        onPress={() => {
          // Navegar para criar roteiro com destino pré-selecionado
          navigation.navigate('Generate', {
            preselectedDestination: {
              city: destination.city,
              country: destination.country,
            },
          });
        }}
      >
        {destination.coverImage ? (
          <SmartImage uri={destination.coverImage} style={styles.destinationImage} />
        ) : (
          <View
            style={[
              styles.destinationImage,
              styles.placeholderImage,
              { backgroundColor: colors.backgroundLight },
            ]}
          >
            <Ionicons name="location" size={32} color={colors.textLight} />
          </View>
        )}
        <View style={styles.destinationInfo}>
          <Text style={[styles.destinationCity, { color: colors.text }]}>{destination.city}</Text>
          <Text style={[styles.destinationCountry, { color: colors.textSecondary }]}>
            {destination.country}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    [navigation, colors, isDesktopWeb]
  );

  const renderItineraryCard = useCallback(
    (itinerary: Itinerary) => (
      <TouchableOpacity
        key={itinerary._id}
        style={[
          styles.itineraryCard,
          isDesktopWeb && styles.itineraryCardWeb,
          { backgroundColor: colors.card },
        ]}
        onPress={() => navigation.navigate('ItineraryDetail', { id: itinerary._id })}
      >
        {itinerary.destination.coverImage ? (
          <SmartImage uri={itinerary.destination.coverImage} style={styles.itineraryImage} />
        ) : (
          <View
            style={[
              styles.itineraryImage,
              styles.placeholderImage,
              { backgroundColor: colors.backgroundLight },
            ]}
          >
            <Ionicons name="map" size={32} color={colors.textLight} />
          </View>
        )}
        <View style={styles.itineraryContent}>
          <Text style={[styles.itineraryTitle, { color: colors.text }]} numberOfLines={1}>
            {itinerary.title}
          </Text>
          <Text style={[styles.itineraryDestination, { color: colors.textSecondary }]}>
            {itinerary.destination.city}, {itinerary.destination.country}
          </Text>
          <View style={styles.itineraryMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {itinerary.duration} dias
              </Text>
            </View>
            {itinerary.rating && typeof itinerary.rating === 'number' && (
              <View style={styles.metaItem}>
                <Ionicons name="star" size={14} color={colors.warning} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {itinerary.rating.toFixed(1)}
                </Text>
              </View>
            )}
            {itinerary.views && (
              <View style={styles.metaItem}>
                <Ionicons name="eye-outline" size={14} color={colors.textSecondary} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {itinerary.views}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    ),
    [navigation, colors, isDesktopWeb]
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[styles.header, isDesktopWeb && styles.webHeader, { backgroundColor: colors.card }]}
      >
        <Text style={[styles.headerTitle, { color: colors.text }]}>Descubra</Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Roteiros personalizados para você
        </Text>
      </View>

      {/* Tabs */}
      <View
        style={[
          styles.tabContainer,
          isDesktopWeb && styles.webTabContainer,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'for-you' && styles.tabActive,
            activeTab === 'for-you' && { borderBottomColor: colors.primary },
          ]}
          onPress={() => setActiveTab('for-you')}
        >
          <Text
            style={[
              styles.tabText,
              { color: colors.textSecondary },
              activeTab === 'for-you' && styles.tabTextActive,
              activeTab === 'for-you' && { color: colors.primary },
            ]}
          >
            Para Você
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'trending' && styles.tabActive,
            activeTab === 'trending' && { borderBottomColor: colors.primary },
          ]}
          onPress={() => setActiveTab('trending')}
        >
          <Text
            style={[
              styles.tabText,
              { color: colors.textSecondary },
              activeTab === 'trending' && styles.tabTextActive,
              activeTab === 'trending' && { color: colors.primary },
            ]}
          >
            Em Alta
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, isDesktopWeb && styles.webScrollContent]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {activeTab === 'for-you' ? (
          <>
            {/* Destinos Recomendados */}
            {destinations.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Destinos para Você
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalList}
                >
                  {destinations.map(renderDestinationCard)}
                </ScrollView>
              </View>
            )}

            {/* Recomendações Personalizadas */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Recomendados</Text>
              {forYouRecommendations.length > 0 ? (
                <View style={[styles.itineraryGrid, isDesktopWeb && styles.itineraryGridWeb]}>
                  {forYouRecommendations.map((item) => {
                    if (item._id) return renderItineraryCard(item);
                    return null;
                  })}
                </View>
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="compass-outline" size={64} color={colors.textLight} />
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    Nenhuma recomendação disponível
                  </Text>
                  <Text style={[styles.emptySubtext, { color: colors.textLight }]}>
                    Explore roteiros para receber recomendações personalizadas
                  </Text>
                </View>
              )}
            </View>
          </>
        ) : (
          /* Trending Tab */
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Roteiros em Alta</Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
              Últimos 7 dias
            </Text>
            {trendingItineraries.length > 0 ? (
              <View style={[styles.itineraryGrid, isDesktopWeb && styles.itineraryGridWeb]}>
                {trendingItineraries.map(renderItineraryCard)}
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="trending-up-outline" size={64} color={colors.textLight} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  Nenhum roteiro em alta
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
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
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  webHeader: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingTop: 24,
    backgroundColor: 'transparent',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  webTabContainer: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: 28,
    backgroundColor: 'transparent',
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 16,
  },
  tabActive: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 16,
    color: '#666',
  },
  tabTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  webScrollContent: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  horizontalList: {
    paddingHorizontal: 12,
  },
  destinationCard: {
    width: 140,
    marginHorizontal: 4,
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  destinationCardWeb: {
    width: 200,
    marginHorizontal: 6,
  },
  destinationImage: {
    width: '100%',
    height: 100,
  },
  placeholderImage: {
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  destinationInfo: {
    padding: 12,
  },
  destinationCity: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  destinationCountry: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  itineraryCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  itineraryGrid: {
    gap: 12,
  },
  itineraryGridWeb: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
  },
  itineraryCardWeb: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 320,
    marginHorizontal: 0,
  },
  itineraryImage: {
    width: 100,
    height: 100,
  },
  itineraryContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  itineraryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  itineraryDestination: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  itineraryMeta: {
    flexDirection: 'row',
    marginTop: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#BBB',
    marginTop: 8,
    textAlign: 'center',
  },
});
