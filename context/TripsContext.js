import React, { createContext, useEffect, useState, useRef } from 'react';
import { db, auth } from '../firebase';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const TripsContext = createContext();

const STORAGE_KEY = '@trips';

const saveTripsToStorage = async (trips) => {
  try {
    const jsonValue = JSON.stringify(trips);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Ошибка сохранения trips в AsyncStorage', e);
  }
};

const loadTripsFromStorage = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Ошибка загрузки trips из AsyncStorage', e);
    return [];
  }
};

export const TripsProvider = ({ children }) => {
  const [trips, setTrips] = useState([]);
  const [filterDestination, setFilterDestination] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterNotes, setFilterNotes] = useState('');
  const isInitialLoad = useRef(true);

  // Сброс поездок при смене пользователя
  useEffect(() => {
    setTrips([]);
    isInitialLoad.current = true;
  }, [auth.currentUser?.uid]);

  // Загрузка данных: сначала из AsyncStorage, если нет - из Firebase
  useEffect(() => {
    const loadTrips = async () => {
      if (!auth.currentUser?.uid) return;

      if (!isInitialLoad.current) return;

      try {
        const storedTrips = await loadTripsFromStorage();

        if (storedTrips.length > 0) {
          setTrips(storedTrips);
          isInitialLoad.current = false;
        } else {
          // Если нет в AsyncStorage, загрузить с Firebase
          const tripsCollection = collection(db, 'trips');
          const q = query(tripsCollection, where('userId', '==', auth.currentUser.uid));
          const querySnapshot = await getDocs(q);
          const tripsData = [];
          querySnapshot.forEach((doc) => {
            tripsData.push({ id: doc.id, ...doc.data() });
          });
          setTrips(tripsData);
          await saveTripsToStorage(tripsData);
          isInitialLoad.current = false;
        }
      } catch (error) {
        console.error('Błąd podczas ładowania podróży:', error);
      }
    };
    loadTrips();
  }, [auth.currentUser?.uid]);

  // При изменении trips сохраняем в AsyncStorage
  useEffect(() => {
    if (!isInitialLoad.current) {
      saveTripsToStorage(trips);
    }
  }, [trips]);

  const addTrip = async (trip) => {
    try {
      const docRef = await addDoc(collection(db, 'trips'), {
        userId: auth.currentUser.uid,
        destination: trip.destination,
        date: trip.date,
        note: trip.note ?? '', // ✅ исправлено: теперь всегда строка
        photoUri: trip.photo || '', // ✅ исправлено имя поля
        location: trip.location || null,
        price: trip.price || 0,
        bought: trip.bought || false,
      });

      const newTrip = {
        id: docRef.id,
        ...trip,
        note: trip.note ?? '',
        photo: trip.photo || ''
      };

      setTrips(prevTrips => [...prevTrips, newTrip]);
      await saveTripsToStorage([...trips, newTrip]);

    } catch (error) {
      console.error('Błąd podczas dodawania podróży:', error);
    }
  };


  const deleteTrip = async (id) => {
    try {
      await deleteDoc(doc(db, 'trips', id));
      const updatedTrips = trips.filter((trip) => trip.id !== id);
      setTrips(updatedTrips);
      await saveTripsToStorage(updatedTrips);
    } catch (error) {
      console.error('Błąd podczas usuwania podróży:', error);
    }
  };

  const updateTrip = async (id, updatedData) => {
    try {
      const tripRef = doc(db, 'trips', id);
      await updateDoc(tripRef, updatedData);
      const updatedTrips = trips.map((trip) => (trip.id === id ? { ...trip, ...updatedData } : trip));
      setTrips(updatedTrips);
      await saveTripsToStorage(updatedTrips);
    } catch (error) {
      console.error('Błąd podczas aktualizacji podróży:', error);
    }
  };

  return (
    <TripsContext.Provider
      value={{
        trips,
        setTrips,
        addTrip,
        deleteTrip,
        updateTrip,
        filterDestination,
        filterDate,
        filterNotes,
        setFilterDestination,
        setFilterDate,
        setFilterNotes,
      }}
    >
      {children}
    </TripsContext.Provider>
  );
};
