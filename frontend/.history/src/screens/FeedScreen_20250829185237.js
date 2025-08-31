import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, RefreshControl,
  ActivityIndicator, Alert, StyleSheet, TextInput, Modal
} from 'react-native';
import { getPosts, deletePost, updatePost } from '../api/client';

export default function FeedScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentPost, setCurrentPost] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const limit = 10;

  // Fetch posts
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

  // Delete post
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

  // Open edit modal
  const handleEdit = (post) => {
    setCurrentPost(post);
    setEditTitle(post.title);
    setEditContent(post.content);
    setEditModalVisible(true);
  };

  // Save edited post
  const handleSaveEdit = async () => {
    if (!editTitle || !editContent) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    setEditLoading(true);
    try {
      const updated = await updatePosts(currentPost.id, { title: editTitle, content: editContent });
      setPosts(prev => prev.map(post => post.id === currentPost.id ? updated : post));
      setEditModalVisible(false);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setEditLoading(false);
    }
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

      {/* Edit Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Edit Post</Text>
            <TextInput
              style={styles.input}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Title"
            />
            <TextInput
              style={[styles.input, { height: 100 }]}
              value={editContent}
              onChangeText={setEditContent}
              placeholder="Content"
              multiline
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditModalVisible(false)}>
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEdit} disabled={editLoading}>
                <Text style={styles.btnText}>{editLoading ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  buttonRow: { flexDirection: 'row', marginTop: 8, left: '70%' },
  editBtn: { backgroundColor: '#4CAF50', padding: 8, borderRadius: 6, marginRight: 8 },
  deleteBtn: { backgroundColor: '#F44336', padding: 8, borderRadius: 6 },

  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { width: '90%', backgroundColor: '#fff', padding: 16, borderRadius: 8 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, marginBottom: 12 },
  saveBtn: { backgroundColor: '#4CAF50', padding: 10, borderRadius: 6, marginLeft: 8 },
  cancelBtn: { backgroundColor: '#888', padding: 10, borderRadius: 6 },
});
