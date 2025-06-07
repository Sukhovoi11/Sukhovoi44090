import React, { useContext } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { TripsContext } from '../context/TripsContext';
import { styles } from '../style/styles';
import TripList from '../components/TripList';
import Icon from 'react-native-vector-icons/Ionicons'; // не забудь установить react-native-vector-icons

export default function TripListScreen({ navigation, setIsLoggedIn }) {
  const {
    trips,
    deleteTrip,
    filterDestination,
    filterDate,
    filterNotes,
  } = useContext(TripsContext);

  const filteredTrips = trips.filter((trip) => {
    const destinationMatch =
      !filterDestination ||
      trip.destination.toLowerCase().includes(filterDestination.toLowerCase());

    const dateMatch =
      !filterDate || (trip.date && trip.date.includes(filterDate));

    const notesMatch =
      !filterNotes ||
      (trip.notes && trip.notes.toLowerCase().includes(filterNotes.toLowerCase()));

    return destinationMatch && dateMatch && notesMatch;
  });

  return (
    <View style={styles.container}>

      {/* Первый ряд кнопок */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('AddTrip')}
          activeOpacity={0.7}
        >
          <Icon name="add-circle-outline" size={26} color="#fff" />
          <Text style={styles.buttonText}>Dodaj podróż</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('TripFilter')}
          activeOpacity={0.7}
        >
          <Icon name="funnel-outline" size={26} color="#fff" />
          <Text style={styles.buttonText}>Filtruj</Text>
        </TouchableOpacity>
      </View>

      {/* Второй ряд кнопок */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Map')}
          activeOpacity={0.7}
        >
          <Icon name="map-outline" size={26} color="#fff" />
          <Text style={styles.buttonText}>Mapa</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Hits')}
          activeOpacity={0.7}
        >
          <Icon name="star-outline" size={26} color="#fff" />
          <Text style={styles.buttonText}>Hits</Text>
        </TouchableOpacity>
      </View>

      {/* Третий ряд кнопок */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('PlanTrip')}
          activeOpacity={0.7}
        >
          <Icon name="calendar-outline" size={26} color="#fff" />
          <Text style={styles.buttonText}>Plany</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Dojazd')}
          activeOpacity={0.7}
        >
          <Icon name="car-outline" size={26} color="#fff" />
          <Text style={styles.buttonText}>Dojazd</Text>
        </TouchableOpacity>
      </View>

      {/* Четвертый ряд кнопок */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Hotels')}
          activeOpacity={0.7}
        >
          <Icon name="bed-outline" size={26} color="#fff" />
          <Text style={styles.buttonText}>Hotels</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.logoutButton]}
          onPress={() => setIsLoggedIn(false)}
          activeOpacity={0.7}
        >
          <Icon name="log-out-outline" size={26} color="#fff" />
          <Text style={styles.buttonText}>Wyloguj</Text>
        </TouchableOpacity>
      </View>

      {/* Список поездок */}
      <TripList
        trips={filteredTrips}
        onDelete={deleteTrip}
        onPressItem={(trip) => navigation.navigate('TripDetails', { trip })}
      />
    </View>
  );
}
