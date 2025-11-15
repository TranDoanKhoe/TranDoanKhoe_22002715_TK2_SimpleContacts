// Câu 10: Custom hook useContacts
// Đóng gói tất cả logic: load, insert, update, delete, search, import

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { getDatabase } from '../db';

export default function useContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState(null);

  // Load contacts từ SQLite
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

  // Load lần đầu
  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  // Filter contacts với useMemo
  const filteredContacts = useMemo(() => {
    let filtered = [...contacts];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (contact) =>
          contact.name.toLowerCase().includes(query) ||
          (contact.phone && contact.phone.includes(query))
      );
    }

    if (showFavoritesOnly) {
      filtered = filtered.filter((contact) => contact.favorite === 1);
    }

    return filtered;
  }, [contacts, searchQuery, showFavoritesOnly]);

  // Thêm contact mới
  const addContact = useCallback(async (contactData) => {
    try {
      const db = getDatabase();
      await db.runAsync(
        'INSERT INTO contacts (name, phone, email) VALUES (?, ?, ?)',
        [contactData.name.trim(), contactData.phone.trim(), contactData.email.trim()]
      );
      console.log('✅ Contact added successfully');
      await loadContacts();
      return true;
    } catch (error) {
      console.error('❌ Error adding contact:', error);
      throw error;
    }
  }, [loadContacts]);

  // Cập nhật contact
  const updateContact = useCallback(async (contactId, contactData) => {
    try {
      const db = getDatabase();
      await db.runAsync(
        'UPDATE contacts SET name = ?, phone = ?, email = ? WHERE id = ?',
        [contactData.name.trim(), contactData.phone.trim(), contactData.email.trim(), contactId]
      );
      console.log('✅ Contact updated successfully');
      await loadContacts();
      return true;
    } catch (error) {
      console.error('❌ Error updating contact:', error);
      throw error;
    }
  }, [loadContacts]);

  // Xóa contact
  const deleteContact = useCallback(async (contactId) => {
    try {
      const db = getDatabase();
      await db.runAsync('DELETE FROM contacts WHERE id = ?', [contactId]);
      console.log(`✅ Deleted contact ${contactId}`);
      await loadContacts();
      return true;
    } catch (error) {
      console.error('❌ Error deleting contact:', error);
      throw error;
    }
  }, [loadContacts]);

  // Toggle favorite
  const toggleFavorite = useCallback(async (contactId, currentFavorite) => {
    try {
      const db = getDatabase();
      const newFavorite = currentFavorite === 1 ? 0 : 1;
      
      await db.runAsync(
        'UPDATE contacts SET favorite = ? WHERE id = ?',
        [newFavorite, contactId]
      );
      
      console.log(`✅ Toggled favorite for contact ${contactId}`);
      await loadContacts();
      return true;
    } catch (error) {
      console.error('❌ Error toggling favorite:', error);
      throw error;
    }
  }, [loadContacts]);

  // Import từ API
  const importContacts = useCallback(async () => {
    try {
      setImportLoading(true);
      setImportError(null);

      const response = await fetch('https://jsonplaceholder.typicode.com/users');
      
      if (!response.ok) {
        throw new Error('Không thể tải dữ liệu từ API');
      }

      const users = await response.json();
      const db = getDatabase();
      
      let importedCount = 0;
      let skippedCount = 0;

      for (const user of users) {
        const phone = user.phone.split(' ')[0];
        
        const existing = await db.getFirstAsync(
          'SELECT id FROM contacts WHERE phone = ?',
          [phone]
        );

        if (existing) {
          skippedCount++;
          continue;
        }

        await db.runAsync(
          'INSERT INTO contacts (name, phone, email) VALUES (?, ?, ?)',
          [user.name, phone, user.email]
        );
        
        importedCount++;
      }

      console.log(`✅ Imported ${importedCount} contacts, skipped ${skippedCount} duplicates`);
      
      await loadContacts();
      
      Alert.alert(
        'Import thành công',
        `Đã import ${importedCount} liên hệ mới.\n${skippedCount > 0 ? `Bỏ qua ${skippedCount} liên hệ trùng lặp.` : ''}`
      );
      
      return true;
    } catch (error) {
      console.error('❌ Error importing contacts:', error);
      setImportError(error.message);
      Alert.alert('Lỗi import', error.message);
      return false;
    } finally {
      setImportLoading(false);
    }
  }, [loadContacts]);

  return {
    contacts: filteredContacts,
    allContacts: contacts,
    loading,
    searchQuery,
    showFavoritesOnly,
    importLoading,
    importError,
    setSearchQuery,
    setShowFavoritesOnly,
    addContact,
    updateContact,
    deleteContact,
    toggleFavorite,
    importContacts,
    refreshContacts: loadContacts,
  };
}
