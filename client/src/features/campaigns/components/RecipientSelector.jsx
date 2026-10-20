import { useState } from 'react';
import ImportSelector from './ImportSelector';
import ContactSelector from './ContactSelector';

export default function RecipientSelector({
  selectedImportIds,
  setSelectedImportIds,
  selectedContacts,
  setSelectedContacts,
  onImportCountChange,
}) {
  const [tab, setTab] = useState('imports');

  const tabClass = (name) =>
    `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
      tab === name
        ? 'bg-primary-500 text-white'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    }`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button type="button" onClick={() => setTab('imports')} className={tabClass('imports')}>
            Imports ({selectedImportIds.length})
          </button>
          <button type="button" onClick={() => setTab('contacts')} className={tabClass('contacts')}>
            Contacts ({selectedContacts.length})
          </button>
        </div>
      </div>

      {tab === 'imports' ? (
        <ImportSelector
          selectedImportIds={selectedImportIds}
          setSelectedImportIds={setSelectedImportIds}
          onTotalChange={onImportCountChange}
        />
      ) : (
        <ContactSelector
          selectedContacts={selectedContacts}
          setSelectedContacts={setSelectedContacts}
        />
      )}
    </div>
  );
}