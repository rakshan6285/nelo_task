import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { getPosts, patchPost, deletePost } from '../api/client';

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
    // Navigate to AddPost screen with post data
    navigation.navigate('AddPost', { post });
  };

  const renderItem = ({ item }) => (
    <Swipeable
      renderRightActions={() => (
        <View style={{ flexDirection: 'row', marginVertical: 4 }}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: 'red' }]}
            onPress={() => handleDelete(item.id)}
          >
            <Text style={styles.actionText}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    >
      <View style={styles.postContainer}>
        <View style={styles.row}>
          <Text style={styles.postTitle}>{item.title}</Text>
          <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)}>
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.postContent}>{item.content}</Text>
      </View>
    </Swipeable>
  );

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
  postContainer: { backgroundColor: '#fff', padding: 12, marginVertical: 4, borderRadius: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  postTitle: { fontSize: 16, fontWeight: '700' },
  postContent: { marginTop: 4, color: '#555' },
  editBtn: { backgroundColor: 'orange', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  editText: { color: '#fff', fontWeight: '700' },
  actionBtn: { justifyContent: 'center', alignItems: 'center', width: 80, borderRadius: 8 },
  actionText: { color: '#fff', fontWeight: '700' },
});
