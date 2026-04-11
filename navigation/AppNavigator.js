import React from 'react';
import { Platform, View, Text, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import TripListScreen from '../screens/TripListScreen';
import AddTripScreen from '../screens/AddTripScreen';
import TripFilterScreen from '../screens/TripFilterScreen';
import TripDetailsScreen from '../screens/TripDetailsScreen';
import PlanTripScreen from '../screens/PlanTripScreen';

const Stack = createNativeStackNavigator();

const WebNotSupportedScreen = ({ title }) => (
  <View style={styles.webFallbackContainer}>
    <Text style={styles.webFallbackTitle}>{title}</Text>
    <Text style={styles.webFallbackText}>
      Ta funkcja mapy nie jest dostępna w wersji web. Użyj aplikacji Android/iOS.
    </Text>
  </View>
);

const MapScreen = Platform.OS === 'web'
  ? () => <WebNotSupportedScreen title="Mapa" />
  : require('../screens/MapaScreen').default;

const HitsScreen = Platform.OS === 'web'
  ? () => <WebNotSupportedScreen title="Rekomendowane miejsca" />
  : require('../screens/HitsScreen').default;

const DojazdScreen = Platform.OS === 'web'
  ? () => <WebNotSupportedScreen title="GPS" />
  : require('../screens/DojazdScreen').default;

const HotelsScreen = Platform.OS === 'web'
  ? () => <WebNotSupportedScreen title="Hotels" />
  : require('../screens/HotelsScreen').default;

export default function AppNavigator({ isLoggedIn, setIsLoggedIn, setUserEmail }) {
  return (
    <Stack.Navigator>
      {!isLoggedIn ? (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Login" options={{ headerShown: false }}>
            {(props) => (
              <LoginScreen {...props} setIsLoggedIn={setIsLoggedIn} setUserEmail={setUserEmail} />
            )}
          </Stack.Screen>
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Rejestracja' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="TripList" options={{ title: 'Lista podróży' }}>
            {(props) => <TripListScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
          </Stack.Screen>

          <Stack.Screen name="AddTrip" component={AddTripScreen} options={{ title: 'Dodaj podróż' }} />
          <Stack.Screen name="TripFilter" component={TripFilterScreen} options={{ title: 'Filtruj' }} />
          <Stack.Screen name="TripDetails" component={TripDetailsScreen} options={{ title: 'Szczegóły podróży' }} />
          <Stack.Screen name="Map" component={MapScreen} options={{ title: 'Mapa' }} />
          <Stack.Screen name="PlanTrip" component={PlanTripScreen} options={{ title: 'Plany' }} />
          <Stack.Screen name="Hits" component={HitsScreen} options={{ title: 'Rekomendowane miejsca' }} />
          <Stack.Screen name="Dojazd" component={DojazdScreen} options={{ title: 'GPS' }} />
          <Stack.Screen name="Hotels" component={HotelsScreen} options={{ title: 'Hotels' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  webFallbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#eceff3',
  },
  webFallbackTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    color: '#1f2937',
  },
  webFallbackText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#4b5563',
    lineHeight: 22,
  },
});
