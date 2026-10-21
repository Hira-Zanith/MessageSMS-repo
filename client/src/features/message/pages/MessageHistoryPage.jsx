import { useState, useEffect } from 'react';
import { messageApi } from '../../../services/messageApi';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  ArrowPathIcon,
  XCircleIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

export default function MessageHistoryPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  useEffect(() => {
    fetchMessages();
  }, [search, filter]);

    const fetchMessages = async (page = 1) => {
    try {
        setLoading(true);
        const params = {
        page,
        search,
        status: filter !== 'all' ? filter : null,
        };

        const response = await messageApi.getMessages(params);
        
        // 🔍 Debug - មើលថាទទួលបានអ្វី
        console.log('📡 Full Response:', response);
        console.log('📦 response.data:', response.data);
        console.log('📦 response.data.data:', response.data.data);
        console.log('📦 response.data.data.data:', response.data.data?.data);
        
        // ✅ កែ: Extract messages ពី Laravel Paginator
        const paginator = response.data?.data || {};
        const messagesList = paginator.data || [];
        
        console.log('✅ Messages Array:', messagesList);
        console.log('✅ Is Array?', Array.isArray(messagesList));
        console.log('✅ Count:', messagesList.length);
        
        setMessages(messagesList);
        
        setPagination({
        current_page: paginator.current_page || 1,
        last_page: paginator.last_page || 1,
        total: paginator.total || 0,
        });
    } catch (error) {
        console.error('❌ Error:', error);
        toast.error('មិនអាចទាញយក Messages បានទេ');
        setMessages([]);
    } finally {
        setLoading(false);
    }
    };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { color: 'bg-gray-100 text-gray-700', icon: ClockIcon },
      processing: { color: 'bg-yellow-100 text-yellow-700', icon: ArrowPathIcon },
      sent: { color: 'bg-green-100 text-green-700', icon: CheckCircleIcon },
      failed: { color: 'bg-red-100 text-red-700', icon: XCircleIcon },
      cancelled: { color: 'bg-gray-100 text-gray-500', icon: XCircleIcon },
    };
    return configs[status] || configs.pending;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Message History</h1>
        <p className="text-gray-500 mt-1">ប្រវត្តិ SMS ទាំងអស់</p>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ស្វែងរកតាមលេខទូរស័ព្ទ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">ទាំងអស់</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="sent">Sent</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Messages Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Message</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Campaign</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Sent At</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Failure Reason</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-500"></div>
                      <span className="text-gray-500">កំពុងផ្ទុក...</span>
                    </div>
                  </td>
                </tr>
              ) : !Array.isArray(messages) || messages.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                    មិនមាន SMS messages ទេ
                  </td>
                </tr>
              ) : (
                messages.map((msg) => {
                  const statusConfig = getStatusConfig(msg.status);
                  const StatusIcon = statusConfig.icon;
                  // ✅ Support both field names (failed_reason or error_message)
                  const failureReason = msg.failed_reason || msg.error_message;
                  const campaignName = msg.campaign?.name || msg.campaign_name || '-';
                  const phone = msg.contact?.phone || msg.phone || '-';

                  return (
                    <tr key={msg.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900 font-mono">{phone}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {msg.message}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{campaignName}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          {msg.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {msg.sent_at ? new Date(msg.sent_at).toLocaleString('km-KH') : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-red-600">
                        {failureReason || '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {msg.status === 'failed' && (
                            <button
                              onClick={() => handleRetry(msg.id)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Retry"
                            >
                              <ArrowPathIcon className="w-5 h-5" />
                            </button>
                          )}
                          {msg.status === 'pending' && (
                            <button
                              onClick={() => handleCancel(msg.id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Cancel"
                            >
                              <XCircleIcon className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.last_page > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-500">
              បង្ហាញ {messages.length} ក្នុងចំណោម {pagination.total}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => fetchMessages(pagination.current_page - 1)}
                disabled={pagination.current_page === 1}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
              >
                មុន
              </button>
              <span className="px-3 py-1 text-sm text-gray-600">
                Page {pagination.current_page} of {pagination.last_page}
              </span>
              <button
                onClick={() => fetchMessages(pagination.current_page + 1)}
                disabled={pagination.current_page === pagination.last_page}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
              >
                បន្ទាប់
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}