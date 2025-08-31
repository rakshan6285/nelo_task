import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { getPosts, deletePost } from '../api/client';

export default function FeedScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const limit = 10;

  const fetchPosts = async (reset = false) => {
    if (loading) return;
    setLoading(true);
    try {
      const data = await getPosts(reset ? 1 : page, limit);
      if (reset) {
        setPosts(data.data);
        setPage(2);
      } else {
        setPosts(prev => [...prev, ...data.data]);
        setPage(prev => prev + 1);
      }
      setTotal(data.total);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(true); }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPosts(true);
    setRefreshing(false);
  }, []);

  const loadMore = () => {
    if (posts.length < total) fetchPosts();
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePost(id);
              setPosts(prev => prev.filter(post => post.id !== id));
            } catch (e) {
              Alert.alert('Error', e.message);
            }
          }
        }
      ]
    );
  };

  const handleEdit = (post) => {
    navigation.navigate('EditPost', { post });
  };

  const renderItem = ({ item }) => (
    <View style={styles.postContainer}>
      <Text style={styles.postTitle}>{item.title}</Text>
      <Text style={styles.postContent}>{item.content}</Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)}>
          <Text style={styles.btnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
          <Text style={styles.btnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View style={styles.header}>
        <Text style={styles.title}>Feed</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddPost')}>
          <Text style={styles.btnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        onEndReachedThreshold={0.2}
        onEndReached={loadMore}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListFooterComponent={loading ? <ActivityIndicator style={{ marginVertical: 12 }} /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '800' },
  addBtn: { backgroundColor: '#111', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '700' },
  postContainer: { padding: 12, borderBottomWidth: 1, borderColor: '#ddd', backgroundColor: '#fff', marginBottom: 8, borderRadius: 6 },
  postTitle: { fontSize: 16, fontWeight: '700' },
  postContent: { fontSize: 14, color: '#555', marginVertical: 4 },
  buttonRow: { flexDirection: 'row', marginTop: 8 ,left:"100%"},
  editBtn: { backgroundColor: '#4CAF50', padding: 8, borderRadius: 6, marginRight: 8 },
  deleteBtn: { backgroundColor: '#F44336', padding: 8, borderRadius: 6 }
});
