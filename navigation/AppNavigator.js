import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import TripListScreen from '../screens/TripListScreen';
import AddTripScreen from '../screens/AddTripScreen';
import TripFilterScreen from '../screens/TripFilterScreen';
import TripDetailsScreen from '../screens/TripDetailsScreen';
import MapScreen from '../screens/MapaScreen';
import PlanTripScreen from '../screens/PlanTripScreen';
import HitsScreen from '../screens/HitsScreen';
import DojazdScreen from '../screens/DojazdScreen';
import HotelsScreen from '../screens/HotelsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator({ isLoggedIn, setIsLoggedIn, setUserEmail }) {
  return (
    <Stack.Navigator>
      {!isLoggedIn ? (
        <>
          <Stack.Screen
            name="Welcome"
            component={WelcomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Login" options={{ headerShown: false }}>
            {(props) => (
              <LoginScreen
                {...props}
                setIsLoggedIn={setIsLoggedIn}
                setUserEmail={setUserEmail}
              />
            )}
          </Stack.Screen>
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: 'Rejestracja' }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="TripList"
            options={{ title: 'Lista podróży' }}
          >
            {(props) => (
              <TripListScreen
                {...props}
                setIsLoggedIn={setIsLoggedIn}
              />
            )}
          </Stack.Screen>

          <Stack.Screen
            name="AddTrip"
            component={AddTripScreen}
            options={{ title: 'Dodaj podróż' }}
          />

          <Stack.Screen
            name="TripFilter"
            component={TripFilterScreen}
            options={{ title: 'Filtruj' }}
          />

          <Stack.Screen
            name="TripDetails"
            component={TripDetailsScreen}
            options={{ title: 'Szczegóły podróży' }}
          />

          <Stack.Screen
            name="Map"
            component={MapScreen}
            options={{ title: 'Mapa' }}
          />

          <Stack.Screen
            name="PlanTrip"
            component={PlanTripScreen}
            options={{ title: 'Plany' }}
          />

          <Stack.Screen
            name="Hits"
            component={HitsScreen}
            options={{ title: 'Rekomendowane miejsca' }}
          />

          <Stack.Screen
           name="Dojazd"
           component={DojazdScreen}
           options={{ title: 'GPS' }}
          />

          <Stack.Screen
           name="Hotels"
           component={HotelsScreen}
           options={{ title: 'Hotels' }}
            />
        </>
      )}
    </Stack.Navigator>
  );
}
