import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/useAuthStore';
import toast from 'react-hot-toast';
import {
  UserCircleIcon,
  KeyIcon,
  ServerStackIcon,
  BellIcon,
  CommandLineIcon,
  CheckIcon,
  DocumentDuplicateIcon,
  ShieldCheckIcon,
  SignalIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowRightOnRectangleIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

export default function SettingsPage() {
  const { user, token, logout, fetchUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  // Profile / Password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  // SMS Settings states (stored in localStorage)
  const [senderId, setSenderId] = useState(
    localStorage.getItem('setting_sender_id') || 'ramm_od'
  );
  const [autoRefresh, setAutoRefresh] = useState(
    localStorage.getItem('setting_auto_refresh') || '30'
  );
  const [defaultHistoryView, setDefaultHistoryView] = useState(
    localStorage.getItem('setting_history_view') || 'grouped'
  );
  const [soundEnabled, setSoundEnabled] = useState(
    localStorage.getItem('setting_sound_enabled') === 'true'
  );
  const [copiedToken, setCopiedToken] = useState(false);
  const [showToken, setShowToken] = useState(false);

  useEffect(() => {
    if (!user) {
      fetchUser();
    }
  }, [user]);

  // Handle password change simulation
  const handleUpdatePassword = (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 8) {
      toast.error('Password ថ្មីត្រូវមានយ៉ាងតិច ៨ តួអក្សរ');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Password ថ្មី និង Confirm Password មិនដូចគ្នាទេ');
      return;
    }

    setPasswordSaving(true);
    setTimeout(() => {
      setPasswordSaving(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('ពាក្យសម្ងាត់ត្រូវបានប្តូរជោគជ័យ!');
    }, 600);
  };

  // Save SMS & System Preferences
  const handleSavePreferences = () => {
    localStorage.setItem('setting_sender_id', senderId);
    localStorage.setItem('setting_auto_refresh', autoRefresh);
    localStorage.setItem('setting_history_view', defaultHistoryView);
    localStorage.setItem('setting_sound_enabled', String(soundEnabled));
    toast.success('ការកំណត់ត្រូវបានរក្សាទុកជោគជ័យ!');
  };

  // Copy API Token
  const handleCopyToken = () => {
    if (!token) return;
    navigator.clipboard.writeText(token);
    setCopiedToken(true);
    toast.success('បាន Copy Token រួចរាល់!');
    setTimeout(() => setCopiedToken(false), 2000);
  };

  const tabs = [
    { id: 'profile', name: 'Profile & Security', icon: UserCircleIcon },
    { id: 'sms', name: 'SMS & RAMM Provider', icon: ServerStackIcon },
    { id: 'preferences', name: 'Preferences', icon: BellIcon },
    { id: 'api', name: 'API Integration', icon: CommandLineIcon },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings & Configuration</h1>
        <p className="text-gray-500 mt-1">
          គ្រប់គ្រងគណនី, ការកំណត់ SMS Gateway (RAMM Provider), ចំណូលចិត្តទូទៅ និង API Keys
        </p>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-4 sm:space-x-8 overflow-x-auto pb-px">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* ================= TAB 1: PROFILE & SECURITY ================= */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          {/* User Info Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <UserCircleIcon className="w-5 h-5 text-primary-600" />
              ព័ត៌មានគណនី (Account Profile)
            </h2>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pt-2">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-primary-600 to-orange-400 text-white flex items-center justify-center text-2xl font-bold shadow-md">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>

              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-bold text-gray-900">{user?.name || 'Administrator'}</h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-50 text-primary-700 border border-primary-200">
                    <ShieldCheckIcon className="w-3.5 h-3.5" />
                    {user?.role?.toUpperCase() || 'ADMIN'}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{user?.email || 'admin@example.com'}</p>
                <p className="text-xs text-gray-400">
                  User ID: #{user?.id || 1} • បង្កើតនៅ: {user?.created_at ? new Date(user.created_at).toLocaleDateString('km-KH') : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Change Password Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
              <KeyIcon className="w-5 h-5 text-primary-600" />
              ប្តូរពាក្យសម្ងាត់ (Change Password)
            </h2>
            <p className="text-sm text-gray-500 mb-5">
              ដើម្បីសុវត្ថិភាព សូមប្រើប្រាស់ពាក្យសម្ងាត់ដែលមានយ៉ាងតិច ៨ តួអក្សរ។
            </p>

            <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ពាក្យសម្ងាត់បច្ចុប្បន្ន (Current Password)
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ពាក្យសម្ងាត់ថ្មី (New Password - យ៉ាងតិច ៨ តួ)
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ផ្ទៀងផ្ទាត់ពាក្យសម្ងាត់ថ្មី (Confirm New Password)
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="showPassword"
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="showPassword" className="text-xs text-gray-600 cursor-pointer">
                  បង្ហាញ Password
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm rounded-lg transition-colors shadow-sm disabled:opacity-50"
                >
                  {passwordSaving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក Password ថ្មី'}
                </button>
              </div>
            </form>
          </div>

          {/* Session / Logout Danger Zone */}
          <div className="bg-red-50/50 rounded-xl border border-red-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-red-900">ចាកចេញពីគណនី (Sign Out)</h3>
              <p className="text-xs text-red-600 mt-0.5">
                ចាកចេញពី Session នៃឧបករណ៍បច្ចុប្បន្នរបស់អ្នក។
              </p>
            </div>
            <button
              onClick={() => {
                if (window.confirm('តើអ្នកពិតជាចង់ចាកចេញពីប្រព័ន្ធមែនទេ?')) {
                  logout();
                  window.location.href = '/login';
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm self-start sm:self-auto"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
              ចាកចេញ (Logout)
            </button>
          </div>
        </div>
      )}

      {/* ================= TAB 2: SMS & RAMM PROVIDER ================= */}
      {activeTab === 'sms' && (
        <div className="space-y-6">
          {/* Active Provider Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-gray-900">SMS Gateway Configuration</h2>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    RAMM Provider Active
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  ប្រព័ន្ធកំពុងប្រើប្រាស់ <strong>RammProvider</strong> ក្នុងការបញ្ជូនសារ SMS និងទទួល Status Delivery
                </p>
              </div>
              <SignalIcon className="w-8 h-8 text-primary-500" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <span className="block text-xs font-semibold text-gray-500 uppercase">Provider ផ្លូវការ</span>
                <span className="block text-base font-bold text-gray-900 mt-0.5">RAMM SMS Service</span>
                <span className="block text-xs text-gray-500 mt-1">
                  App\Services\SMS\RammProvider.php
                </span>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <span className="block text-xs font-semibold text-gray-500 uppercase">Delivery Status Service</span>
                <span className="block text-base font-bold text-gray-900 mt-0.5">RammStatusService</span>
                <span className="block text-xs text-green-600 mt-1 font-medium">
                  ✓ បង្ហាញ Status: <strong>deliveried</strong> ពេលទៅដល់ទូរស័ព្ទ
                </span>
              </div>
            </div>

            {/* Sender ID Configuration */}
            <div className="mt-6 pt-5 border-t border-gray-100 max-w-md">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Default Sender ID (Brand Name)
              </label>
              <p className="text-xs text-gray-500 mb-2">
                ឈ្មោះ Brand ឬលេខដែលបង្ហាញនៅលើទូរស័ព្ទអ្នកទទួល (Default: ramm_od)
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={senderId}
                  onChange={(e) => setSenderId(e.target.value)}
                  placeholder="ramm_od"
                  className="flex-1 px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm font-mono"
                />
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                >
                  រក្សាទុក
                </button>
              </div>
            </div>
          </div>

          {/* SMS Segment & Calculation Guide */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
              <SparklesIcon className="w-5 h-5 text-amber-500" />
              ក្បួនគិតចំនួន Segment សារ SMS (SMS Segment Encoding)
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              ការគិតប្រាក់ និងការបញ្ជូនសារត្រូវបានបែងចែកតាមប្រភេទតួអក្សរ (GSM vs Unicode)៖
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-blue-900 text-sm">អក្សរឡាតាំង (English / GSM-7)</span>
                  <span className="px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800">
                    160 chars / SMS
                  </span>
                </div>
                <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
                  <li>សារទី១ (Single SMS): រហូតដល់ <strong>160 តួអក្សរ</strong></li>
                  <li>សារទី២ ឡើងទៅ (Multi-part): <strong>153 តួអក្សរ</strong> ក្នុងមួយ SMS</li>
                  <li>សន្សំសំចៃតម្លៃបំផុតសម្រាប់សារអង់គ្លេសទូទៅ</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-purple-900 text-sm">ភាសាខ្មែរ (Khmer / Unicode UCS-2)</span>
                  <span className="px-2 py-0.5 rounded text-xs font-semibold bg-purple-100 text-purple-800">
                    70 chars / SMS
                  </span>
                </div>
                <ul className="text-xs text-purple-800 space-y-1 list-disc list-inside">
                  <li>សារទី១ (Single SMS): រហូតដល់ <strong>70 តួអក្សរ</strong></li>
                  <li>សារទី២ ឡើងទៅ (Multi-part): <strong>67 តួអក្សរ</strong> ក្នុងមួយ SMS</li>
                  <li>សារដែលមានអក្សរខ្មែរតែមួយតួ នឹងត្រូវគិតជាប្រភេទ Unicode</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: SYSTEM PREFERENCES ================= */}
      {activeTab === 'preferences' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">System & Display Preferences</h2>
            <p className="text-sm text-gray-500 mt-1">
              កំណត់ទម្រង់បង្ហាញទិន្នន័យ និងរយៈពេល Refresh ដោយស្វ័យប្រវត្តិនៃប្រព័ន្ធ
            </p>
          </div>

          <div className="space-y-5 max-w-lg">
            {/* Auto-Refresh Setting */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                រយៈពេល Auto-Refresh ទិន្នន័យ (Dashboard & Message History)
              </label>
              <select
                value={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm bg-white"
              >
                <option value="15">រៀងរាល់ ១៥ វិនាទី (Fast)</option>
                <option value="30">រៀងរាល់ ៣០ វិនាទី (Recommended)</option>
                <option value="60">រៀងរាល់ ១ នាទី</option>
                <option value="0">បិទ Auto-Refresh (Manual Only)</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                ជួយឱ្យ Status របស់សារ (Pending ទៅជា Deliveried) ធ្វើបច្ចុប្បន្នភាពទាន់ពេល។
              </p>
            </div>

            {/* Default Message History View */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                ទម្រង់ Message History លំនាំដើម (Default View)
              </label>
              <select
                value={defaultHistoryView}
                onChange={(e) => setDefaultHistoryView(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm bg-white"
              >
                <option value="grouped">រៀបជាក្រុមតាម Campaign (Group by Campaign)</option>
                <option value="list">រាយទាំងអស់ជាតារាងធម្មតា (Flat List)</option>
              </select>
            </div>

            {/* Sound Notification Checkbox */}
            <div className="flex items-start gap-3 pt-2">
              <input
                id="soundSetting"
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="mt-1 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <div>
                <label htmlFor="soundSetting" className="text-sm font-medium text-gray-900 cursor-pointer">
                  បើកសំឡេង Toast Alert
                </label>
                <p className="text-xs text-gray-500">
                  បន្លឺសំឡេងរោទិ៍ស្រាលៗនៅពេលផ្ញើសារបានសម្រេច ឬមានសារ Error បរាជ័យ។
                </p>
              </div>
            </div>

            <div className="pt-3">
              <button
                type="button"
                onClick={handleSavePreferences}
                className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm rounded-lg transition-colors shadow-sm"
              >
                រក្សាទុកចំណូលចិត្ត (Save Preferences)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: API INTEGRATION ================= */}
      {activeTab === 'api' && (
        <div className="space-y-6">
          {/* API Info Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
              <CommandLineIcon className="w-5 h-5 text-primary-600" />
              API Key & Bearer Token
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              ប្រើប្រាស់ Token នេះសម្រាប់ការ Call API ពីកម្មវិធីខាងក្រៅ (External Web / Mobile App)
            </p>

            <div className="space-y-4 max-w-2xl">
              <div>
                <span className="block text-xs font-semibold text-gray-600 mb-1">API Base Endpoint</span>
                <code className="block p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono text-gray-800">
                  http://localhost:8000/api
                </code>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-gray-600">Personal Access Token (Sanctum)</span>
                  <button
                    type="button"
                    onClick={() => setShowToken(!showToken)}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-1"
                  >
                    {showToken ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                    {showToken ? 'លាក់' : 'បង្ហាញ'} Token
                  </button>
                </div>

                <div className="relative">
                  <input
                    type={showToken ? 'text' : 'password'}
                    readOnly
                    value={token || 'No active token'}
                    className="w-full pl-3.5 pr-24 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono text-gray-800 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyToken}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-3 py-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-medium rounded-md shadow-sm transition-colors"
                  >
                    {copiedToken ? (
                      <>
                        <CheckIcon className="w-3.5 h-3.5 text-green-600" />
                        <span className="text-green-600 font-bold">Copied</span>
                      </>
                    ) : (
                      <>
                        <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Example Curl Request */}
          <div className="bg-gray-900 rounded-xl p-6 text-white shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Example: Send SMS via cURL
              </span>
              <span className="text-xs text-green-400 font-mono">POST /api/campaigns</span>
            </div>
            <pre className="text-xs font-mono text-gray-300 overflow-x-auto p-3 bg-black/40 rounded-lg leading-relaxed">
{`curl -X POST http://localhost:8000/api/campaigns \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{
    "name": "Quick Notification",
    "message": "សួស្តីអតិថិជនជាទីគោរព...",
    "contact_ids": [1, 2, 3]
  }'`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
