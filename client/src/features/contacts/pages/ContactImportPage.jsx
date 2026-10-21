import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { contactApi } from '../../../services/contactApi';
import toast from 'react-hot-toast';
import { ArrowUpTrayIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { countries } from '../../../../data/countries';

const ALLOWED_EXTENSIONS = ['csv', 'xlsx', 'xls'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB (ត្រូវនឹង max:10240 ក្នុង ImportContactRequest)

export default function ContactImportPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [countryCode, setCountryCode] = useState('KH');
  const [dragging, setDragging] = useState(false);

  const processFile = (selectedFile) => {
    if (!selectedFile) return;

    const ext = selectedFile.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      toast.error('សូមជ្រើសរើស file CSV ឬ Excel');
      return;
    }

    if (selectedFile.size > MAX_SIZE) {
      toast.error('ទំហំឯកសារមិនត្រូវលើស 10MB');
      return;
    }

    setFile(selectedFile);
    setPreview({
      name: selectedFile.name,
      size: (selectedFile.size / 1024).toFixed(2) + ' KB',
    });
  };

  const handleFileChange = (e) => {
    processFile(e.target.files[0]);
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    processFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('សូមជ្រើសរើស file');
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('country_code', countryCode);

      const response = await contactApi.importContacts(formData);
      
      const importData = response.data.data || {};
      
      toast.success(
        `Import ជោគជ័យ! សរុប ${importData.total_rows || 0}, ជោគជ័យ ${importData.success_rows || 0}, បរាជ័យ ${importData.failed_rows || 0}`
      );
      
      navigate('/contacts');
    } catch (error) {
      const message = error.response?.data?.message || 'មិនអាច Import បានទេ';
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 font-khmer">Import Contacts</h1>
        <p className="text-gray-500 mt-1 font-khmer">
          បង្ហោះកសារ CSV ឬ Excel ដើម្បីបន្ថែម contacts ជាច្រើន
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
        {/* Country Code Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 font-khmer">
            ប្ទេសសម្រាប់លេខទូរស័ព្ <span className="text-red-500">*</span>
          </label>
          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-khmer"
          >
            {countries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.flag} {country.name} ({country.dialCode})
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1 font-khmer">
             លេខទូរស័ព្ទក្នុង file នឹងត្រូវបំប្ែងទៅជា international format ដោយស្វ័យបរវត្តិ
          </p>
        </div>

        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 font-khmer">
            Select File (CSV/Excel)
          </label>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors ${
              dragging
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-300 hover:border-primary-500'
            }`}
          >
            <div className="space-y-1 text-center">
              <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />

              <div className="flex text-sm text-gray-600 justify-center">
                <label className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none font-khmer">
                  <span>Upload a file</span>

                  <input
                    id="contact-file"
                    name="file"
                    type="file"
                    className="sr-only"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileChange}
                  />
                </label>
                <p className="pl-1 font-khmer">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500 font-khmer">CSV, Excel up to 10MB</p>
            </div>
          </div>
        </div>

        {/* File Preview */}
        {preview && (
          <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <DocumentTextIcon className="w-8 h-8 text-primary-500" />
              <div>
                <p className="font-medium text-gray-900 font-khmer">{preview.name}</p>
                <p className="text-sm text-gray-500">{preview.size}</p>
              </div>
            </div>

            <button
              onClick={() => {
                setFile(null);
                setPreview(null);
              }}
              className="text-red-600 hover:text-red-700 font-khmer"
            >
              Remove
            </button>
          </div>
        )}

        {/* Format Guide */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-2 font-khmer">
            ទម្រង់ឯកសារត្រឹមត្រូវ
          </h3>

          <table className="text-sm text-blue-800">
            <thead>
              <tr className="border-b border-blue-200">
                <th className="text-left py-1 font-khmer">Name</th>
                <th className="text-left py-1 font-khmer">Phone</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-1 font-khmer">Sokha</td>
                <td className="py-1 font-mono">012345678</td>
              </tr>
              <tr>
                <td className="py-1 font-khmer">Dara</td>
                <td className="py-1 font-mono">098765432</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs text-blue-700 mt-2 font-khmer">
            ️ លេខទូរស័ព្ទត្រូវចាប់ផ្តើមដោយលេខ 0 និងមាន 9-10 ខ្ទង់
          </p>
          <p className="text-xs text-blue-700 mt-1 font-khmer">
            📱 លេខនឹងត្រូវបំបលែងទៅជា: {countryCode === 'KH' ? '855' : countries.find(c => c.code === countryCode)?.dialCode.replace('+', '')}xxxxxxxxx
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate('/contacts')}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-khmer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleUpload}
            disabled={!file || uploading}
            className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-khmer"
          >
            <ArrowUpTrayIcon className="w-5 h-5" />
            {uploading ? 'កំពុងបង្ហោះ...' : 'Import Contacts'}
          </button>
        </div>
      </div>
    </div>
  );
}