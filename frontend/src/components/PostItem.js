import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PostItem({ post }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.content}>{post.content}</Text>
      <Text style={styles.meta}>by {post.author} • {new Date(post.createdAt).toLocaleString()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#eee' },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  content: { fontSize: 14, marginBottom: 6 },
  meta: { fontSize: 12, color: '#666' }
});
