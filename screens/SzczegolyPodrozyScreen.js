import React from 'react';
import { View, Text } from 'react-native';

export default function SzczegolyPodrozyScreen({ route }) {
  const { tripId } = route.params;

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Szczegóły podróży ID: {tripId}</Text>
    </View>
  );
}
