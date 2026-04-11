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
import MapView, { Marker } from 'react-native-maps';

const GOOGLE_MAPS_APIKEY = 'AIzaSyBprx4zvzlxsxacbHKygX57Fu0sv4Ut3iA'; // ← вставь свой API-ключ с включённым Geocoding API и Places API

export default function HotelsScreen() {
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);

  const getCoordinatesFromAddress = async () => {
    try {
      setLoading(true);
      setHotels([]);
      Keyboard.dismiss();

      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        address
      )}&key=${GOOGLE_MAPS_APIKEY}`;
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
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=2000&type=lodging&key=${GOOGLE_MAPS_APIKEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        setHotels(data.results);
      } else {
        console.warn('Places API error:', data.status);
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
          <ActivityIndicator size="large" color="#4b5563" />
          <Text>Szukanie hoteli...</Text>
        </View>
      )}

      {coords && !loading && (
        <MapView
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
    backgroundColor: '#f3f4f6',
    zIndex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#9ca3af',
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
