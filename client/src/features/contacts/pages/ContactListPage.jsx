import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { contactApi } from '../../../services/contactApi';
import toast from 'react-hot-toast';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  ArrowUpTrayIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { countries, toLocalFormat, detectCountryFromPhone } from '../../../../data/countries';

export default function ContactListPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, inactive
  const [selectedIds, setSelectedIds] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const headerCheckboxRef = useRef(null);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const { data } = await contactApi.getContacts();
      
      console.log('📡 Contacts response:', data);
      
      // Controller return array ធម្មតា (មិនមែន pagination)
      const contactsList = Array.isArray(data.data) ? data.data : [];
      
      setContacts(contactsList);
    } catch (error) {
      console.error('Error fetching contacts:', error);
      toast.error('មិនអាចទាញយក Contacts បានទេ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Filter contacts ក្នុង Frontend
  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      // Filter by status
      if (filter === 'active' && !contact.is_active) return false;
      if (filter === 'inactive' && contact.is_active) return false;
      
      // Filter by search
      if (search) {
        const searchLower = search.toLowerCase();
        const nameMatch = contact.name?.toLowerCase().includes(searchLower);
        const phoneMatch = contact.phone?.toLowerCase().includes(searchLower);
        if (!nameMatch && !phoneMatch) return false;
      }
      
      return true;
    });
  }, [contacts, search, filter]);

  // Sync selectedIds with available contacts
  useEffect(() => {
    setSelectedIds((prev) => prev.filter((id) => contacts.some((c) => c.id === id)));
  }, [contacts]);

  // Check selection status for filtered contacts
  const isAllFilteredSelected =
    filteredContacts.length > 0 &&
    filteredContacts.every((contact) => selectedIds.includes(contact.id));

  const isSomeFilteredSelected =
    filteredContacts.some((contact) => selectedIds.includes(contact.id)) &&
    !isAllFilteredSelected;

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = isSomeFilteredSelected;
    }
  }, [isSomeFilteredSelected]);

  // Toggle single selection
  const handleToggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle select all in current filtered view
  const handleToggleSelectAll = () => {
    if (isAllFilteredSelected) {
      const filteredIdSet = new Set(filteredContacts.map((c) => c.id));
      setSelectedIds((prev) => prev.filter((id) => !filteredIdSet.has(id)));
    } else {
      const newSelected = new Set([...selectedIds, ...filteredContacts.map((c) => c.id)]);
      setSelectedIds(Array.from(newSelected));
    }
  };

  // Select all contacts in the database/list
  const handleSelectAllContacts = () => {
    setSelectedIds(contacts.map((c) => c.id));
  };

  // Clear all selections
  const handleClearSelection = () => {
    setSelectedIds([]);
  };

  // Single delete
  const handleDelete = async (id) => {
    if (!window.confirm('តើអ្នកប្រាកដជាចង់លុប Contact នេះមែនទេ?')) {
      return;
    }
    try {
      await contactApi.deleteContact(id);
      toast.success('លុប Contact ជោគជ័យ');
      setSelectedIds((prev) => prev.filter((selectedId) => selectedId !== id));
      fetchContacts();
    } catch (error) {
      toast.error('មិនអាចលុបបានទេ');
    }
  };

  // Batch delete selected contacts
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;

    const count = selectedIds.length;
    const confirmMessage =
      count === 1
        ? 'តើអ្នកប្រាកដជាចង់លុប Contact នេះមែនទេ?'
        : `តើអ្នកប្រាកដជាចង់លុប ${count} Contacts ដែលបានជ្រើសរើសទាំងអស់មែនទេ?`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      setIsDeleting(true);
      const results = await Promise.allSettled(
        selectedIds.map((id) => contactApi.deleteContact(id))
      );

      const successful = results.filter((r) => r.status === 'fulfilled').length;
      const failed = results.filter((r) => r.status === 'rejected').length;

      if (successful > 0) {
        toast.success(`លុបបានជោគជ័យ ${successful} Contact${successful > 1 ? 's' : ''}`);
      }
      if (failed > 0) {
        toast.error(`មិនអាចលុប ${failed} Contact${failed > 1 ? 's' : ''} បានទេ`);
      }

      setSelectedIds([]);
      fetchContacts();
    } catch (error) {
      console.error('Error deleting selected contacts:', error);
      toast.error('មានបញ្ហាក្នុងការលុប Contacts');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await contactApi.updateContact(id, {
        is_active: !currentStatus,
      });
      toast.success(
        currentStatus ? 'Deactivate ជោគជ័យ' : 'Activate ជោគជ័យ'
      );
      fetchContacts();
    } catch (error) {
      toast.error('មិនអាចផ្លាស់ប្តូរស្ថានភាពបានទេ');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-khmer">Contacts</h1>
          <p className="text-gray-500 mt-1 font-khmer">គ្រប់គ្រងបញ្ជីទំនាក់ទំនង</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/contacts/import"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors font-khmer"
          >
            <ArrowUpTrayIcon className="w-5 h-5" />
            Import
          </Link>
          <Link
            to="/contacts/create"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg transition-colors font-khmer"
          >
            <PlusIcon className="w-5 h-5" />
            Add Contact
          </Link>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
          <div className="flex-1 flex gap-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                id="contact-search"
                name="search"
                type="text"
                placeholder="ស្វែងរកតាមឈ្មោះ ឬលេខទូរស័ព្ទ..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-khmer"
              />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-khmer"
            >
              <option value="all">ទាំងអស់</option>
              <option value="active">សកម្ម</option>
              <option value="inactive">មិនសកម្ម</option>
            </select>
          </div>

          {filteredContacts.length > 0 && (
            <button
              onClick={handleToggleSelectAll}
              className={`px-4 py-2 text-sm rounded-lg border font-medium font-khmer transition-colors whitespace-nowrap ${
                isAllFilteredSelected
                  ? 'bg-primary-50 border-primary-300 text-primary-700 hover:bg-primary-100'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {isAllFilteredSelected ? 'ដោះការជ្រើសរើសទាំងអស់' : 'ជ្រើសរើសទាំងអស់'}
            </button>
          )}
        </div>
      </div>

      {/* Batch Selection Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm transition-all animate-fadeIn">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center justify-center bg-primary-500 text-white font-bold text-xs rounded-full h-6 min-w-6 px-2">
              {selectedIds.length}
            </span>
            <span className="text-sm font-medium text-gray-800 font-khmer">
              បានជ្រើសរើស <strong className="text-primary-600">{selectedIds.length}</strong> {selectedIds.length > 1 ? 'contacts' : 'contact'}
            </span>
            {contacts.length > selectedIds.length && (
              <button
                onClick={handleSelectAllContacts}
                className="text-xs text-primary-600 hover:text-primary-700 underline font-medium font-khmer"
              >
                ជ្រើសរើសទាំងអស់ក្នុងបញ្ជី ({contacts.length})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClearSelection}
              disabled={isDeleting}
              className="px-3 py-1.5 text-xs text-gray-700 hover:text-gray-900 bg-white hover:bg-gray-50 rounded-lg transition-colors font-khmer border border-gray-300 disabled:opacity-50"
            >
              បោះបង់ការជ្រើសរើស
            </button>
            <button
              onClick={handleDeleteSelected}
              disabled={isDeleting}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:opacity-50 rounded-lg shadow-sm transition-colors font-khmer"
            >
              {isDeleting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>កំពុងលុប...</span>
                </>
              ) : (
                <>
                  <TrashIcon className="w-4 h-4" />
                  <span>លុបដែលបានជ្រើសរើស ({selectedIds.length})</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Contacts Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-center w-12">
                  <input
                    type="checkbox"
                    ref={headerCheckboxRef}
                    checked={isAllFilteredSelected}
                    onChange={handleToggleSelectAll}
                    disabled={loading || filteredContacts.length === 0}
                    className="w-4 h-4 text-primary-500 rounded border-gray-300 focus:ring-primary-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                    title={isAllFilteredSelected ? 'ដោះការជ្រើសរើសទាំងអស់' : 'ជ្រើសរើសទាំងអស់'}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider font-khmer">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider font-khmer">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider font-khmer">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider font-khmer">
                  Created At
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider font-khmer">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-500"></div>
                      <span className="text-gray-500 font-khmer">កំពុងផ្ទុក...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500 font-khmer">
                    {contacts.length === 0 
                      ? 'មិនមាន Contact ទេ' 
                      : 'មិនមាន Contact ដែលផ្គូផ្គងនឹងការស្វែងរក'}
                  </td>
                </tr>
              ) : (
                filteredContacts.map((contact) => {
                  const isSelected = selectedIds.includes(contact.id);
                  const country = countries.find(c => c.code === detectCountryFromPhone(contact.phone));
                  const localPhone = toLocalFormat(contact.phone);
                  
                  return (
                    <tr
                      key={contact.id}
                      onClick={(e) => {
                        if (e.target.closest('button, a, input')) return;
                        handleToggleSelectOne(contact.id);
                      }}
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-orange-50/70 hover:bg-orange-100/60'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectOne(contact.id)}
                          className="w-4 h-4 text-primary-500 rounded border-gray-300 focus:ring-primary-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900 font-khmer">
                          {contact.name}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-lg" title={country?.name || 'Unknown'}>
                            {country?.flag || ''}
                          </span>
                          <span className="text-gray-600 font-mono">
                            {localPhone}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                            contact.is_active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          } font-khmer`}
                        >
                          {contact.is_active ? (
                            <CheckCircleIcon className="w-3.5 h-3.5" />
                          ) : (
                            <XCircleIcon className="w-3.5 h-3.5" />
                          )}
                          {contact.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 font-khmer">
                        {new Date(contact.created_at).toLocaleDateString('km-KH')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() =>
                              handleToggleStatus(contact.id, contact.is_active)
                            }
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title={
                              contact.is_active ? 'Deactivate' : 'Activate'
                            }
                          >
                            {contact.is_active ? (
                              <XCircleIcon className="w-5 h-5" />
                            ) : (
                              <CheckCircleIcon className="w-5 h-5" />
                            )}
                          </button>
                          <Link
                            to={`/contacts/${contact.id}/edit`}
                            className="p-1.5 text-orange-600 hover:bg-orange-50 rounded transition-colors"
                          >
                            <PencilIcon className="w-5 h-5" />
                          </Link>
                          <button
                            onClick={() => handleDelete(contact.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="លុប"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Summary (no pagination) */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-gray-600 font-khmer">
            បង្ហាញ <strong>{filteredContacts.length}</strong> ក្នុងចំណោម{' '}
            <strong>{contacts.length}</strong> contacts
            {search && (
              <span className="ml-2 text-primary-600">
                (កំពុងស្វែងរក: "{search}")
              </span>
            )}
          </div>
          {selectedIds.length > 0 && (
            <div className="text-sm text-primary-700 font-khmer font-medium">
              បានជ្រើសរើស {selectedIds.length} ក្នុងចំណោម {contacts.length}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}