import { useState, useEffect, useCallback } from 'react';
import { getDatabase } from '../db';

const useContacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState(null);

  // Load contacts from database
  const loadContacts = useCallback(async () => {
    try {
      const db = getDatabase();
      const result = await db.getAllAsync(
        'SELECT * FROM contacts ORDER BY favorite DESC, name ASC'
      );
      setContacts(result || []);
      setLoading(false);
    } catch (error) {
      console.error('Error loading contacts:', error);
      setLoading(false);
    }
  }, []);

  // Seed sample data on first run
  const seedSampleData = useCallback(async () => {
    try {
      const db = getDatabase();
      const result = await db.getAllAsync('SELECT COUNT(*) as count FROM contacts');
      
      if (result[0].count === 0) {
        const sampleContacts = [
          {
            name: 'Nguyễn Văn A',
            phone: '0912345678',
            email: 'nguyenvana@email.com',
            favorite: 1,
          },
          {
            name: 'Trần Thị B',
            phone: '0987654321',
            email: 'tranthib@email.com',
            favorite: 0,
          },
          {
            name: 'Lê Văn C',
            phone: '0901234567',
            email: 'levanc@email.com',
            favorite: 0,
          },
        ];

        for (const contact of sampleContacts) {
          await db.runAsync(
            'INSERT INTO contacts (name, phone, email, favorite, created_at) VALUES (?, ?, ?, ?, ?)',
            [contact.name, contact.phone, contact.email, contact.favorite, Math.floor(Date.now() / 1000)]
          );
        }
        console.log('Sample contacts seeded successfully');
      }
    } catch (error) {
      console.error('Error seeding sample data:', error);
    }
  }, []);

  // Initialize: seed data and load contacts
  useEffect(() => {
    const initialize = async () => {
      await seedSampleData();
      await loadContacts();
    };
    initialize();
  }, [seedSampleData, loadContacts]);

  // Add new contact
  const addContact = useCallback(async (contactData) => {
    try {
      const db = getDatabase();
      const result = await db.runAsync(
        'INSERT INTO contacts (name, phone, email, favorite, created_at) VALUES (?, ?, ?, 0, ?)',
        [
          contactData.name.trim(),
          contactData.phone.trim() || null,
          contactData.email.trim() || null,
          Math.floor(Date.now() / 1000),
        ]
      );
      await loadContacts();
      return result;
    } catch (error) {
      console.error('Error adding contact:', error);
      throw error;
    }
  }, [loadContacts]);

  // Update existing contact
  const updateContact = useCallback(async (id, contactData) => {
    try {
      const db = getDatabase();
      await db.runAsync(
        'UPDATE contacts SET name = ?, phone = ?, email = ? WHERE id = ?',
        [
          contactData.name.trim(),
          contactData.phone.trim() || null,
          contactData.email.trim() || null,
          id,
        ]
      );
      await loadContacts();
    } catch (error) {
      console.error('Error updating contact:', error);
      throw error;
    }
  }, [loadContacts]);

  // Delete contact
  const deleteContact = useCallback(async (id) => {
    try {
      const db = getDatabase();
      await db.runAsync('DELETE FROM contacts WHERE id = ?', [id]);
      await loadContacts();
    } catch (error) {
      console.error('Error deleting contact:', error);
      throw error;
    }
  }, [loadContacts]);

  // Toggle favorite status
  const toggleFavorite = useCallback(async (id, currentFavorite) => {
    try {
      const db = getDatabase();
      const newFavorite = currentFavorite === 1 ? 0 : 1;
      await db.runAsync(
        'UPDATE contacts SET favorite = ? WHERE id = ?',
        [newFavorite, id]
      );
      await loadContacts();
    } catch (error) {
      console.error('Error toggling favorite:', error);
      throw error;
    }
  }, [loadContacts]);

  // Import contacts from API
  const importContacts = useCallback(async () => {
    setImportLoading(true);
    setImportError(null);
    
    try {
      // Using JSONPlaceholder users API as sample
      const response = await fetch('https://jsonplaceholder.typicode.com/users');
      
      if (!response.ok) {
        throw new Error('Không thể tải dữ liệu từ API');
      }

      const users = await response.json();
      const db = getDatabase();

      // Get existing phone numbers to avoid duplicates
      const existingContacts = await db.getAllAsync('SELECT phone FROM contacts WHERE phone IS NOT NULL');
      const existingPhones = new Set(existingContacts.map(c => c.phone));

      let importedCount = 0;
      let skippedCount = 0;

      for (const user of users) {
        const phone = user.phone.split(' ')[0]; // Get first part of phone
        
        // Skip if phone already exists
        if (existingPhones.has(phone)) {
          skippedCount++;
          continue;
        }

        await db.runAsync(
          'INSERT INTO contacts (name, phone, email, favorite, created_at) VALUES (?, ?, ?, 0, ?)',
          [
            user.name,
            phone,
            user.email,
            Math.floor(Date.now() / 1000),
          ]
        );
        importedCount++;
      }

      console.log(`Imported ${importedCount} contacts, skipped ${skippedCount} duplicates`);
      await loadContacts();
      setImportLoading(false);
      return true;
    } catch (error) {
      console.error('Error importing contacts:', error);
      setImportError(error.message);
      setImportLoading(false);
      return false;
    }
  }, [loadContacts]);

  // Refresh contacts
  const refreshContacts = useCallback(async () => {
    await loadContacts();
  }, [loadContacts]);

  return {
    contacts,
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
    refreshContacts,
  };
};

export default useContacts;
