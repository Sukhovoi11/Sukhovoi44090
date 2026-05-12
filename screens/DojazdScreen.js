import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import appConfig from '../app.json';

const GOOGLE_MAPS_API_KEY = appConfig.expo?.android?.config?.googleMaps?.apiKey
  || appConfig.expo?.ios?.config?.googleMapsApiKey
  || '';

const isGoogleMapsApiKeyConfigured = () => (
  typeof GOOGLE_MAPS_API_KEY === 'string'
  && GOOGLE_MAPS_API_KEY.trim().length > 0
  && !GOOGLE_MAPS_API_KEY.includes('YOUR_')
);

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

const DEFAULT_REGION = {
  latitude: 52.2297,
  longitude: 21.0122,
  latitudeDelta: LATITUDE_DELTA,
  longitudeDelta: LONGITUDE_DELTA,
};

export default function DojazdScreen() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [originCoords, setOriginCoords] = useState(null);
  const [destinationCoords, setDestinationCoords] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [distance, setDistance] = useState(null);
  const [region, setRegion] = useState(DEFAULT_REGION);
  const [mode, setMode] = useState('driving');

  const mapRef = useRef(null);

  const getCoords = async (locationName) => {
    try {
      const geocode = await Location.geocodeAsync(locationName);
      if (geocode.length > 0) {
        return geocode[0];
      } else {
        throw new Error('Nie znaleziono lokalizacji');
      }
    } catch (error) {
      throw error;
    }
  };

  const decodePolyline = (t) => {
    let points = [];
    let index = 0, lat = 0, lng = 0;

    while (index < t.length) {
      let b, shift = 0, result = 0;
      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lng += dlng;

      points.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
    }
    return points;
  };

  const fetchRoute = async (originCoords, destinationCoords) => {
    const originStr = `${originCoords.latitude},${originCoords.longitude}`;
    const destinationStr = `${destinationCoords.latitude},${destinationCoords.longitude}`;
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originStr}&destination=${destinationStr}&key=${GOOGLE_MAPS_API_KEY}&mode=${mode}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK') {
        Alert.alert('Błąd API', data.error_message || data.status);
        return;
      }

      if (!data.routes || !Array.isArray(data.routes) || data.routes.length === 0) {
        Alert.alert('Brak dostępnych tras');
        return;
      }

      const points = decodePolyline(data.routes[0].overview_polyline.points);
      setRouteCoords(points);

      const leg = data.routes[0].legs[0];
      setDistance(`${leg.distance.text} (${leg.duration.text})`);
    } catch (error) {
      Alert.alert('Błąd podczas pobierania trasy');
      console.error(error);
    }
  };

  const handlePlanTrip = async () => {
    if (!isGoogleMapsApiKeyConfigured()) {
      Alert.alert('Błąd API', 'Brak skonfigurowanego klucza Google Maps API.');
      return;
    }

    if (!origin || !destination) {
      Alert.alert('Błąd', 'Wprowadź lokalizacje A i B');
      return;
    }

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Brak pozwolenia na lokalizację');
        return;
      }

      const originC = await getCoords(origin);
      const destinationC = await getCoords(destination);

      setOriginCoords(originC);
      setDestinationCoords(destinationC);

      await fetchRoute(originC, destinationC);

      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.fitToCoordinates(
            [originC, destinationC],
            {
              edgePadding: {
                top: 100,
                right: 100,
                bottom: 300,
                left: 100,
              },
              animated: true,
            }
          );
        }
      }, 500);
    } catch (error) {
      Alert.alert('Błąd', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputsContainer}>
        <TextInput
          placeholder="Lokalizacja A (np. Warszawa)"
          style={styles.input}
          value={origin}
          onChangeText={setOrigin}
        />
        <TextInput
          placeholder="Lokalizacja B (np. Kraków)"
          style={styles.input}
          value={destination}
          onChangeText={setDestination}
        />
        <Button title="Pokaż trasę" onPress={handlePlanTrip} />
      </View>

      {distance && <Text style={styles.distance}>Dystans: {distance}</Text>}

      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        onRegionChangeComplete={(r) => setRegion(r)}
      >
        {originCoords && <Marker coordinate={originCoords} title="Punkt A" />}
        {destinationCoords && <Marker coordinate={destinationCoords} title="Punkt B" />}
        {routeCoords.length > 0 && (
          <Polyline coordinates={routeCoords} strokeWidth={4} strokeColor="blue" />
        )}
      </MapView>

      <View style={styles.transportButtons}>
        <Text style={styles.transportLabel}>Wybierz środek transportu:</Text>
        <View style={styles.transportOptions}>
          {[
            { title: '🚗 Auto', value: 'driving' },
            { title: '🚶 Pieszo', value: 'walking' },
            { title: '🚲 Rower', value: 'bicycling' },
            { title: '🚌 Komun', value: 'transit' },
          ].map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.transportButton,
                mode === option.value && styles.activeTransportButton,
              ]}
              onPress={() => setMode(option.value)}
            >
              <Text style={styles.transportText}>{option.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inputsContainer: {
    padding: 15,
    backgroundColor: '#f3f4f6',
    zIndex: 1,
  },
  input: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    borderColor: '#ddd',
    borderWidth: 1,
  },
  distance: {
    padding: 10,
    textAlign: 'center',
    fontSize: 16,
    color: '#111',
    backgroundColor: '#f9fafb',
    zIndex: 1,
  },
  map: { flex: 1 },
  transportButtons: {
    position: 'absolute',
    bottom: 15,
    left: 10,
    right: 10,
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 12,
    elevation: 5,
  },
  transportLabel: {
    textAlign: 'center',
    marginBottom: 5,
    fontWeight: 'bold',
  },
  transportOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  transportButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
  },
  activeTransportButton: {
    backgroundColor: '#2563eb',
  },
  transportText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
