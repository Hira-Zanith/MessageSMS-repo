import { useState, useEffect } from 'react';
import { contactApi } from '../../../services/contactApi';
import { CheckIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

export default function ImportSelector({
  selectedImportIds,
  setSelectedImportIds,
  onTotalChange,
}) {
  const [imports, setImports] = useState([]);
  const [loading, setLoading] = useState(false);

  
  useEffect(() => {
    const loadImports = async () => {
      try {
        setLoading(true);

        const res = await contactApi.getImports();

        console.log('Full API response:', res);
        console.log('Response data:', res.data);

        const body = res.data;
        const list = body?.data?.data ?? body?.data ?? body;

        console.log('Parsed import list:', list);
        console.log('Is array:', Array.isArray(list));
        console.log('Import count:', Array.isArray(list) ? list.length : 0);
        console.log('First import:', Array.isArray(list) ? list[0] : null);

        setImports(Array.isArray(list) ? list : []);
      } catch (error) {
        console.error(
          'Error loading imports:',
          error.response?.status,
          error.response?.data || error
        );
      } finally {
        setLoading(false);
      }
    };

    loadImports();
  }, []);


  const toggleImport = (id) => {
    setSelectedImportIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    const allIds = imports.map((i) => i.id);
    const allSelected = allIds.every((id) => selectedImportIds.includes(id));
    setSelectedImportIds(allSelected ? [] : allIds);
  };

  const totalContacts = imports
    .filter((i) => selectedImportIds.includes(i.id))
    .reduce((sum, i) => sum + (i.contacts_count ?? i.success_rows ?? 0), 0);

  useEffect(() => {
    onTotalChange?.(totalContacts);
  }, [totalContacts, onTotalChange]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-1">
          Select Recipients
        </h2>
        <p className="text-sm text-gray-500">
          ជ្រើសរើសបញ្ជី Import ដែលអ្នកចង់ផ្ញើ SMS
        </p>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={selectAll}
          disabled={imports.length === 0}
          className="px-4 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg border border-primary-200 font-medium disabled:opacity-50"
        >
          Select All
        </button>
      </div>

      <div className="border border-gray-200 rounded-lg max-h-96 overflow-y-auto">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500 mx-auto" />
            <p className="text-gray-500 mt-2">កំពុងផ្ទុក...</p>
          </div>
        ) : imports.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            មិនទាន់មាន Import ទេ សូម Import contacts ជាមុនសិន
          </div>
        ) : (
          imports.map((item) => {
            const selected = selectedImportIds.includes(item.id);

            return (
              <label
                key={item.id}
                className={`flex items-center gap-3 p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                  selected ? 'bg-primary-50' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleImport(item.id)}
                  className="w-4 h-4 text-primary-500 rounded border-gray-300 focus:ring-primary-500"
                />

                <DocumentTextIcon className="w-6 h-6 text-gray-400 shrink-0" />

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {item.file_name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {item.contacts_count ?? item.success_rows ?? 0} contacts ·{' '}
                    {new Date(item.created_at).toLocaleDateString()}
                  </p>
                </div>

                {selected && <CheckIcon className="w-5 h-5 text-primary-500" />}
              </label>
            );
          })
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between">
        <span className="text-sm text-blue-800">
          បានជ្រើសរើស <strong>{selectedImportIds.length}</strong> imports
          (ប្រហែល <strong>{totalContacts}</strong> contacts)
        </span>

        {selectedImportIds.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedImportIds([])}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Clear all
          </button>
        )}
      </div>
    </div>
  );
  
}