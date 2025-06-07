import React, { useEffect, useContext } from 'react';
import { SectionList, View, Text, Button, TouchableOpacity, Image } from 'react-native';
import { styles } from '../style/styles';
import { TripsContext } from '../context/TripsContext';
import { db, auth } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const TripList = ({ onDelete, onPressItem }) => {
  const { trips, setTrips, updateTrip } = useContext(TripsContext);

  useEffect(() => {
    const fetchTrips = async () => {
      const currentUserId = auth.currentUser?.uid;
      if (currentUserId) {
        try {
          const q = query(collection(db, 'trips'), where('userId', '==', currentUserId));
          const querySnapshot = await getDocs(q);
          const fetchedTrips = [];
          querySnapshot.forEach((doc) => {
            fetchedTrips.push({ id: doc.id, ...doc.data() });
          });
          setTrips(fetchedTrips);
        } catch (error) {
          console.error('Błąd podczas ładowania podróży: ', error);
        }
      } else {
        setTrips([]);
      }
    };

    fetchTrips();
  }, [setTrips]);

  const handleToggleCompleted = async (id, currentStatus) => {
    try {
      await updateTrip(id, { completed: !currentStatus });
    } catch (error) {
      console.error('Błąd przy aktualizacji podróży:', error);
    }
  };

  const sectionData = [
    {
      title: 'Nadchodzące podróże',
      data: trips.filter((t) => !t.completed),
    },
    {
      title: 'Zakończone podróże',
      data: trips.filter((t) => t.completed),
    },
  ];

  return (
    <SectionList
      sections={sectionData}
      keyExtractor={(item, index) => `${item.destination}-${index}`}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <View style={styles.itemRow}>
            {item.image && <Image source={{ uri: item.image }} style={styles.listImage} />}
            <TouchableOpacity onPress={() => onPressItem(item)} style={{ flex: 1 }}>
              <Text style={item.completed ? styles.bought : styles.name}>{item.destination}</Text>
              <Text style={styles.details}>{item.date}</Text>
            </TouchableOpacity>
            <Button title="Usuń" onPress={() => onDelete(item.id)} />
            <Button
              title={item.completed ? 'Oznacz jako niezakończoną' : 'Oznacz jako zakończoną'}
              onPress={() => handleToggleCompleted(item.id, item.completed)}
            />
          </View>
        </View>
      )}
      renderSectionHeader={({ section: { title } }) => (
        <View style={styles.headerContainer}>
          <Text style={styles.sectionHeader}>{title}</Text>
        </View>
      )}
      stickySectionHeadersEnabled={true}
    />
  );
};

export default TripList;
