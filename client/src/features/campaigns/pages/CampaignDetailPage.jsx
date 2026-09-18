import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { campaignApi } from '../../../services/campaignApi';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowPathIcon,
  PlayIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

export default function CampaignDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchCampaign();
  }, [id]);

  const fetchCampaign = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📡 Fetching campaign ID:', id);
      const response = await campaignApi.getCampaign(id);
      
      // ✅ Extract data correctly
      const campaignData = response.data.data || response.data;
      console.log('✅ Campaign data:', campaignData);
      
      if (!campaignData || !campaignData.id) {
        setError('Campaign data is invalid');
        return;
      }
      
      setCampaign(campaignData);
      setMessages(campaignData.messages || []);
    } catch (err) {
      console.error('❌ Error fetching campaign:', err);
      setError(err.response?.data?.message || 'មិនអាចទាញយក Campaign បានទេ');
      toast.error('មិនអាចទាញយក Campaign បានទេ');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!window.confirm('ផ្ញើ Campaign ឥឡូវនេះ?')) return;
    try {
      await campaignApi.sendCampaign(id);
      toast.success('កំពុងផ្ញើ Campaign...');
      fetchCampaign();
    } catch (error) {
      toast.error(error.response?.data?.message || 'មិនអាចផ្ញើបានទេ');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('លុប Campaign នេះ?')) return;
    try {
      await campaignApi.deleteCampaign(id);
      toast.success('លុប Campaign ជោគជ័យ');
      navigate('/campaigns');
    } catch (error) {
      toast.error('មិនអាចលុបបានទេ');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        <span className="ml-3 text-gray-600">កំពុងផ្ុក...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600 font-medium mb-4">{error}</p>
        <button
          onClick={() => navigate('/campaigns')}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          ត្រឡប់ទៅ Campaigns
        </button>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">មិនមាន Campaign ទេ</p>
        <button
          onClick={() => navigate('/campaigns')}
          className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
        >
          ត្ឡប់ទៅ Campaigns
        </button>
      </div>
    );
  }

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

  const filteredMessages = filter === 'all' 
    ? messages 
    : messages.filter((m) => m.status === filter);

  const totalRecipients = campaign.total_recipients || 0;
  const sentCount = campaign.sent_count || 0;
  const failedCount = campaign.failed_count || 0;
  const successRate = totalRecipients > 0 
    ? ((sentCount / totalRecipients) * 100).toFixed(1) 
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/campaigns')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{campaign.name}</h1>
            <p className="text-gray-500 mt-1">
              Campaign #{campaign.id?.toString().padStart(4, '0') || 'N/A'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {campaign.status === 'draft' && (
            <button
              onClick={handleSend}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg inline-flex items-center gap-2"
            >
              <PlayIcon className="w-5 h-5" />
              Send Now
            </button>
          )}
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-medium rounded-lg inline-flex items-center gap-2"
          >
            <TrashIcon className="w-5 h-5" />
            Delete
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Total Recipients</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalRecipients}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Sent</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{sentCount}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Failed</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{failedCount}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Success Rate</p>
          <p className="text-2xl font-bold text-primary-500 mt-1">{successRate}%</p>
        </div>
      </div>

      {/* Message Preview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Message</h3>
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-sm text-gray-700 whitespace-pre-wrap">
            {campaign.message || 'No message available'}
          </p>
        </div>
      </div>

      {/* SMS Messages Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            SMS Messages ({messages.length})
          </h3>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="sent">Sent</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Sent At</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Failure Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredMessages.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    មិនមាន SMS messages ទេ
                  </td>
                </tr>
              ) : (
                filteredMessages.map((msg) => {
                  const statusConfig = getStatusConfig(msg.status);
                  const StatusIcon = statusConfig.icon;
                  return (
                    <tr key={msg.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{msg.phone}</td>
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
                        {msg.failed_reason || '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}