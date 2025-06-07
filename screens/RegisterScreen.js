import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
} from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase'; // Убедись, что этот путь корректный
import Toast from 'react-native-toast-message';
import { styles } from '../style/styles';

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    if (!email || !password) {
      Toast.show({
        type: 'error',
        position: 'bottom',
        text1: 'Wypełnij wszystkie pola',
      });
      return;
    }

    if (!email.includes('@')) {
      Toast.show({
        type: 'error',
        position: 'bottom',
        text1: 'Błąd: Email musi zawierać znak "@"',
      });
      return;
    }

    try {
      // Попробуем зарегистрировать пользователя
      await createUserWithEmailAndPassword(auth, email, password);
      Toast.show({
        type: 'success',
        position: 'bottom',
        text1: 'Rejestracja udana',
      });
      navigation.replace('Login');
    } catch (error) {
      // Логируем ошибку для лучшего понимания
      console.error(error);

      // Уточняем ошибку в Toast
      let errorMessage = 'Błąd rejestracji';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Ten email jest już używany';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Błąd: Email jest niepoprawny';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Hasło jest zbyt słabe';
      }

      Toast.show({
        type: 'error',
        position: 'bottom',
        text1: errorMessage,
        text2: error.message,
      });
    }
  };

  return (
      <KeyboardAvoidingView
          style={styles.authFlex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.authContainer}>
            <Text style={styles.authTitle}>Rejestracja</Text>

            <TextInput
                placeholder="Email"
                style={styles.authInput}
                value={email}
                onChangeText={setEmail}
                placeholderTextColor="#B0B0B0"
            />

            <TextInput
                placeholder="Hasło"
                style={styles.authInput}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                placeholderTextColor="#B0B0B0"
            />

            <TouchableOpacity style={styles.authButton} onPress={handleRegister}>
              <Text style={styles.authButtonText}>Zarejestruj się</Text>
            </TouchableOpacity>

            <Text
                onPress={() => navigation.navigate('Login')}
                style={styles.authLink}
            >
              Masz konto? <Text style={styles.authLinkBold}>Zaloguj się</Text>
            </Text>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
  );
}
