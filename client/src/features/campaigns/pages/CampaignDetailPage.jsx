import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { campaignApi } from '../../../services/campaignApi';
import { messageApi } from '../../../services/messageApi';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  ChartBarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowPathIcon,
  PlayIcon,
  PaperAirplaneIcon,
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
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(true);

  useEffect(() => {
    fetchCampaign();

    if (id && id !== "new") {
      fetchCampaignReport();
      fetchCampaignMessages();
    }
  }, [id]);

  const fetchCampaignReport = async () => {
    try {
      setReportLoading(true);
  
      const response = await campaignApi.getCampaignStats(id);
  
      console.log("📊 Campaign report:", response.data);
  
      const payload = response?.data;
      setReport(payload?.data || payload);
    } catch (error) {
      console.error("❌ Error fetching campaign report:", error);
    } finally {
      setReportLoading(false);
    }
  };

  const fetchCampaignMessages = async () => {
    try {
      const response = await messageApi.getMessages({
        campaign_id: id,
      });
  
      console.log("📨 Campaign messages:", response.data);
  
      const payload = response?.data;
  
      const messageData =
        payload?.data?.data ??
        payload?.data ??
        payload ??
        [];
  
      setMessages(Array.isArray(messageData) ? messageData : []);
    } catch (error) {
      console.error("❌ Error fetching campaign messages:", error);
      setMessages([]);
    }
  };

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
      fetchCampaignReport();
      fetchCampaignMessages();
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
      <div classNa  me="flex justify-center items-center h-64">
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

  const isDelivered = (msg) => {
    if (!msg) return false;
    const status = (msg.status || '').toLowerCase();
    const deliveryStatus = (msg.delivery_status || '').toLowerCase();

    if (
      deliveryStatus === 'delivered' ||
      deliveryStatus === 'deliveried' ||
      status === 'delivered' ||
      status === 'deliveried' ||
      Boolean(msg.delivered_at)
    ) {
      return true;
    }

    const smsList = msg.sms_messages || msg.smsMessages;
    if (Array.isArray(smsList) && smsList.length > 0) {
      return smsList.some(
        (s) =>
          (s.status || '').toLowerCase() === 'delivered' ||
          (s.status || '').toLowerCase() === 'deliveried' ||
          Boolean(s.delivered_at)
      );
    }

    return false;
  };

  const getEffectiveStatus = (msg) => {
    if (!msg) return 'pending';
    if (isDelivered(msg)) {
      return 'deliveried';
    }
    const deliveryStatus = (msg.delivery_status || '').toLowerCase();
    if (deliveryStatus && deliveryStatus !== 'pending') {
      return deliveryStatus;
    }
    return (msg.status || 'pending').toLowerCase();
  };

  const getStatusConfig = (status) => {
    const configs = {
      deliveried: { color: 'bg-green-100 text-green-700', icon: CheckCircleIcon, label: 'deliveried' },
      delivered: { color: 'bg-green-100 text-green-700', icon: CheckCircleIcon, label: 'deliveried' },
      sent: { color: 'bg-blue-100 text-blue-700', icon: ArrowPathIcon, label: 'sent' },
      processing: { color: 'bg-yellow-100 text-yellow-700', icon: ArrowPathIcon, label: 'processing' },
      pending: { color: 'bg-gray-100 text-gray-700', icon: ClockIcon, label: 'pending' },
      failed: { color: 'bg-red-100 text-red-700', icon: XCircleIcon, label: 'failed' },
      cancelled: { color: 'bg-gray-100 text-gray-500', icon: XCircleIcon, label: 'cancelled' },
    };
    return configs[status] || configs.pending;
  };

  const filteredMessages = filter === 'all' 
    ? messages 
    : messages.filter((m) => {
        const eff = getEffectiveStatus(m);
        if (filter === 'deliveried' || filter === 'delivered') {
          return eff === 'deliveried';
        }
        return eff === filter || m.status === filter;
      });

    const totalRecipients =
    campaign.total_contacts ??
    campaign.total_recipients ??
    0;
  
  const sentCount =
    campaign.sent_count ??
    0;
  
  const failedCount =
    campaign.failed_count ??
    0;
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
      {/* Campaign Report */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <ChartBarIcon className="w-6 h-6 text-primary-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Campaign Report
              </h3>
              <p className="text-sm text-gray-500">
                SMS delivery statistics
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchCampaignReport}
            disabled={reportLoading}
            className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <ArrowPathIcon
              className={`w-4 h-4 ${reportLoading ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>

        {reportLoading ? (
          <div className="py-8 text-center text-gray-500">
            Loading report...
          </div>
        ) : report ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500">Total Messages</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {report.messages?.total ?? 0}
                </p>
              </div>

              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-blue-600">Sent</p>
                <p className="text-2xl font-bold text-blue-700 mt-1">
                  {report.messages?.sent ?? 0}
                </p>
              </div>

              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-sm text-green-600">Delivered</p>
                <p className="text-2xl font-bold text-green-700 mt-1">
                  {report.messages?.delivered ?? 0}
                </p>
              </div>

              <div className="bg-red-50 rounded-xl p-4">
                <p className="text-sm text-red-600">Failed</p>
                <p className="text-2xl font-bold text-red-700 mt-1">
                  {report.messages?.failed ?? 0}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div className="bg-yellow-50 rounded-xl p-4">
                <p className="text-sm text-yellow-700">Pending</p>
                <p className="text-2xl font-bold text-yellow-700 mt-1">
                  {report.messages?.pending ?? 0}
                </p>
              </div>

              <div className="bg-purple-50 rounded-xl p-4">
                <p className="text-sm text-purple-700">Delivery Failed</p>
                <p className="text-2xl font-bold text-purple-700 mt-1">
                  {report.messages?.delivery_failed ?? 0}
                </p>
              </div>

              <div className="bg-indigo-50 rounded-xl p-4">
                <p className="text-sm text-indigo-700">Delivery Rate</p>
                <p className="text-2xl font-bold text-indigo-700 mt-1">
                  {report.delivery_rate ?? 0}%
                </p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Delivery Progress</span>
                <span className="font-semibold text-gray-700">
                  {report.delivery_rate ?? 0}%
                </span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(report.delivery_rate) || 0)
                    )}%`,
                  }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="py-8 text-center text-gray-500">
            មិនមាន Campaign Report ទេ
          </div>
        )}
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
            <option value="deliveried">Deliveried</option>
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
                  const effectiveStatus = getEffectiveStatus(msg);
                  const statusConfig = getStatusConfig(effectiveStatus);
                  const StatusIcon = statusConfig.icon;
                  return (
                    <tr key={msg.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{msg.phone}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          {statusConfig.label || effectiveStatus}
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