import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

// Хук для управления датой и временем
function useDateTime() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleDateChange = (event, date) => {
    setShowDatePicker(false);
    if (event.type === 'dismissed') {
      return;
    }
    if (date) {
      setSelectedDate(new Date(date));
    }
  };

  const handleTimeChange = (event, time) => {
    setShowTimePicker(false);
    if (event.type === 'dismissed') {
      return;
    }
    if (time) {
      setSelectedTime(new Date(time));
    }
  };

  return {
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    showDatePicker,
    setShowDatePicker,
    showTimePicker,
    setShowTimePicker,
    handleDateChange,
    handleTimeChange,
  };
}

export default function PlanowaniePodrozyScreen() {
  const [location, setLocation] = useState('');
  const [plans, setPlans] = useState([]);

  const {
    selectedDate,
    selectedTime,
    showDatePicker,
    showTimePicker,
    setShowDatePicker,
    setShowTimePicker,
    handleDateChange,
    handleTimeChange,
    setSelectedDate,
    setSelectedTime,
  } = useDateTime();

  useEffect(() => {
    loadPlans();
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Brak uprawnień do powiadomień');
    }
  };

  const scheduleNotification = async (plan) => {
    try {
      const trigger = {
        type: 'timestamp',
        timestamp: plan.date.getTime(),
      };

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Planowana podróż',
          body: `Czas na podróż do ${plan.location}!`,
          sound: true,
        },
        trigger,
      });
      return notificationId;
    } catch (error) {
      console.error('Błąd powiadomienia:', error);
      return null;
    }
  };

  const savePlans = async (plansToSave) => {
    try {
      await AsyncStorage.setItem('plans', JSON.stringify(plansToSave));
    } catch (error) {
      console.error('Błąd zapisu planów:', error);
    }
  };

  const loadPlans = async () => {
    try {
      const savedPlans = await AsyncStorage.getItem('plans');
      if (savedPlans) {
        setPlans(JSON.parse(savedPlans));
      }
    } catch (error) {
      console.error('Błąd ładowania planów:', error);
    }
  };

  const addPlan = async () => {
    if (!location.trim()) {
      Alert.alert('Błąd', 'Proszę podać miejsce podróży.');
      return;
    }

    const finalDate = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      selectedTime.getHours(),
      selectedTime.getMinutes(),
      0,
      0
    );

    if (finalDate <= new Date()) {
      Alert.alert('Błąd', 'Wybierz datę i godzinę w przyszłości.');
      return;
    }

    const newPlan = {
      id: Date.now().toString(),
      location,
      date: finalDate,
    };

    const notificationId = await scheduleNotification(newPlan);
    if (notificationId) {
      newPlan.notificationId = notificationId;
    }

    const newPlans = [...plans, newPlan];
    setPlans(newPlans);
    await savePlans(newPlans);

    setLocation('');
    setSelectedDate(new Date());
    setSelectedTime(new Date());

    Alert.alert('Sukces', 'Plan podróży dodany i powiadomienie ustawione.');
  };

  const deletePlan = async (id) => {
    const newPlans = plans.filter(plan => plan.id !== id);
    setPlans(newPlans);
    await savePlans(newPlans);
    Alert.alert('Usunięto', 'Plan podróży został usunięty.');
  };

  const renderPlanItem = ({ item }) => {
    return (
      <View style={styles.planItem}>
        <View style={{ flex: 1 }}>
          <Text style={styles.planLocation}>Podróż do: {item.location}</Text>
          <Text>Data i godzina: {new Date(item.date).toLocaleString()}</Text>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() =>
            Alert.alert(
              'Potwierdzenie',
              'Czy na pewno chcesz usunąć ten plan?',
              [
                { text: 'Anuluj', style: 'cancel' },
                { text: 'Usuń', style: 'destructive', onPress: () => deletePlan(item.id) },
              ]
            )
          }
        >
          <Text style={styles.deleteButtonText}>Usuń</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Miejsce podróży:</Text>
      <TextInput
        style={styles.input}
        placeholder="Wpisz miejsce"
        value={location}
        onChangeText={setLocation}
      />

      <View style={styles.buttonRow}>
        <Button title="Wybierz datę" onPress={() => setShowDatePicker(true)} />
        <Button title="Wybierz godzinę" onPress={() => setShowTimePicker(true)} />
      </View>

      <Text style={styles.label}>
        Wybrana data i godzina:{' '}
        {`${selectedDate.toLocaleDateString()} ${selectedTime.toLocaleTimeString()}`}
      </Text>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={selectedTime}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      )}

      <Button title="Dodaj plan" onPress={addPlan} />

      <Text style={[styles.label, { marginTop: 30 }]}>Twoje plany podróży:</Text>
      {plans.length === 0 ? (
        <Text>Brak planów.</Text>
      ) : (
        <FlatList
          data={plans}
          keyExtractor={(item) => item.id}
          renderItem={renderPlanItem}
          contentContainerStyle={{ paddingBottom: 30 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  label: {
    fontSize: 18,
    marginBottom: 10,
    marginTop: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 6,
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
  },
  planItem: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#888',
    borderRadius: 8,
    padding: 12,
    marginVertical: 6,
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
  },
  planLocation: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  deleteButton: {
    marginLeft: 10,
    backgroundColor: '#d9534f',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
