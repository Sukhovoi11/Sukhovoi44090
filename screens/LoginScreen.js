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
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import Toast from 'react-native-toast-message';
import { styles } from '../style/styles';

export default function LoginScreen({ setIsLoggedIn, setUserEmail, navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({
        type: 'error',
        position: 'bottom',
        text1: 'Wprowadź email i hasło',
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
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      setUserEmail(user.email);
      setIsLoggedIn(true);
      // Не нужно делать navigation.reset или navigate здесь,
      // т.к. AppNavigator поменяет стек сам при изменении isLoggedIn
    } catch (error) {
      Toast.show({
        type: 'error',
        position: 'bottom',
        text1: 'Błąd logowania',
        text2: error.message,
      });
      console.error(error);
    }
  };

  return (
      <KeyboardAvoidingView
          style={styles.authFlex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.authContainer}>
            <Text style={styles.authTitle}>Logowanie</Text>

            <TextInput
                placeholder="Email"
                style={styles.authInput}
                value={email}
                onChangeText={setEmail}
                placeholderTextColor="#B0B0B0"
            />

            <TextInput
                placeholder="Hasło"
                secureTextEntry
                style={styles.authInput}
                value={password}
                onChangeText={setPassword}
                placeholderTextColor="#B0B0B0"
            />

            <TouchableOpacity style={styles.authButton} onPress={handleLogin}>
              <Text style={styles.authButtonText}>Zaloguj się</Text>
            </TouchableOpacity>

            <Text
                onPress={() => navigation.navigate('Register')}
                style={styles.authLink}
            >
              Nie masz konta? <Text style={styles.authLinkBold}>Zarejestruj się</Text>
            </Text>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
  );
}
