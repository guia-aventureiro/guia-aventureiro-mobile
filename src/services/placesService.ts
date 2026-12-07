// mobile/src/services/placesService.ts
import axios from 'axios';
import { Platform } from 'react-native';
import env from '../config/env';

const GOOGLE_PLACES_API_KEY = env.googleMapsKey;
const AUTOCOMPLETE_URL = 'https://maps.googleapis.com/maps/api/place/autocomplete/json';
const PLACE_DETAILS_URL = 'https://maps.googleapis.com/maps/api/place/details/json';
const PHOTOS_URL = 'https://maps.googleapis.com/maps/api/place/photo';
const GEOCODING_URL = 'https://photon.komoot.io/api/';

const normalizePlaceName = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');

const PLACE_QUERY_ALIASES: Record<string, string[]> = {
  turim: ['turin', 'torino'],
};

export interface PlaceSuggestion {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export interface PlaceDetails {
  name: string;
  city: string;
  country: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  photoUrl?: string;
}

class PlacesService {
  private webPlaceDetails = new Map<string, PlaceDetails>();

  /**
   * Busca sugestões de lugares baseado no texto digitado
   */
  async searchPlaces(input: string): Promise<PlaceSuggestion[]> {
    if (!input || input.length < 3) {
      return [];
    }

    if (Platform.OS === 'web') {
      const normalizedQuery = normalizePlaceName(input);
      const aliases = PLACE_QUERY_ALIASES[normalizedQuery] || [];
      const params = new URLSearchParams({ q: input.trim(), limit: '10', layer: 'city' });
      const { data } = await axios.get(GEOCODING_URL, {
        params,
        timeout: 10000,
      });
      const results: Array<{
        properties: {
          osm_type: string;
          osm_id: number;
          osm_key?: string;
          osm_value?: string;
          name?: string;
          country?: string;
          countrycode?: string;
          state?: string;
        };
        geometry: { coordinates: [number, number] };
      }> = data.features || [];

      const namedResults = results.filter(
        ({ properties }) => properties.name && properties.country
      );
      const hasExactMatch = namedResults.some(
        ({ properties }) => normalizePlaceName(properties.name as string) === normalizedQuery
      );
      const hasAliasMatch = namedResults.some(({ properties }) =>
        aliases.includes(normalizePlaceName(properties.name as string))
      );

      return namedResults
        .filter(({ properties }) => {
          const normalizedName = normalizePlaceName(properties.name as string);
          const matchesQuery = normalizedName.includes(normalizedQuery);
          const matchesAlias = aliases.some(
            (alias) => normalizedName === alias || normalizedName.startsWith(`${alias} `)
          );

          if (hasExactMatch) {
            return (
              normalizedName === normalizedQuery || normalizedName.startsWith(`${normalizedQuery} `)
            );
          }
          if (hasAliasMatch) {
            return matchesAlias;
          }
          return matchesQuery || matchesAlias;
        })
        .sort((left, right) => {
          const rank = (name: string) => {
            const normalizedName = normalizePlaceName(name);
            if (normalizedName === normalizedQuery) return 0;
            if (aliases.includes(normalizedName)) return 1;
            if (normalizedName.startsWith(normalizedQuery)) return 2;
            if (aliases.some((alias) => normalizedName.startsWith(`${alias} `))) return 3;
            return 4;
          };
          return rank(left.properties.name as string) - rank(right.properties.name as string);
        })
        .map(({ properties, geometry }) => {
          const placeId = `geocoding_${properties.osm_type}_${properties.osm_id}`;
          const name = properties.name as string;
          let country = properties.country as string;
          try {
            const DisplayNames = (Intl as any).DisplayNames;
            if (DisplayNames && properties.countrycode) {
              country =
                new DisplayNames(['pt-BR'], { type: 'region' }).of(
                  properties.countrycode.toUpperCase()
                ) || country;
            }
          } catch {}
          const secondaryText = [properties.state, country].filter(Boolean).join(', ');
          const description = `${name}, ${secondaryText}`;
          this.webPlaceDetails.set(placeId, {
            name,
            city: name,
            country,
            formattedAddress: description,
            latitude: geometry.coordinates[1],
            longitude: geometry.coordinates[0],
          });
          return { placeId, description, mainText: name, secondaryText };
        });
    }

    if (!GOOGLE_PLACES_API_KEY) {
      console.warn('Google Places API key não configurada');
      return [];
    }

    try {
      const response = await axios.get(AUTOCOMPLETE_URL, {
        params: {
          input,
          types: '(cities)', // Apenas cidades
          language: 'pt-BR',
          key: GOOGLE_PLACES_API_KEY,
        },
      });

      if (response.data.status !== 'OK') {
        console.warn('Google Places API error:', response.data.status);
        return [];
      }

      return response.data.predictions.map((prediction: any) => ({
        placeId: prediction.place_id,
        description: prediction.description,
        mainText: prediction.structured_formatting.main_text,
        secondaryText: prediction.structured_formatting.secondary_text,
      }));
    } catch (error) {
      console.error('Erro ao buscar lugares:', error);
      return [];
    }
  }

  /**
   * Obtém detalhes de um lugar específico
   */
  async getPlaceDetails(placeId: string): Promise<PlaceDetails | null> {
    if (placeId.startsWith('geocoding_')) {
      return this.webPlaceDetails.get(placeId) || null;
    }
    if (!GOOGLE_PLACES_API_KEY) {
      return null;
    }

    try {
      const response = await axios.get(PLACE_DETAILS_URL, {
        params: {
          place_id: placeId,
          fields: 'name,formatted_address,geometry,address_components,photos',
          language: 'pt-BR',
          key: GOOGLE_PLACES_API_KEY,
        },
      });

      if (response.data.status !== 'OK') {
        console.warn('Google Place Details API error:', response.data.status);
        return null;
      }

      const result = response.data.result;
      const addressComponents = result.address_components;

      // Extrair cidade e país
      const cityComponent = addressComponents.find(
        (comp: any) =>
          comp.types.includes('locality') || comp.types.includes('administrative_area_level_2')
      );
      const countryComponent = addressComponents.find((comp: any) =>
        comp.types.includes('country')
      );

      // URL da foto (se disponível)
      let photoUrl: string | undefined;
      if (result.photos && result.photos.length > 0) {
        const photoReference = result.photos[0].photo_reference;
        photoUrl = `${PHOTOS_URL}?maxwidth=800&photo_reference=${photoReference}&key=${GOOGLE_PLACES_API_KEY}`;
      }

      return {
        name: result.name,
        city: cityComponent?.long_name || result.name,
        country: countryComponent?.long_name || '',
        formattedAddress: result.formatted_address,
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
        photoUrl,
      };
    } catch (error) {
      console.error('Erro ao obter detalhes do lugar:', error);
      return null;
    }
  }
}

export const placesService = new PlacesService();
