import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, ActivityIndicator, Alert } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import 'react-native-get-random-values';

const DEFAULT_REGION = {
  latitude: 52.2297,
  longitude: 21.0122,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function MapaScreen() {
  const [region, setRegion] = useState(null);
  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef(null);

  const GOOGLE_API_KEY = 'AIzaSyBprx4zvzlxsxacbHKygX57Fu0sv4Ut3iA';

  const fetchNearbyPlaces = async (latitude, longitude) => {
    const radius = 5000;
    const type = 'tourist_attraction';

    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=${radius}&type=${type}&key=${GOOGLE_API_KEY}`;

    try {
      const response = await fetch(url);
      const json = await response.json();
      if (json.status === 'OK') {
        return json.results;
      }

      console.warn('Google Places API error:', json.status);
      return [];
    } catch (error) {
      console.error('Fetch error:', error);
      return [];
    }
  };

  const setFallbackLocation = async () => {
    setRegion(DEFAULT_REGION);
    const nearbyPlaces = await fetchNearbyPlaces(DEFAULT_REGION.latitude, DEFAULT_REGION.longitude);
    setPlaces(nearbyPlaces);
  };

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
          Alert.alert('Lokalizacja wyłączona', 'Pokazuję mapę domyślną. Włącz lokalizację, aby zobaczyć swoją pozycję.');
          await setFallbackLocation();
          return;
        }

        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc.coords);

        const regionObj = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        };
        setRegion(regionObj);

        const nearbyPlaces = await fetchNearbyPlaces(loc.coords.latitude, loc.coords.longitude);
        setPlaces(nearbyPlaces);
      } catch (error) {
        console.warn('Current location unavailable, fallback to default region:', error?.message);
        Alert.alert('Brak bieżącej lokalizacji', 'Nie udało się pobrać GPS. Pokazuję mapę domyślną.');
        await setFallbackLocation();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onPlaceSelected = (data, details = null) => {
    if (!details) return;

    const newRegion = {
      latitude: details.geometry.location.lat,
      longitude: details.geometry.location.lng,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };

    setRegion(newRegion);
    if (mapRef.current) {
      mapRef.current.animateToRegion(newRegion, 1000);
    }

    fetchNearbyPlaces(newRegion.latitude, newRegion.longitude).then(setPlaces);
  };

  if (loading || !region) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4b5563" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GooglePlacesAutocomplete
        placeholder="Szukaj miejsce "
        fetchDetails
        onPress={onPlaceSelected}
        query={{
          key: GOOGLE_API_KEY,
          language: 'pl',
        }}
        styles={{
          container: {
            position: 'absolute',
            top: 10,
            width: '90%',
            alignSelf: 'center',
            zIndex: 1,
          },
          listView: { backgroundColor: '#f9fafb' },
        }}
        debounce={400}
      />

      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        showsUserLocation={!!location}
        showsMyLocationButton={!!location}
      >
        <Marker
          coordinate={{
            latitude: location?.latitude || DEFAULT_REGION.latitude,
            longitude: location?.longitude || DEFAULT_REGION.longitude,
          }}
          title={location ? 'Twoje GEO' : 'Lokalizacja domyślna'}
          description={location ? 'Jesteś tu' : 'Włącz GPS, aby pokazać swoją pozycję'}
          pinColor="#4b5563"
        />

        {places.map((place) => (
          <Marker
            key={place.place_id}
            coordinate={{
              latitude: place.geometry.location.lat,
              longitude: place.geometry.location.lng,
            }}
            title={place.name}
            description={place.vicinity}
            pinColor="red"
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});
