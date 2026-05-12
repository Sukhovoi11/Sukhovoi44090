import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import 'react-native-get-random-values';
import appConfig from '../app.json';

const GOOGLE_MAPS_API_KEY = appConfig.expo?.android?.config?.googleMaps?.apiKey
  || appConfig.expo?.ios?.config?.googleMapsApiKey
  || '';

const isGoogleMapsApiKeyConfigured = () => (
  typeof GOOGLE_MAPS_API_KEY === 'string'
  && GOOGLE_MAPS_API_KEY.trim().length > 0
  && !GOOGLE_MAPS_API_KEY.includes('YOUR_')
);

export default function MapaScreen() {
  const [region, setRegion] = useState(null);
  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef(null);


  const fetchNearbyPlaces = async (latitude, longitude) => {
    const radius = 5000; // 5 км
    const type = 'tourist_attraction';

    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=${radius}&type=${type}&key=${GOOGLE_MAPS_API_KEY}`;

    try {
      const response = await fetch(url);
      const json = await response.json();
      if (json.status === 'OK') {
        return json.results;
      } else {
        console.warn('Google Places API error:', json.status, json.error_message);
        return [];
      }
    } catch (error) {
      console.error('Fetch error:', error);
      return [];
    }
  };

  useEffect(() => {
    (async () => {
      if (!isGoogleMapsApiKeyConfigured()) {
        console.warn('Google Maps API key is not configured.');
        setLoading(false);
        return;
      }

      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
        setLoading(false);
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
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

      setLoading(false);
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
    // Центрируем карту на выбранной точке
    if (mapRef.current) {
      mapRef.current.animateToRegion(newRegion, 1000);
    }

    // Загружаем достопримечательности вокруг новой точки
    fetchNearbyPlaces(newRegion.latitude, newRegion.longitude).then(setPlaces);
  };

  if (!isGoogleMapsApiKeyConfigured()) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Brak skonfigurowanego klucza Google Maps API.</Text>
      </View>
    );
  }

  if (loading || !region) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GooglePlacesAutocomplete
        placeholder="Szukaj miejsce "
        fetchDetails={true}
        onPress={onPlaceSelected}
        query={{
          key: GOOGLE_MAPS_API_KEY,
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
          listView: { backgroundColor: 'white' },
        }}
        debounce={400}
      />

      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        <Marker
          coordinate={{
            latitude: location?.latitude || 52.2297,
            longitude: location?.longitude || 21.0122,
          }}
          title="Twoje GEO"
          description="Jesteś tu"
          pinColor="blue"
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 16,
    textAlign: 'center',
  },
});
