import React, { useContext } from 'react';
import { View, Button } from 'react-native';
import FilterBar from '../components/FilterBar';
import { TripsContext } from '../context/TripsContext';
import { styles } from '../style/styles';

export default function TripFilterScreen({ navigation }) {
  const {
    filterDestination, setFilterDestination,
    filterDate, setFilterDate,
    filterNotes, setFilterNotes
  } = useContext(TripsContext);

  return (
    <View style={styles.container}>
      <FilterBar
        filterDestination={filterDestination}
        setFilterDestination={setFilterDestination}
        filterDate={filterDate}
        setFilterDate={setFilterDate}
        filterNotes={filterNotes}
        setFilterNotes={setFilterNotes}
      />

      <Button title="Zamknij" onPress={() => navigation.goBack()} />
    </View>
  );
}
