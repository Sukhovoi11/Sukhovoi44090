import React, { useContext, useState } from 'react';
import { View, TextInput, Text, Button } from 'react-native';
import { styles } from '../style/styles';
import { TripsContext } from '../context/TripsContext';
import { db, auth } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const FilterBar = () => {
  const {
    filterDestination,
    setFilterDestination,
    filterDate,
    setFilterDate,
    filterNotes,
    setFilterNotes,
    setTrips
  } = useContext(TripsContext);

  const handleFilterTrips = async () => {
    const currentUserId = auth.currentUser?.uid;
    if (!currentUserId) return;

    try {
      const conditions = [where('userId', '==', currentUserId)];

      if (filterDestination) {
        conditions.push(where('destination', '==', filterDestination));
      }

      if (filterDate) {
        // Предполагаем, что дата хранится в формате строки или Timestamp
        conditions.push(where('date', '==', filterDate));
      }

      if (filterNotes) {
        // Здесь фильтрация по заметкам (если заметки — это поле в документе)
        conditions.push(where('notes', '==', filterNotes));
      }

      const q = query(collection(db, 'trips'), ...conditions);

      const querySnapshot = await getDocs(q);
      const filteredTrips = [];
      querySnapshot.forEach((doc) => {
        filteredTrips.push({ id: doc.id, ...doc.data() });
      });

      setTrips(filteredTrips);
    } catch (error) {
      console.error('Ошибка при фильтрации поездок:', error);
    }
  };

  return (
    <View style={styles.authContainer}>
      <Text style={styles.detailsTitle}>Filtruj podróże</Text>

      <TextInput
        style={styles.authInput}
        placeholder="Filtruj po miejscu docelowym"
        value={filterDestination}
        onChangeText={setFilterDestination}
      />

      <TextInput
        style={styles.authInput}
        placeholder="Filtruj po дате (YYYY-MM-DD)"
        value={filterDate}
        onChangeText={setFilterDate}
      />

      <TextInput
        style={styles.authInput}
        placeholder="Filtruj по заметкам"
        value={filterNotes}
        onChangeText={setFilterNotes}
      />

      <Button title="Filtruj" onPress={handleFilterTrips} />
    </View>
  );
};

export default FilterBar;
