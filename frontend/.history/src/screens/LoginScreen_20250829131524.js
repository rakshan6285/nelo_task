import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ImageBackground } from 'react-native';
import { saveToken } from '../utils/storage';
import { api } from '../api/client';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });

  const validate = () => {
    let valid = true;
    let tempErrors = { email: '', password: '' };

    // Email validation
    if (!email) {
      tempErrors.email = 'Email is required';
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Email is invalid';
      valid = false;
    }

    // Password validation
    if (!password) {
      tempErrors.password = 'Password is required';
      valid = false;
    } else if (password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
      valid = false;
    }

    setErrors(tempErrors);
    return valid;
  };

  const onLogin = async () => {
    if (!validate()) return; // stop if validation fails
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
    // <ImageBackground
    //   source={require('../assets/images.jpg')}
    //   style={styles.background}
    //   resizeMode="cover"
    // >
      <View style={styles.container}>
        <Text style={styles.title}>NELO</Text>

        <TextInput
          placeholder="Email"
          style={styles.input}
          autoCapitalize="none"
          value={email}
          onChangeText={text => {
            setEmail(text);
            setErrors(prev => ({ ...prev, email: '' }));
          }}
          placeholderTextColor="#555"
        />
        {errors.email ? <Text style={styles.error}>{errors.email}</Text> : null}

        <TextInput
          placeholder="Password"
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={text => {
            setPassword(text);
            setErrors(prev => ({ ...prev, password: '' }));
          }}
          placeholderTextColor="#555"
        />
        {errors.password ? <Text style={styles.error}>{errors.password}</Text> : null}

        <TouchableOpacity style={styles.btn} onPress={onLogin} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Signing in...' : 'Login'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={{ marginTop: 12, color: '#fff', textAlign: 'center' }}>Create an account</Text>
        </TouchableOpacity>
      </View>
    // </ImageBackground>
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
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center', marginBottom: 24, color: '#fff' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 18, borderRadius: 8, marginBottom: 6, backgroundColor: 'rgba(255,255,255,0.8)' },
  btn: { backgroundColor: '#111', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  btnText: { color: '#fff', fontWeight: '600' },
  error: { color: 'red', marginBottom: 8, marginLeft: 4 }
});
