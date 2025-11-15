// Câu 3: Màn hình danh sách liên hệ
// Câu 4: Thêm liên hệ mới (Modal/Form)
// Câu 8: Tìm kiếm/Filter real-time

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { getDatabase } from '../db';

export default function ContactsScreen() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Câu 8: Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  
  // Câu 9: Import API state
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState(null);
  
  // Câu 4: State cho Modal thêm contact
  const [modalVisible, setModalVisible] = useState(false);
  const [editingContact, setEditingContact] = useState(null); // Câu 6: Track contact đang edit
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
  });
  const [formErrors, setFormErrors] = useState({});

  // Câu 3: Load danh sách contacts từ SQLite
  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = useCallback(async () => {
    try {
      setLoading(true);
      const db = getDatabase();
      const results = await db.getAllAsync('SELECT * FROM contacts ORDER BY name ASC');
      setContacts(results);
      console.log(`📱 Loaded ${results.length} contacts`);
    } catch (error) {
      console.error('❌ Error loading contacts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Câu 8: Filter contacts real-time với useMemo
  const filteredContacts = useMemo(() => {
    let filtered = [...contacts];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (contact) =>
          contact.name.toLowerCase().includes(query) ||
          (contact.phone && contact.phone.includes(query))
      );
    }

    // Filter by favorite
    if (showFavoritesOnly) {
      filtered = filtered.filter((contact) => contact.favorite === 1);
    }

    return filtered;
  }, [contacts, searchQuery, showFavoritesOnly]);

  // Câu 4: Validate form
  const validateForm = () => {
    const errors = {};

    // Tên không được rỗng
    if (!formData.name.trim()) {
      errors.name = 'Tên không được để trống';
    }

    // Email phải chứa @ nếu không rỗng
    if (formData.email.trim() && !formData.email.includes('@')) {
      errors.email = 'Email phải chứa ký tự @';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Câu 4 & 6: Thêm hoặc cập nhật contact
  const handleSaveContact = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const db = getDatabase();
      
      if (editingContact) {
        // Câu 6: Cập nhật contact
        await db.runAsync(
          'UPDATE contacts SET name = ?, phone = ?, email = ? WHERE id = ?',
          [formData.name.trim(), formData.phone.trim(), formData.email.trim(), editingContact.id]
        );
        console.log('✅ Contact updated successfully');
      } else {
        // Câu 4: Thêm contact mới
        await db.runAsync(
          'INSERT INTO contacts (name, phone, email) VALUES (?, ?, ?)',
          [formData.name.trim(), formData.phone.trim(), formData.email.trim()]
        );
        console.log('✅ Contact added successfully');
      }
      
      // Reset form và đóng modal
      setFormData({ name: '', phone: '', email: '' });
      setFormErrors({});
      setEditingContact(null);
      setModalVisible(false);
      
      // Refresh danh sách
      loadContacts();
    } catch (error) {
      console.error('❌ Error saving contact:', error);
      setFormErrors({ general: 'Không thể lưu liên hệ. Vui lòng thử lại.' });
    }
  };

  // Mở modal thêm contact
  const openAddModal = () => {
    setEditingContact(null);
    setFormData({ name: '', phone: '', email: '' });
    setFormErrors({});
    setModalVisible(true);
  };

  // Câu 6: Mở modal sửa contact
  const openEditModal = (contact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      phone: contact.phone || '',
      email: contact.email || '',
    });
    setFormErrors({});
    setModalVisible(true);
  };

  // Câu 5: Toggle favorite
  const toggleFavorite = async (contactId, currentFavorite) => {
    try {
      const db = getDatabase();
      const newFavorite = currentFavorite === 1 ? 0 : 1;
      
      await db.runAsync(
        'UPDATE contacts SET favorite = ? WHERE id = ?',
        [newFavorite, contactId]
      );
      
      console.log(`✅ Toggled favorite for contact ${contactId}`);
      
      // Refresh danh sách
      loadContacts();
    } catch (error) {
      console.error('❌ Error toggling favorite:', error);
    }
  };

  // Câu 7: Xóa contact với xác nhận
  const handleDeleteContact = (contact) => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc muốn xóa "${contact.name}" khỏi danh bạ?`,
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              const db = getDatabase();
              await db.runAsync('DELETE FROM contacts WHERE id = ?', [contact.id]);
              
              console.log(`✅ Deleted contact ${contact.id}`);
              
              // Refresh danh sách
              loadContacts();
            } catch (error) {
              console.error('❌ Error deleting contact:', error);
              Alert.alert('Lỗi', 'Không thể xóa liên hệ. Vui lòng thử lại.');
            }
          },
        },
      ]
    );
  };

  // Câu 9: Import contacts từ API
  const handleImportContacts = useCallback(async () => {
    try {
      setImportLoading(true);
      setImportError(null);

      // Fetch từ JSONPlaceholder API
      const response = await fetch('https://jsonplaceholder.typicode.com/users');
      
      if (!response.ok) {
        throw new Error('Không thể tải dữ liệu từ API');
      }

      const users = await response.json();
      const db = getDatabase();
      
      let importedCount = 0;
      let skippedCount = 0;

      // Map và insert từng contact
      for (const user of users) {
        const phone = user.phone.split(' ')[0]; // Lấy số đầu tiên
        
        // Kiểm tra trùng lặp theo phone
        const existing = await db.getFirstAsync(
          'SELECT id FROM contacts WHERE phone = ?',
          [phone]
        );

        if (existing) {
          skippedCount++;
          console.log(`⏭️ Skipped duplicate: ${user.name} (${phone})`);
          continue;
        }

        // Insert contact mới
        await db.runAsync(
          'INSERT INTO contacts (name, phone, email) VALUES (?, ?, ?)',
          [user.name, phone, user.email]
        );
        
        importedCount++;
      }

      console.log(`✅ Imported ${importedCount} contacts, skipped ${skippedCount} duplicates`);
      
      // Refresh danh sách
      await loadContacts();
      
      Alert.alert(
        'Import thành công',
        `Đã import ${importedCount} liên hệ mới.\n${skippedCount > 0 ? `Bỏ qua ${skippedCount} liên hệ trùng lặp.` : ''}`
      );
      
    } catch (error) {
      console.error('❌ Error importing contacts:', error);
      setImportError(error.message);
      Alert.alert('Lỗi import', error.message);
    } finally {
      setImportLoading(false);
    }
  }, [loadContacts]);

  // Xác nhận import
  const confirmImport = () => {
    Alert.alert(
      'Import danh bạ',
      'Bạn có muốn import danh sách liên hệ mẫu từ API không? (Liên hệ trùng số điện thoại sẽ bị bỏ qua)',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Import', onPress: handleImportContacts },
      ]
    );
  };

  // Render từng item trong danh sách
  const renderContactItem = ({ item }) => (
    <TouchableOpacity
      style={styles.contactItem}
      onLongPress={() => openEditModal(item)} // Câu 6: Long press để edit
      activeOpacity={0.7}
    >
      <View style={styles.contactInfo}>
        <View style={styles.contactHeader}>
          <Text style={styles.contactName}>{item.name}</Text>
          
          <View style={styles.contactActions}>
            {/* Câu 6: Nút edit */}
            <TouchableOpacity
              onPress={() => openEditModal(item)}
              style={styles.editButton}
            >
              <Text style={styles.editIcon}>✏️</Text>
            </TouchableOpacity>
            
            {/* Câu 5: Icon sao để toggle favorite */}
            <TouchableOpacity
              onPress={() => toggleFavorite(item.id, item.favorite)}
              style={styles.favoriteButton}
            >
              <Text style={styles.favoriteIcon}>
                {item.favorite === 1 ? '⭐' : '☆'}
              </Text>
            </TouchableOpacity>
            
            {/* Câu 7: Nút xóa */}
            <TouchableOpacity
              onPress={() => handleDeleteContact(item)}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteIcon}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>
        {item.phone && (
          <Text style={styles.contactPhone}>📞 {item.phone}</Text>
        )}
        {item.email && (
          <Text style={styles.contactEmail}>✉️ {item.email}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  // Câu 3: Empty state khi chưa có contact
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📇</Text>
      <Text style={styles.emptyText}>Chưa có liên hệ nào</Text>
      <Text style={styles.emptySubtext}>Nhấn nút + để thêm liên hệ mới</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Đang tải danh sách...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Danh Bạ</Text>
          <Text style={styles.headerSubtitle}>{contacts.length} liên hệ</Text>
        </View>
        
        {/* Câu 4: Nút thêm contact */}
        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Câu 8: Search & Filter */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Tìm kiếm theo tên hoặc số điện thoại..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              showFavoritesOnly && styles.filterButtonActive,
            ]}
            onPress={() => setShowFavoritesOnly(!showFavoritesOnly)}
          >
            <Text style={styles.filterIcon}>
              {showFavoritesOnly ? '⭐' : '☆'}
            </Text>
            <Text
              style={[
                styles.filterText,
                showFavoritesOnly && styles.filterTextActive,
              ]}
            >
              Yêu thích
            </Text>
          </TouchableOpacity>

          {/* Câu 9: Nút import từ API */}
          <TouchableOpacity
            style={styles.importButton}
            onPress={confirmImport}
            disabled={importLoading}
          >
            {importLoading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <Text style={styles.importIcon}>📥</Text>
                <Text style={styles.importText}>Import API</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Danh sách contacts */}
      <FlatList
        data={filteredContacts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderContactItem}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={
          filteredContacts.length === 0 ? styles.emptyListContainer : styles.listContainer
        }
      />

      {/* Câu 4: Modal thêm contact */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingContact ? 'Sửa liên hệ' : 'Thêm liên hệ mới'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Tên */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tên <Text style={styles.required}>*</Text></Text>
                <TextInput
                  style={[styles.input, formErrors.name && styles.inputError]}
                  placeholder="Nhập tên liên hệ"
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                />
                {formErrors.name && (
                  <Text style={styles.errorText}>{formErrors.name}</Text>
                )}
              </View>

              {/* Số điện thoại */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Số điện thoại</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập số điện thoại"
                  value={formData.phone}
                  onChangeText={(text) => setFormData({ ...formData, phone: text })}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={[styles.input, formErrors.email && styles.inputError]}
                  placeholder="Nhập email"
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {formErrors.email && (
                  <Text style={styles.errorText}>{formErrors.email}</Text>
                )}
              </View>

              {formErrors.general && (
                <Text style={styles.errorText}>{formErrors.general}</Text>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveContact}
              >
                <Text style={styles.saveButtonText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748b',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    fontSize: 28,
    color: '#ffffff',
    fontWeight: '300',
  },
  // Câu 8: Search & Filter styles
  searchContainer: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  searchInput: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#1e293b',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filterButtonActive: {
    backgroundColor: '#fef3c7',
    borderColor: '#fbbf24',
  },
  filterIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  filterText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  filterTextActive: {
    color: '#d97706',
  },
  importButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#10b981',
    minHeight: 48,
  },
  importIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  importText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  listContainer: {
    padding: 16,
  },
  emptyListContainer: {
    flex: 1,
  },
  contactItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  contactInfo: {
    flex: 1,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    flex: 1,
  },
  contactActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 4,
  },
  editIcon: {
    fontSize: 20,
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 24,
  },
  deleteButton: {
    padding: 4,
  },
  deleteIcon: {
    fontSize: 20,
  },
  contactPhone: {
    fontSize: 15,
    color: '#475569',
    marginBottom: 4,
  },
  contactEmail: {
    fontSize: 14,
    color: '#64748b',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
  },
  // Câu 4: Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  modalClose: {
    fontSize: 28,
    color: '#64748b',
    fontWeight: '300',
  },
  modalBody: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  required: {
    color: '#ef4444',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#1e293b',
    backgroundColor: '#f8fafc',
  },
  inputError: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 6,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  saveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
