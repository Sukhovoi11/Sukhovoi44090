import React, { useState, useContext } from 'react';
import { View, TextInput, Image, ScrollView, Text, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { TripsContext } from '../context/TripsContext';
import { styles } from '../style/styles';

export default function AddTripScreen({ navigation }) {
  const { addTrip } = useContext(TripsContext);
  const [isLoading, setIsLoading] = useState(false);

  const [trip, setTrip] = useState({
    destination: '',
    note: '',
    photo: '',
    date: '',
  });

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Toast.show({
        type: 'error',
        position: 'bottom',
        text1: 'Brak uprawnień do galerii',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      setTrip({ ...trip, photo: result.assets[0].uri });
    }
  };

  const handleAdd = async () => {
    if (!trip.destination || !trip.date) {
      Toast.show({
        type: 'error',
        position: 'bottom',
        text1: 'Wypełnij wymagane pola: miejsce i data',
      });
      return;
    }

    if (isLoading) {
      Toast.show({
        type: 'info',
        position: 'bottom',
        text1: 'Dodawanie w toku...',
      });
      return;
    }

    try {
      setIsLoading(true);

      await addTrip({
        destination: trip.destination,
        note: trip.note || '', // гарантия, что не undefined
        date: trip.date,
        photo: trip.photo || '', // гарантия, что не undefined
      });

      Toast.show({
        type: 'success',
        position: 'bottom',
        text1: 'Wycieczka została dodana!',
      });

      navigation.goBack();
    } catch (error) {
      Toast.show({
        type: 'error',
        position: 'bottom',
        text1: 'Błąd podczas dodawania wycieczki',
      });
      console.error('Error adding trip: ', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.authFlex}>
      <View style={styles.authContainer}>
        <Text style={styles.detailsTitle}>Dodaj nową wycieczkę</Text>

        <TextInput
          style={styles.authInput}
          placeholder="Miejsce docelowe"
          value={trip.destination}
          onChangeText={(text) => setTrip({ ...trip, destination: text })}
        />

        <TextInput
          style={styles.authInput}
          placeholder="Data (np. 2025-07-20)"
          value={trip.date}
          onChangeText={(text) => setTrip({ ...trip, date: text })}
        />

        <TextInput
          style={styles.authInput}
          placeholder="Notatka (opcjonalna)"
          value={trip.note}
          onChangeText={(text) => setTrip({ ...trip, note: text })}
          multiline
        />

        {trip.photo ? (
          <Image source={{ uri: trip.photo }} style={styles.imagePreview} />
        ) : (
          <View style={styles.imagePreview}>
            <Text>Brak zdjęcia</Text>
          </View>
        )}

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={pickImage}>
            <Text style={styles.buttonText}>Wybierz zdjęcie</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={handleAdd} disabled={isLoading}>
            <Text style={styles.buttonText}>Dodaj wycieczkę</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
