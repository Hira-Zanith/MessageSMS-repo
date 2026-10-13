import { useState, useEffect } from 'react';
import { contactApi } from '../../../services/contactApi';
import {
  MagnifyingGlassIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';

export default function ContactSelector({
  selectedContacts,
  setSelectedContacts,
}) {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadContacts();
  }, [search]);

  const loadContacts = async () => {
    try {
      setLoading(true);

      const { data } = await contactApi.getContacts({
        search,
        per_page: 100,
      });

      setContacts(data.data || data);
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  // Select / Deselect by Contact ID
  const toggleContact = (contact) => {
    setSelectedContacts((prev) => {
      if (prev.includes(contact.id)) {
        return prev.filter((id) => id !== contact.id);
      }

      return [...prev, contact.id];
    });
  };

  // Select all visible contacts
  const selectAll = () => {
    const visibleIds = contacts.map((contact) => contact.id);

    const allSelected = visibleIds.every((id) =>
      selectedContacts.includes(id)
    );

    if (allSelected) {
      setSelectedContacts((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
    } else {
      setSelectedContacts((prev) => [
        ...new Set([...prev, ...visibleIds]),
      ]);
    }
  };

  const isSelected = (contact) =>
    selectedContacts.includes(contact.id);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-1">
          Select Recipients
        </h2>

        <p className="text-sm text-gray-500">
          ជ្រើសរើស Contacts ដែលអ្នកចង់ផ្ញើ SMS
        </p>
      </div>

      {/* Search & Select All */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

          <input
            type="text"
            placeholder="ស្វែងរក contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <button
          type="button"
          onClick={selectAll}
          className="px-4 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg border border-primary-200 font-medium whitespace-nowrap"
        >
          Select All
        </button>
      </div>

      {/* Contact List */}
      <div className="border border-gray-200 rounded-lg max-h-96 overflow-y-auto">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500 mx-auto" />

            <p className="text-gray-500 mt-2">
              កំពុងផ្ទុក...
            </p>
          </div>
        ) : contacts.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            មិនមាន Contact ទេ
          </div>
        ) : (
          contacts.map((contact) => (
            <label
              key={contact.id}
              className={`flex items-center gap-3 p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                isSelected(contact) ? 'bg-primary-50' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected(contact)}
                onChange={() => toggleContact(contact)}
                className="w-4 h-4 text-primary-500 rounded border-gray-300 focus:ring-primary-500"
              />

              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">
                  {contact.name}
                </p>

                <p className="text-sm text-gray-500">
                  {contact.phone}
                </p>
              </div>

              {contact.is_active && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                  Active
                </span>
              )}

              {isSelected(contact) && (
                <CheckIcon className="w-5 h-5 text-primary-500" />
              )}
            </label>
          ))
        )}
      </div>

      {/* Selection Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckIcon className="w-5 h-5 text-blue-600" />

          <span className="text-sm text-blue-800">
            បានជ្រើសរើស{' '}
            <strong>{selectedContacts.length}</strong>{' '}
            contacts
          </span>
        </div>

        {selectedContacts.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedContacts([])}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Clear all
          </button>
        )}

        
      </div>
    </div>
  );
}