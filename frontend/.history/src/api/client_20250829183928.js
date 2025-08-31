// import AsyncStorage from '@react-native-async-storage/async-storage';

// export const BASE_URL = 'http://192.168.1.44:4000';

// async function makeRequest(endpoint, method = 'GET', body = null, auth = false) {
//   try {
//     let headers = {
//       'Content-Type': 'application/json',
//     };

//     if (auth) {
//       const token = await AsyncStorage.getItem('token');
//       if (token) {
//         headers['Authorization'] = `Bearer ${token}`;
//       }
//     }

//     const options = {
//       method: method,
//       headers: headers,
//     };

//     if (body) {
//       options.body = JSON.stringify(body);
//     }

//     const response = await fetch(`${BASE_URL}${endpoint}`, options);
//     const data = await response.json();

//     if (!response.ok) {
//       throw new Error(data.message || 'Something went wrong');
//     }

//     return data;
//   } catch (error) {
//     console.log('API Error:', error.message);
//     throw error;
//   }
// }

// export async function register(userData) {
//   return await makeRequest('/auth/register', 'POST', userData);
// }

// export async function login(userData) {
//   return await makeRequest('/auth/login', 'POST', userData);
// }

// export async function getPosts(page = 1, limit = 10) {
//   return await makeRequest(`/posts?page=${page}&limit=${limit}`);
// }

// export async function getPost(id) {
//   return await makeRequest(`/posts/${id}`);
// }

// export async function createPost(postData) {
//   return await makeRequest('/posts', 'POST', postData, true);
// }

// export async function updatePost(id, postData) {
//   return await makeRequest(`/posts/${id}`, 'PUT', postData, true);
// }

// export async function deletePost(id) {
//   return await makeRequest(`/posts/${id}`, 'DELETE', null, true);
// }

import { api } from './clientBase'; // your axios instance
import { getToken } from '../utils/storage'; // if you store JWT

// Generic request helper
async function makeRequest(url, method = 'GET', data = null, auth = false) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = await getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await api({
      url,
      method,
      data,
      headers,
    });
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || err.message);
  }
}

// Get posts with pagination
export async function getPosts(page = 1, limit = 10) {
  return await makeRequest(`/posts?page=${page}&limit=${limit}`, 'GET', null, true);
}

// Update a post
export async function updatePost(id, postData) {
  // You can use PATCH if you just want partial update
  return await makeRequest(`/posts/${id}`, 'PATCH', postData, true);
}

// Delete a post
export async function deletePost(id) {
  return await makeRequest(`/posts/${id}`, 'DELETE', null, true);
}

// Add new post
export async function addPost(postData) {
  return await makeRequest(`/posts`, 'POST', postData, true);
}
