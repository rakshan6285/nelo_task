import AsyncStorage from '@react-native-async-storage/async-storage';

export const BASE_URL = 'http://192.168.1.44:4000';

// Generic request function
async function makeRequest(endpoint, method = 'GET', body = null, auth = false) {
  try {
    let headers = {
      'Content-Type': 'application/json',
    };

    // Add token if authentication is required
    if (auth) {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const options = {
      method: method,
      headers: headers,
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.log('API Error:', error.message);
    throw error;
  }
}

// API functions
export async function registerUser(userData) {
  return await makeRequest('/auth/register', 'POST', userData);
}

export async function loginUser(userData) {
  return await makeRequest('/auth/login', 'POST', userData);
}

export async function getAllPosts(page = 1, limit = 10) {
  return await makeRequest(`/posts?page=${page}&limit=${limit}`);
}

export async function getPostById(id) {
  return await makeRequest(`/posts/${id}`);
}

export async function createNewPost(postData) {
  return await makeRequest('/posts', 'POST', postData, true);
}
