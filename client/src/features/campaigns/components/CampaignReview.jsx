import { useState, useEffect } from 'react';
import {
  UserGroupIcon,
  ChatBubbleLeftIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { contactApi } from '../../../services/contactApi';

export default function CampaignReview({
  formData,
  selectedContacts = [],
  selectedImportIds = [],
}) {
  const [imports, setImports] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const [importsRes, contactsRes] = await Promise.all([
          contactApi.getImports(),
          contactApi.getContacts({ per_page: 1000 }),
        ]);

        const importsBody = importsRes.data;
        const importsList =
          importsBody?.data?.data ?? importsBody?.data ?? importsBody;
        setImports(Array.isArray(importsList) ? importsList : []);

        const contactsBody = contactsRes.data;
        const contactsList =
          contactsBody?.data?.data ?? contactsBody?.data ?? contactsBody;
        setContacts(Array.isArray(contactsList) ? contactsList : []);
      } catch (error) {
        console.error('Error loading review data:', error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const selectedImports = imports.filter((i) =>
    selectedImportIds.includes(i.id)
  );

  // contacts ជ្រើសដោយដៃ
  const manualContacts = contacts.filter((c) =>
    selectedContacts.includes(c.id)
  );

  // contacts មកពី imports (active តែប៉ុណ្ណោះ ដូច backend)
  const importContacts = contacts.filter(
    (c) => selectedImportIds.includes(c.contact_import_id) && c.is_active
  );

  // បូកបញ្ចូល + ដកស្ទួនតាម id
  const merged = new Map();
  [...manualContacts, ...importContacts].forEach((c) =>
    merged.set(c.id, c)
  );
  const recipients = [...merged.values()];

 
  const recipientCount = loading ? 0 : recipients.length;

  const smsCount = Math.max(1, Math.ceil((formData.message?.length || 0) / 160));
  const estimatedCost = recipientCount * smsCount;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-1">
          Review Campaign
        </h2>
        <p className="text-sm text-gray-500">ពិនិត្យមើលព័ត៌មានមុនពេលផ្ញើ</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <UserGroupIcon className="w-5 h-5 text-blue-600" />
            <p className="text-xs text-blue-600 font-medium uppercase">
              Recipients
            </p>
          </div>
          <p className="text-2xl font-bold text-blue-900">
            {loading ? '...' : recipientCount}
          </p>
          <p className="text-xs text-blue-700 mt-1">
            {selectedImportIds.length} imports · {selectedContacts.length} contacts
          </p>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <ChatBubbleLeftIcon className="w-5 h-5 text-green-600" />
            <p className="text-xs text-green-600 font-medium uppercase">
              SMS Count
            </p>
          </div>
          <p className="text-2xl font-bold text-green-900">{smsCount} SMS</p>
          <p className="text-xs text-green-700 mt-1">per recipient</p>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircleIcon className="w-5 h-5 text-orange-600" />
            <p className="text-xs text-orange-600 font-medium uppercase">
              Total SMS
            </p>
          </div>
          <p className="text-2xl font-bold text-orange-900">
            {loading ? '...' : estimatedCost}
          </p>
          <p className="text-xs text-orange-700 mt-1">messages to send</p>
        </div>
      </div>

      {/* Campaign Info */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-3">
        <div>
          <p className="text-xs text-gray-500 uppercase font-medium mb-1">
            Campaign Name
          </p>
          <p className="font-semibold text-gray-900">{formData.name}</p>
        </div>

        <div>
          <p className="text-xs text-gray-500 uppercase font-medium mb-1">
            Message
          </p>
          <div className="bg-white rounded p-3 border border-gray-200">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {formData.message}
            </p>
          </div>
        </div>
      </div>

      {/* Selected Imports */}
      {selectedImportIds.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-xs text-gray-500 uppercase font-medium mb-2">
            Selected Imports ({selectedImportIds.length})
          </p>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {selectedImports.map((i) => (
              <div
                key={i.id}
                className="flex items-center justify-between text-sm bg-white px-3 py-1.5 rounded border border-gray-100"
              >
                <span className="flex items-center gap-2 text-gray-700 font-medium truncate">
                  <DocumentTextIcon className="w-4 h-4 text-gray-400 shrink-0" />
                  {i.file_name}
                </span>
                <span className="text-gray-500">
                  {i.contacts_count ?? 0} contacts
                </span>
              </div>
            ))}
          </div>
          {!loading && recipients.length === 0 && (
            <p className="text-xs text-red-600 mt-2">
              មិនមាន contacts សកម្មក្នុង Import ដែលបានជ្រើសទេ។
            </p>
          )}
        </div>
      )}

      {/* Selected Contacts Preview */}
      {selectedContacts.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-xs text-gray-500 uppercase font-medium mb-2">
            Selected Contacts ({selectedContacts.length})
          </p>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {manualContacts.slice(0, 10).map((c) => (
              <div
                key={c.id}
                className="flex justify-between text-sm bg-white px-3 py-1.5 rounded border border-gray-100"
              >
                <span className="text-gray-700 font-medium">{c.name}</span>
                <span className="text-gray-500 font-mono">{c.phone}</span>
              </div>
            ))}
            {selectedContacts.length > 10 && (
              <p className="text-xs text-gray-500 text-center pt-2">
                ... និង {selectedContacts.length - 10} contacts ទៀត
              </p>
            )}
          </div>
        </div>
      )}

      {/* Warning */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
        <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-yellow-800">សូមប្រុងប្រយ័ត្ន!</p>
          <p className="text-sm text-yellow-700 mt-1">
            បន្ទាប់ពីចុច "Send Campaign" អ្នកមិនអាចកែសម្រួលសារបានទេ។ SMS
            នឹងត្រូវផ្ញើតាមរយៈ Queue System ដោយស្វ័យប្រវត្តិ។
          </p>
        </div>
      </div>
    </div>
  );
}