import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { getPosts, patchPost, deletePost } from '../api/client';
import SwipeablePostItem from '../components/SwipeablePostItem';

export default function FeedScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const limit = 10;

  const fetchPosts = async (reset = false) => {
    if (loading) return;
    try {
      setLoading(true);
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

  const handleDelete = async (id) => {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Yes',
        onPress: async () => {
          try {
            await deletePost(id);
            setPosts(prev => prev.filter(p => p.id !== id));
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        }
      }
    ]);
  };

  const handleEdit = (post) => {
    // Navigate to Add/Edit screen or open modal
    navigation.navigate('AddPost', { post });
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View style={styles.header}>
        <Text style={styles.title}>Feed</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddPost')}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>+ New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SwipeablePostItem
            post={item}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        )}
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
  addBtn: { backgroundColor: '#111', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 }
});
