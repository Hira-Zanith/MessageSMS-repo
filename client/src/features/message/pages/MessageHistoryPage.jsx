import { useState, useEffect, useMemo } from 'react';
import { messageApi } from '../../../services/messageApi';
import { campaignApi } from '../../../services/campaignApi';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  ArrowPathIcon,
  XCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  TrashIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  FolderIcon,
  Squares2X2Icon,
  ListBulletIcon,
} from '@heroicons/react/24/outline';

export default function MessageHistoryPage() {
  const [messages, setMessages] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grouped'); // 'grouped' | 'list'
  const [expandedCampaigns, setExpandedCampaigns] = useState({});
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  useEffect(() => {
    fetchCampaignsList();
  }, []);

  const fetchCampaignsList = async () => {
    try {
      const res = await campaignApi.getCampaigns();
      const raw = res.data?.data || res.data || [];
      const list = Array.isArray(raw) ? raw : (raw.data || []);
      setCampaigns(list);
    } catch (err) {
      console.log('Error fetching campaigns list:', err);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [search, filter, campaignFilter]);

  const fetchMessages = async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
      };

      if (search && search.trim()) {
        params.search = search.trim();
      }

      if (filter === 'deliveried' || filter === 'delivered') {
        params.delivery_status = 'delivered';
      } else if (filter !== 'all') {
        params.status = filter;
      }

      if (campaignFilter !== 'all') {
        params.campaign_id = campaignFilter;
      }

      const response = await messageApi.getMessages(params);
      const paginator = response.data?.data || {};
      const messagesList = paginator.data || [];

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

  // ✅ Retry a single failed message
  const handleRetry = async (id) => {
    try {
      await messageApi.retryMessage(id);
      toast.success('សារត្រូវបាន Retry ជោគជ័យ');
      fetchMessages(pagination.current_page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'មិនអាច retry បានទេ');
    }
  };

  // ✅ Cancel / Delete single message (ម្តង១)
  const handleCancel = async (id) => {
    if (!window.confirm('តើអ្នកពិតជាចង់ Cancel/លុប សារនេះមែនទេ?')) return;
    try {
      await messageApi.cancelMessage(id);
      toast.success('សារត្រូវបានបោះបង់ជោគជ័យ');
      fetchMessages(pagination.current_page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'មិនអាច cancel បានទេ');
    }
  };

  // ✅ Cancel / Delete entire campaign (១ Campaign)
  const handleDeleteCampaign = async (campaignId, campaignName, campaignMessages) => {
    const count = campaignMessages.length;
    if (
      !window.confirm(
        `តើអ្នកពិតជាចង់លុប/បោះបង់ Campaign "${campaignName}" ទាំងមូល និងសារទាំងអស់ (${count} លេខ) មែនទេ?`
      )
    ) {
      return;
    }

    try {
      setLoading(true);

      // Cancel all pending / sending messages of this campaign in parallel
      const pendingMsgs = campaignMessages.filter(
        (m) =>
          m.status === 'pending' ||
          m.status === 'sending' ||
          m.delivery_status === 'pending'
      );

      if (pendingMsgs.length > 0) {
        await Promise.allSettled(
          pendingMsgs.map((m) => messageApi.cancelMessage(m.id))
        );
      }

      // If campaignId exists, also delete the campaign record
      if (campaignId) {
        try {
          await campaignApi.deleteCampaign(campaignId);
        } catch (err) {
          console.log('Campaign record delete info:', err.response?.data?.message || err.message);
        }
      }

      toast.success(`Campaign "${campaignName}" ត្រូវបានលុប/បោះបង់ជោគជ័យ!`);
      await Promise.all([fetchMessages(pagination.current_page), fetchCampaignsList()]);
    } catch (error) {
      console.error('Error deleting campaign:', error);
      toast.error('មានបញ្ហាក្នុងការលុប Campaign');
    } finally {
      setLoading(false);
    }
  };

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

  // ✅ Client-side filtering
  const displayedMessages = useMemo(() => {
    return messages.filter((msg) => {
      // Campaign filter fallback for frontend
      if (campaignFilter !== 'all') {
        const campId = String(msg.campaign?.id || msg.campaign_id || '');
        if (campId !== String(campaignFilter)) return false;
      }

      // Search filter for phone, message, campaign
      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        const phone = (msg.contact?.phone || msg.phone || '').toLowerCase();
        const text = (msg.message || '').toLowerCase();
        const campaign = (msg.campaign?.name || msg.campaign_name || '').toLowerCase();
        if (!phone.includes(q) && !text.includes(q) && !campaign.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [messages, campaignFilter, search]);

  // ✅ Group messages by campaign
  const groupedCampaigns = useMemo(() => {
    const map = {};
    displayedMessages.forEach((msg) => {
      const campId = msg.campaign?.id || msg.campaign_id || 'unassigned';
      const campName = msg.campaign?.name || msg.campaign_name || 'គ្មាន Campaign';

      if (!map[campId]) {
        map[campId] = {
          id: campId !== 'unassigned' ? campId : null,
          name: campName,
          message: msg.campaign?.message || msg.message,
          campaign: msg.campaign,
          messages: [],
        };
      }
      map[campId].messages.push(msg);
    });

    return Object.values(map);
  }, [displayedMessages]);

  const toggleCampaign = (id) => {
    setExpandedCampaigns((prev) => ({
      ...prev,
      [id]: prev[id] === undefined ? false : !prev[id],
    }));
  };

  const isExpanded = (id) => expandedCampaigns[id] !== false;

  // ✅ Available Campaign options for dropdown
  const campaignOptions = useMemo(() => {
    const map = new Map();
    campaigns.forEach((c) => {
      if (c && c.id) {
        map.set(String(c.id), c.name || `Campaign #${c.id}`);
      }
    });
    messages.forEach((m) => {
      const id = m.campaign?.id || m.campaign_id;
      const name = m.campaign?.name || m.campaign_name;
      if (id && name) {
        map.set(String(id), name);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [campaigns, messages]);

  return (
    <div className="space-y-6">
      {/* Header with Title and View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Message History</h1>
          <p className="text-gray-500 mt-1">
            ប្រវត្តិ SMS ទាំងអស់ - អាចបំបែកមើលតាម Campaign និងលុបម្តង១លេខ ឬលុបទាំង Campaign
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="inline-flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200 shadow-sm">
          <button
            onClick={() => setViewMode('grouped')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              viewMode === 'grouped'
                ? 'bg-white text-primary-600 shadow-sm font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Squares2X2Icon className="w-4 h-4" />
            តាម Campaign ({groupedCampaigns.length})
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              viewMode === 'list'
                ? 'bg-white text-primary-600 shadow-sm font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <ListBulletIcon className="w-4 h-4" />
            រាយទាំងអស់ ({displayedMessages.length})
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ស្វែងរកតាមលេខទូរស័ព្ទ, សារ ឬ Campaign..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
            />
          </div>

          {/* Campaign Filter */}
          <div className="md:col-span-4">
            <select
              value={campaignFilter}
              onChange={(e) => setCampaignFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm bg-white"
            >
              <option value="all">📁 គ្រប់ Campaigns ទាំងអស់</option>
              {campaignOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  Campaign: {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-3">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm bg-white"
            >
              <option value="all">⚡ Status ទាំងអស់</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="sent">Sent</option>
              <option value="deliveried">Deliveried</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="flex justify-center items-center gap-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
            <span className="text-gray-500 text-sm">កំពុងផ្ទុកទិន្នន័យ Messages...</span>
          </div>
        </div>
      ) : displayedMessages.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500">
          <FolderIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-base font-medium text-gray-700">មិនមាន SMS Messages ទេ</p>
          <p className="text-sm text-gray-400 mt-1">សូមសាកល្បងប្តូរលក្ខខណ្ឌ Filter ឬពាក្យស្វែងរក</p>
        </div>
      ) : viewMode === 'grouped' ? (
        /* ================= GROUPED BY CAMPAIGN VIEW ================= */
        <div className="space-y-4">
          {groupedCampaigns.map((group) => {
            const groupKey = group.id || 'unassigned';
            const expanded = isExpanded(groupKey);
            const pendingCount = group.messages.filter(
              (m) => m.status === 'pending' || m.delivery_status === 'pending'
            ).length;
            const deliveriedCount = group.messages.filter((m) => isDelivered(m)).length;
            const failedCount = group.messages.filter(
              (m) => m.status === 'failed' || m.delivery_status === 'failed'
            ).length;

            return (
              <div
                key={groupKey}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-200 hover:border-gray-300"
              >
                {/* Campaign Group Header Card */}
                <div className="p-4 sm:p-5 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div
                    onClick={() => toggleCampaign(groupKey)}
                    className="flex items-start sm:items-center gap-3 cursor-pointer select-none flex-1"
                  >
                    <button
                      type="button"
                      className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                      title={expanded ? 'បង្រួម' : 'ពន្លាត'}
                    >
                      {expanded ? (
                        <ChevronDownIcon className="w-5 h-5 text-gray-600" />
                      ) : (
                        <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                      )}
                    </button>

                    <div className="p-2 bg-primary-50 text-primary-600 rounded-lg">
                      <FolderIcon className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-gray-900 hover:text-primary-600 transition-colors">
                          Campaign: {group.name}
                        </h3>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                          {group.messages.length} លេខ
                        </span>

                        {deliveriedCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                            <CheckCircleIcon className="w-3.5 h-3.5" />
                            {deliveriedCount} deliveried
                          </span>
                        )}

                        {pendingCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                            <ClockIcon className="w-3.5 h-3.5" />
                            {pendingCount} pending
                          </span>
                        )}

                        {failedCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                            <XCircleIcon className="w-3.5 h-3.5" />
                            {failedCount} failed
                          </span>
                        )}
                      </div>

                      {group.message && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-1 italic max-w-xl">
                          "{group.message}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions for Whole Campaign */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteCampaign(group.id, group.name, group.messages)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors shadow-sm"
                      title="លុប ឬបោះបង់ Campaign នេះ និងសារទាំងអស់"
                    >
                      <TrashIcon className="w-4 h-4 text-red-600" />
                      លុប ១ Campaign
                    </button>
                  </div>
                </div>

                {/* Numbers Table inside this Campaign */}
                {expanded && (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50/70 border-b border-gray-100">
                        <tr>
                          <th className="px-6 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase">
                            Phone
                          </th>
                          <th className="px-6 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase">
                            Message
                          </th>
                          <th className="px-6 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase">
                            Status
                          </th>
                          <th className="px-6 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase">
                            Sent At
                          </th>
                          <th className="px-6 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase">
                            Failure Reason
                          </th>
                          <th className="px-6 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase">
                            Action (ម្តង១)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {group.messages.map((msg) => {
                          const effectiveStatus = getEffectiveStatus(msg);
                          const statusConfig = getStatusConfig(effectiveStatus);
                          const StatusIcon = statusConfig.icon;
                          const failureReason = msg.failed_reason || msg.error_message;
                          const phone = msg.contact?.phone || msg.phone || '-';
                          const canRetry = effectiveStatus === 'failed' || msg.status === 'failed';
                          const canCancel = effectiveStatus === 'pending' || msg.status === 'pending';

                          return (
                            <tr key={msg.id} className="hover:bg-gray-50/80 transition-colors">
                              <td className="px-6 py-3 text-sm text-gray-900 font-mono font-medium">
                                {phone}
                              </td>
                              <td className="px-6 py-3 text-sm text-gray-600 max-w-xs truncate">
                                {msg.message}
                              </td>
                              <td className="px-6 py-3">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}
                                >
                                  <StatusIcon className="w-3.5 h-3.5" />
                                  {statusConfig.label || effectiveStatus}
                                </span>
                              </td>
                              <td className="px-6 py-3 text-sm text-gray-500">
                                {msg.sent_at
                                  ? new Date(msg.sent_at).toLocaleString('km-KH')
                                  : '-'}
                              </td>
                              <td className="px-6 py-3 text-sm text-red-600">
                                {failureReason || '-'}
                              </td>
                              <td className="px-6 py-3 text-right">
                                <div className="flex justify-end gap-1.5 items-center">
                                  {canRetry && (
                                    <button
                                      onClick={() => handleRetry(msg.id)}
                                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                      title="Retry សារនេះ"
                                    >
                                      <ArrowPathIcon className="w-4 h-4" />
                                    </button>
                                  )}
                                  {canCancel && (
                                    <button
                                      onClick={() => handleCancel(msg.id)}
                                      className="inline-flex items-center gap-1 p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                                      title="លុប/បោះបង់លេខនេះ (Delete ម្តង១)"
                                    >
                                      <XCircleIcon className="w-4 h-4" />
                                      <span className="text-xs font-medium hidden sm:inline">លុប</span>
                                    </button>
                                  )}
                                  {!canRetry && !canCancel && (
                                    <span className="text-gray-400 text-xs">-</span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* ================= FLAT LIST VIEW ================= */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Phone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Message
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Campaign
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Sent At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Failure Reason
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {displayedMessages.map((msg) => {
                  const effectiveStatus = getEffectiveStatus(msg);
                  const statusConfig = getStatusConfig(effectiveStatus);
                  const StatusIcon = statusConfig.icon;
                  const failureReason = msg.failed_reason || msg.error_message;
                  const campaignName = msg.campaign?.name || msg.campaign_name || '-';
                  const phone = msg.contact?.phone || msg.phone || '-';
                  const canRetry = effectiveStatus === 'failed' || msg.status === 'failed';
                  const canCancel = effectiveStatus === 'pending' || msg.status === 'pending';

                  return (
                    <tr key={msg.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900 font-mono font-medium">
                        {phone}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {msg.message}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <span className="font-medium text-gray-800">{campaignName}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          {statusConfig.label || effectiveStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {msg.sent_at
                          ? new Date(msg.sent_at).toLocaleString('km-KH')
                          : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-red-600">
                        {failureReason || '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 items-center">
                          {canRetry && (
                            <button
                              onClick={() => handleRetry(msg.id)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Retry សារនេះ"
                            >
                              <ArrowPathIcon className="w-5 h-5" />
                            </button>
                          )}
                          {canCancel && (
                            <button
                              onClick={() => handleCancel(msg.id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Cancel / លុបសារនេះ"
                            >
                              <XCircleIcon className="w-5 h-5" />
                            </button>
                          )}
                          {!canRetry && !canCancel && (
                            <span className="text-gray-400 text-xs">-</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Footer */}
      {pagination.last_page > 1 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="text-sm text-gray-500">
            បង្ហាញ <span className="font-semibold text-gray-700">{displayedMessages.length}</span> ក្នុងចំណោម{' '}
            <span className="font-semibold text-gray-700">{pagination.total}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => fetchMessages(pagination.current_page - 1)}
              disabled={pagination.current_page === 1}
              className="px-3.5 py-1.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              មុន
            </button>
            <span className="px-3.5 py-1.5 text-sm text-gray-600 font-medium bg-gray-50 rounded-lg border border-gray-200">
              ទំព័រ {pagination.current_page} នៃ {pagination.last_page}
            </span>
            <button
              onClick={() => fetchMessages(pagination.current_page + 1)}
              disabled={pagination.current_page === pagination.last_page}
              className="px-3.5 py-1.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              បន្ទាប់
            </button>
          </div>
        </div>
      )}
    </div>
  );
}