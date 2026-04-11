import React from 'react';
import { Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }) {
  return (
    <LinearGradient colors={['#1f2937', '#4b5563']} style={styles.container}>
      <Text style={styles.title}>Trip Planner</Text>

      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.buttonText}>Click to Start</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 46,
    fontWeight: '900',
    color: '#f9fafb',
    marginBottom: 56,
    letterSpacing: 1,
  },
  button: {
    backgroundColor: '#e5e7eb',
    width: width * 0.72,
    paddingVertical: 16,
    borderRadius: 40,
    boxShadow: '0px 10px 22px rgba(0, 0, 0, 0.22)',
    elevation: 5,
  },
  buttonText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 20,
    textAlign: 'center',
  },
});
