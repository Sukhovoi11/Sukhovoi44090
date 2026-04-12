import { Platform } from 'react-native';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyBGGgQBXjLDE5i90P1y0o4ocskb5xWGLZE',
  authDomain: 'travels-2775f.firebaseapp.com',
  databaseURL: 'https://travels-2775f-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'travels-2775f',
  storageBucket: 'travels-2775f.appspot.com',
  messagingSenderId: '406552460399',
  appId: '1:406552460399:web:ef57b892010585f028219a',
};

const app = initializeApp(firebaseConfig);

const auth = Platform.OS === 'web'
  ? getAuth(app)
  : initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });

const db = getFirestore(app);

export { auth, db };