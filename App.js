import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './navigation/AppNavigator';
import { TripsProvider } from './context/TripsContext';
import Toast from 'react-native-toast-message';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    console.log("isLoggedIn:", isLoggedIn);
    console.log("userEmail:", userEmail);
  }, [isLoggedIn, userEmail]);

  return (
    <TripsProvider userEmail={userEmail}>
      <NavigationContainer>
        <AppNavigator
          isLoggedIn={isLoggedIn}
          setIsLoggedIn={setIsLoggedIn}
          setUserEmail={setUserEmail}
        />
      </NavigationContainer>
      <Toast />
    </TripsProvider>
  );
}
