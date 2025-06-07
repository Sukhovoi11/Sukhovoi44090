import React from 'react';
import { View, Text, Button } from 'react-native';

export default function ListaPodrozyScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Lista podróży</Text>
      <Button
        title="Zobacz szczegóły"
        onPress={() => navigation.navigate('Szczegoly', { tripId: 1 })}
      />
      <Button
        title="Pokaż mapę"
        onPress={() => navigation.navigate('Mapa')}
      />
    </View>
  );
}
