import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  FlatList,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Constants from 'expo-constants';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';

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


const isExpoGo = Constants.executionEnvironment === 'storeClient';
const notificationsAvailable = Platform.OS !== 'web' && !isExpoGo;

function getNotificationsModule() {
  if (!notificationsAvailable) {
    return null;
  }

  try {
    // Важно: загружаем модуль только в поддерживаемых средах,
    // чтобы Expo Go SDK 53 не падал на инициализации remote push API.
    return require('expo-notifications');
  } catch (error) {
    console.error('Nie można załadować expo-notifications:', error);
    return null;
  }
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
    if (!notificationsAvailable) {
      return;
    }

    const Notifications = getNotificationsModule();
    if (!Notifications) {
      return;
    }

    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Brak uprawnień do powiadomień');
      }
    } catch (error) {
      console.error('Błąd uprawnień powiadomień:', error);
    }
  };

  const scheduleNotification = async (plan) => {
    if (!notificationsAvailable) {
      return null;
    }

    const Notifications = getNotificationsModule();
    if (!Notifications) {
      return null;
    }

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

    if (notificationsAvailable) {
      Alert.alert('Sukces', 'Plan podróży dodany i powiadomienie ustawione.');
      return;
    }

    Alert.alert(
      'Sukces',
      'Plan podróży dodany. Powiadomienia działają tylko poza Expo Go i nie są wspierane na web.'
    );
  };

  const deletePlan = async (id) => {
    const newPlans = plans.filter((plan) => plan.id !== id);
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
            Alert.alert('Potwierdzenie', 'Czy na pewno chcesz usunąć ten plan?', [
              { text: 'Anuluj', style: 'cancel' },
              { text: 'Usuń', style: 'destructive', onPress: () => deletePlan(item.id) },
            ])
          }
        >
          <Text style={styles.deleteButtonText}>Usuń</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {!notificationsAvailable && (
        <Text style={styles.infoText}>
          Уведомления отключены в Expo Go и в web. Для Android/iOS используйте development build.
        </Text>
      )}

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
        Wybrana data i godzina: {`${selectedDate.toLocaleDateString()} ${selectedTime.toLocaleTimeString()}`}
      </Text>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={selectedTime}
          mode="time"
          is24Hour
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleTimeChange}
        />
      )}

      <Button title="Dodaj plan" onPress={addPlan} />

      <FlatList
        data={plans}
        keyExtractor={(item) => item.id}
        renderItem={renderPlanItem}
        ListEmptyComponent={<Text style={{ marginTop: 20 }}>Brak zaplanowanych podróży.</Text>}
        contentContainerStyle={{ paddingBottom: 80 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#eceff3',
  },
  infoText: {
    marginBottom: 12,
    color: '#4b5563',
    fontSize: 13,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  planItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    marginTop: 10,
    backgroundColor: '#f8fafc',
  },
  planLocation: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    marginLeft: 10,
    backgroundColor: '#6b7280',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
