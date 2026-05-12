import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Button,
  Keyboard,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import appConfig from '../app.json';

const GOOGLE_MAPS_API_KEY = appConfig.expo?.android?.config?.googleMaps?.apiKey
  || appConfig.expo?.ios?.config?.googleMapsApiKey
  || '';

const isGoogleMapsApiKeyConfigured = () => (
  typeof GOOGLE_MAPS_API_KEY === 'string'
  && GOOGLE_MAPS_API_KEY.trim().length > 0
  && !GOOGLE_MAPS_API_KEY.includes('YOUR_')
);

export default function HotelsScreen() {
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);

  const getCoordinatesFromAddress = async () => {
    if (!isGoogleMapsApiKeyConfigured()) {
      alert('Brak skonfigurowanego klucza Google Maps API.');
      return;
    }

    try {
      setLoading(true);
      setHotels([]);
      Keyboard.dismiss();

      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        address
      )}&key=${GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        const location = data.results[0].geometry.location;
        const coords = {
          latitude: location.lat,
          longitude: location.lng,
        };
        setCoords(coords);
        fetchHotels(coords);
      } else {
        alert('Nie znaleziono lokalizacji');
        setLoading(false);
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      alert('Błąd geokodowania');
      setLoading(false);
    }
  };

  const fetchHotels = async ({ latitude, longitude }) => {
    try {
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=2000&type=lodging&key=${GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        setHotels(data.results);
      } else {
        console.warn('Places API error:', data.status, data.error_message);
      }
    } catch (error) {
      console.error('Ошибка при получении отелей:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Wpisz adres lub miasto"
          value={address}
          onChangeText={setAddress}
          style={styles.input}
        />
        <Button title="Szukaj hoteli" onPress={getCoordinatesFromAddress} />
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text>Szukanie hoteli...</Text>
        </View>
      )}

      {coords && !loading && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={{
            latitude: coords.latitude,
            longitude: coords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          <Marker coordinate={coords} title="Wpisana lokalizacja" pinColor="blue" />
          {hotels.map((hotel, index) => (
            <Marker
              key={index}
              coordinate={{
                latitude: hotel.geometry.location.lat,
                longitude: hotel.geometry.location.lng,
              }}
              title={hotel.name}
              description={hotel.vicinity}
            />
          ))}
        </MapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    padding: 10,
    backgroundColor: '#fff',
    zIndex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    padding: 8,
    marginBottom: 8,
    borderRadius: 6,
  },
  map: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
