import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ImageBackground, Animated, Easing } from 'react-native';
import { saveToken } from '../utils/storage';
import { api } from '../api/client';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Animated opacity for blinking
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.6,
          duration: 800,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [fadeAnim]);

  const onLogin = async () => {
    if (!email || !password) return Alert.alert('Validation', 'Email and password are required');
    try {
      setLoading(true);
      const res = await api.login({ email, password });
      await saveToken(res.token);
      navigation.reset({ index: 0, routes: [{ name: 'Feed' }] });
    } catch (e) {
      Alert.alert('Login failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require('../assets/images.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.container}>
        <Text style={styles.title}>NELO</Text>
        <Animated.View style={{ opacity: fadeAnim }}>
          <TextInput
            placeholder="Email"
            style={styles.input}
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            placeholderTextColor="#555"
          />
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim, marginTop: 16 }}>
          <TextInput
            placeholder="Password"
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholderTextColor="#555"
          />
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim, marginTop: 24 }}>
          <TouchableOpacity style={styles.btn} onPress={onLogin} disabled={loading}>
            <Text style={styles.btnText}>{loading ? 'Signing in...' : 'Login'}</Text>
          </TouchableOpacity>
        </Animated.View>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={{ marginTop: 20, color: '#fff', textAlign: "center" }}>Create an account</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  container: { 
    flex: 1, 
    padding: 20, 
    justifyContent: 'center', 
    backgroundColor: 'rgba(0,0,0,0.4)' 
  }, 
  title: { 
    fontSize: 28, 
    fontWeight: '700', 
    textAlign: 'center', 
    marginBottom: 40, 
    color: '#fff' 
  },
  input: { 
    borderWidth: 1, 
    borderColor: '#ddd', 
    padding: 16, 
    borderRadius: 8, 
    backgroundColor: 'rgba(255,255,255,0.8)', 
    fontSize: 16 
  },
  btn: { 
    backgroundColor: '#111', 
    padding: 16, 
    borderRadius: 8, 
    alignItems: 'center' 
  },
  btnText: { 
    color: '#fff', 
    fontWeight: '600', 
    fontSize: 16 
  }
});
