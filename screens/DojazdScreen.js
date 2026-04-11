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
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

const GOOGLE_MAPS_APIKEY = 'AIzaSyBObjLCJHs4koxphtaHmthPfhf7X-06nPE'; // Вставь свой ключ

export default function DojazdScreen() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [originCoords, setOriginCoords] = useState(null);
  const [destinationCoords, setDestinationCoords] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [distance, setDistance] = useState(null);
  const [region, setRegion] = useState(null);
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
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originStr}&destination=${destinationStr}&key=${GOOGLE_MAPS_APIKEY}&mode=${mode}`;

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
        style={styles.map}
        region={region}
        onRegionChangeComplete={(r) => setRegion(r)}
      >
        {originCoords && <Marker coordinate={originCoords} title="Punkt A" />}
        {destinationCoords && <Marker coordinate={destinationCoords} title="Punkt B" />}
        {routeCoords.length > 0 && (
          <Polyline coordinates={routeCoords} strokeWidth={4} strokeColor="#4b5563" />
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
    backgroundColor: '#d1d5db',
    zIndex: 1,
  },
  input: {
    backgroundColor: '#f3f4f6',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    borderColor: '#cbd5e1',
    borderWidth: 1,
  },
  distance: {
    padding: 10,
    textAlign: 'center',
    fontSize: 16,
    color: '#111',
    backgroundColor: '#f3f4f6',
    zIndex: 1,
  },
  map: { flex: 1 },
  transportButtons: {
    position: 'absolute',
    bottom: 15,
    left: 10,
    right: 10,
    backgroundColor: '#f9fafb',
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
    backgroundColor: '#d1d5db',
    borderRadius: 8,
  },
  activeTransportButton: {
    backgroundColor: '#4b5563',
  },
  transportText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
