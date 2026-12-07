// mobile/src/platform/MapScreen.web.tsx
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../hooks/useColors';
import mapService, { DayMapData, ItineraryMapData, MapPoint } from '../services/mapService';

type MapData = ItineraryMapData | DayMapData;

export const MapScreen = ({ route, navigation }: any) => {
  const { itineraryId, title, dayNumber } = route.params || {};
  const colors = useColors();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mapData, setMapData] = useState<MapData | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null);
  const [showFullMap, setShowFullMap] = useState(!dayNumber);

  const loadMapData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = showFullMap
        ? await mapService.getItineraryMap(itineraryId)
        : await mapService.getDayMap(itineraryId, dayNumber);
      setMapData(data);
      setSelectedPoint(data.points[0] || null);
    } catch (loadError: any) {
      setMapData(null);
      setError(loadError.response?.data?.message || 'Não foi possível carregar o mapa.');
    } finally {
      setLoading(false);
    }
  }, [itineraryId, dayNumber, showFullMap]);

  useFocusEffect(
    useCallback(() => {
      loadMapData();
    }, [loadMapData])
  );

  const points = mapData?.points || [];
  const center = selectedPoint?.coordinates || mapData?.center;
  const mapUrl = useMemo(() => {
    if (!mapData?.center || points.length === 0) return '';

    const latitudes = points.map((point) => point.coordinates.lat);
    const longitudes = points.map((point) => point.coordinates.lng);
    const latitudeRange = Math.max(...latitudes) - Math.min(...latitudes);
    const longitudeRange = Math.max(...longitudes) - Math.min(...longitudes);
    const latitudePadding = Math.max(latitudeRange * 0.15, 0.015);
    const longitudePadding = Math.max(longitudeRange * 0.15, 0.015);
    const bbox = [
      Math.min(...longitudes) - longitudePadding,
      Math.min(...latitudes) - latitudePadding,
      Math.max(...longitudes) + longitudePadding,
      Math.max(...latitudes) + latitudePadding,
    ].join(',');
    const marker = center ? `${center.lat},${center.lng}` : '';
    const query = new URLSearchParams({ bbox, layer: 'mapnik', marker });
    return `https://www.openstreetmap.org/export/embed.html?${query.toString()}`;
  }, [mapData, points, center]);

  const openSelectedPoint = () => {
    if (!center || typeof window === 'undefined') return;
    window.open(
      `https://www.openstreetmap.org/?mlat=${center.lat}&mlon=${center.lng}#map=16/${center.lat}/${center.lng}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const renderMap = () =>
    React.createElement('iframe' as any, {
      title: `Mapa de ${title || 'roteiro'}`,
      src: mapUrl,
      loading: 'lazy',
      referrerPolicy: 'no-referrer-when-downgrade',
      style: { width: '100%', height: '100%', border: 0, display: 'block' },
    });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Ionicons name="arrow-back" size={21} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]}>Mapa do roteiro</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
            {title || mapData?.title || 'Locais e deslocamentos'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={openSelectedPoint}
          style={[styles.headerButton, !center && styles.disabledButton]}
          disabled={!center}
          accessibilityRole="button"
          accessibilityLabel="Abrir local selecionado no OpenStreetMap"
        >
          <Ionicons name="open-outline" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {dayNumber ? (
        <View style={styles.modeRow}>
          <View
            style={[styles.segment, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <TouchableOpacity
              onPress={() => setShowFullMap(false)}
              style={[styles.segmentButton, !showFullMap && { backgroundColor: colors.primary }]}
            >
              <Text
                style={[styles.segmentText, { color: !showFullMap ? colors.white : colors.text }]}
              >
                Dia {dayNumber}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowFullMap(true)}
              style={[styles.segmentButton, showFullMap && { backgroundColor: colors.primary }]}
            >
              <Text
                style={[styles.segmentText, { color: showFullMap ? colors.white : colors.text }]}
              >
                Roteiro completo
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.stateText, { color: colors.textSecondary }]}>
            Carregando mapa...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.stateContainer}>
          <Text style={[styles.stateText, { color: colors.text }]}>{error}</Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={loadMapData}
          >
            <Text style={{ color: colors.white, fontWeight: '700' }}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : !mapData?.center || points.length === 0 ? (
        <View style={styles.stateContainer}>
          <Ionicons name="map-outline" size={44} color={colors.textLight} />
          <Text style={[styles.stateText, { color: colors.text }]}>
            Nenhum local com coordenadas neste roteiro
          </Text>
          <Text style={[styles.stateHint, { color: colors.textSecondary }]}>
            Adicione atividades com localização para vê-las no mapa.
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={[styles.contentInner, isDesktop && styles.contentDesktop]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.mapColumn, isDesktop && styles.mapColumnDesktop]}>
            <View
              style={[
                styles.mapFrame,
                !isDesktop && styles.mapFrameMobile,
                { borderColor: colors.border },
              ]}
            >
              {renderMap()}
            </View>
            <View style={[styles.statsRow, { borderColor: colors.border }]}>
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {mapData.statistics.totalPoints}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Locais</Text>
              </View>
              {'totalDays' in mapData.statistics ? (
                <View style={styles.stat}>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {mapData.statistics.totalDays}
                  </Text>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Dias</Text>
                </View>
              ) : null}
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {mapData.statistics.totalDistance.toFixed(1)} km
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Distância</Text>
              </View>
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {Math.round(mapData.statistics.totalTravelTime)} min
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Deslocamento
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.pointsPanel,
              isDesktop ? styles.pointsPanelDesktop : styles.pointsPanelMobile,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.pointsHeading}>
              <Text style={[styles.pointsTitle, { color: colors.text }]}>Locais do roteiro</Text>
              <Text style={[styles.pointsCount, { color: colors.textSecondary }]}>
                {points.length}
              </Text>
            </View>
            <ScrollView style={styles.pointsList} showsVerticalScrollIndicator={false}>
              {points.map((point, index) => {
                const active = selectedPoint?.id === point.id;
                return (
                  <TouchableOpacity
                    key={point.id}
                    onPress={() => setSelectedPoint(point)}
                    style={[
                      styles.pointRow,
                      { borderBottomColor: colors.border },
                      active && { backgroundColor: colors.primary + '12' },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <View
                      style={[
                        styles.pointNumber,
                        { backgroundColor: active ? colors.primary : colors.backgroundLight },
                      ]}
                    >
                      <Text
                        style={[
                          styles.pointNumberText,
                          { color: active ? colors.white : colors.text },
                        ]}
                      >
                        {index + 1}
                      </Text>
                    </View>
                    <View style={styles.pointInfo}>
                      <Text style={[styles.pointName, { color: colors.text }]} numberOfLines={1}>
                        {point.title}
                      </Text>
                      <Text
                        style={[styles.pointMeta, { color: colors.textSecondary }]}
                        numberOfLines={2}
                      >
                        {[point.time, point.location].filter(Boolean).join(' · ')}
                      </Text>
                    </View>
                    <Ionicons name="location-outline" size={18} color={colors.primary} />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <Text style={[styles.attribution, { color: colors.textSecondary }]}>
              Mapa © OpenStreetMap contributors
            </Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
  },
  header: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 3,
  },
  modeRow: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  segment: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 6,
    padding: 3,
    gap: 3,
  },
  segmentButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    minHeight: 0,
  },
  contentInner: {
    padding: 16,
    gap: 16,
    paddingBottom: 24,
  },
  contentDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
    flexGrow: 1,
    minHeight: 560,
    padding: 24,
    gap: 20,
  },
  mapColumn: {
    flex: 1,
    minWidth: 0,
    gap: 12,
  },
  mapColumnDesktop: {
    minHeight: 520,
  },
  mapFrame: {
    flex: 1,
    minHeight: 320,
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  mapFrameMobile: {
    flex: 0,
    height: 360,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  stat: {
    alignItems: 'center',
    minWidth: 70,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
    marginTop: 3,
  },
  pointsPanel: {
    flex: 1,
    minHeight: 220,
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
  },
  pointsPanelDesktop: {
    flex: 0,
    width: 340,
    minHeight: 520,
  },
  pointsPanelMobile: {
    flex: 0,
    height: 300,
    minHeight: 300,
  },
  pointsHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
  },
  pointsTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  pointsCount: {
    fontSize: 13,
  },
  pointsList: {
    flex: 1,
  },
  pointRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  pointNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointNumberText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pointInfo: {
    flex: 1,
    minWidth: 0,
  },
  pointName: {
    fontSize: 14,
    fontWeight: '600',
  },
  pointMeta: {
    fontSize: 12,
    marginTop: 3,
  },
  attribution: {
    fontSize: 10,
    paddingTop: 10,
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  stateText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  stateHint: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 420,
  },
  retryButton: {
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 6,
  },
});
