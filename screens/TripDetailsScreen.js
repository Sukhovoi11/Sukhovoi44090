import React, { useContext } from 'react';
import { View, Text, Image, Alert, ScrollView } from 'react-native';
import { TripsContext } from '../context/TripsContext';
import { styles } from '../style/styles';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function TripDetailsScreen({ route, navigation }) {
    const { trip } = route.params || {};
    const { trips, toggleCompleted } = useContext(TripsContext);

    if (!trip) {
        Alert.alert("Błąd", "Brak danych podróży.");
        navigation.goBack();
        return null;
    }

    const index = trips.findIndex(
        t => t.id === trip.id
    );

    const handleToggle = async () => {
        if (index !== -1) {
            try {
                toggleCompleted(index);

                if (trip.id) {
                    const tripRef = doc(db, 'trips', trip.id);
                    await updateDoc(tripRef, {
                        completed: !trip.completed
                    });
                } else {
                    console.warn("Brak ID podróży — nie można zsynchronizować z Firebase");
                }

                navigation.goBack();
            } catch (error) {
                Alert.alert("Błąd", "Nie udało się zsynchronizować zmiany z Firebase.");
                console.error("Firebase update error:", error);
            }
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.authFlex}>
            <View style={styles.authContainer}>
                <Text style={styles.detailsTitle}>{trip.destination}</Text>

                {trip.image ? (
                    <Image source={{ uri: trip.image }} style={styles.detailsImage} />
                ) : (
                    <View style={styles.imagePreview}>
                        <Text>Brak zdjęcia</Text>
                    </View>
                )}

                <Text style={styles.detailsText}>Data: {trip.date}</Text>
                <Text style={styles.detailsText}>Opis: {trip.note || 'Brak opisu'}</Text>

                <Text style={styles.detailsText}>
                    Zakończona: {trip.completed ? 'Tak' : 'Nie'}
                </Text>

                <View style={styles.buttonRow}>
                    <View style={styles.button}>
                        <Text style={styles.buttonText} onPress={handleToggle}>
                            {trip.completed ? 'Oznacz jako niezakończoną' : 'Oznacz jako zakończoną'}
                        </Text>
                    </View>

                    <View style={styles.button}>
                        <Text style={styles.buttonText} onPress={() => navigation.goBack()}>
                            Wróć
                        </Text>
                    </View>
                </View>
            </View>
        </ScrollView>
    );
}
