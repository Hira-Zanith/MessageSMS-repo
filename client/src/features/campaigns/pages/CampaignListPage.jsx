import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import {
  PlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  TrashIcon,
  PlayIcon,
  CheckCircleIcon,
  PauseIcon,
  XCircleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

import { campaignApi } from '../../../services/campaignApi';

export default function CampaignListPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [deletingId, setDeletingId] = useState(null);
  const [sendingId, setSendingId] = useState(null);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);

      const params = {};

      if (search.trim()) {
        params.search = search.trim();
      }

      if (filter !== 'all') {
        params.filter = filter;
      }

      const response = await campaignApi.getCampaigns(params);

      const payload = response?.data;

      // Laravel paginator:
      // { success: true, data: { data: [...] } }
      if (Array.isArray(payload?.data?.data)) {
        setCampaigns(payload.data.data);
      }
      // Laravel normal array:
      // { success: true, data: [...] }
      else if (Array.isArray(payload?.data)) {
        setCampaigns(payload.data);
      }
      // Direct array
      else if (Array.isArray(payload)) {
        setCampaigns(payload);
      } else {
        setCampaigns([]);
      }
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);

      toast.error(
        error.response?.data?.message ||
          'មិនអាចទាញយក Campaigns បានទេ'
      );

      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [search, filter]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'តើអ្នកប្រាកដជាចង់លុប Campaign នេះមែនទេ?'
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(id);

      await campaignApi.deleteCampaign(id);

      toast.success('លុប Campaign ជោគជ័យ');

      setCampaigns((current) =>
        current.filter((campaign) => campaign.id !== id)
      );
    } catch (error) {
      console.error('Delete campaign error:', error);

      toast.error(
        error.response?.data?.message ||
          'មិនអាចលុប Campaign បានទេ'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSend = async (id) => {
    const confirmed = window.confirm(
      'តើអ្នកចង់ផ្ញើ Campaign នេះឥឡូវនេះមែនទេ?'
    );

    if (!confirmed) {
      return;
    }

    try {
      setSendingId(id);

      await campaignApi.sendCampaign(id);

      toast.success('Campaign ត្រូវបានដាក់ចូល Queue ហើយ');

      await fetchCampaigns();
    } catch (error) {
      console.error('Send campaign error:', error);

      toast.error(
        error.response?.data?.message ||
          'មិនអាចផ្ញើ Campaign បានទេ'
      );
    } finally {
      setSendingId(null);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      draft: {
        color: 'bg-gray-100 text-gray-700',
        icon: PauseIcon,
        label: 'Draft',
      },

      sending: {
        color: 'bg-yellow-100 text-yellow-700',
        icon: ArrowPathIcon,
        label: 'Sending',
      },

      completed: {
        color: 'bg-green-100 text-green-700',
        icon: CheckCircleIcon,
        label: 'Completed',
      },

      failed: {
        color: 'bg-red-100 text-red-700',
        icon: XCircleIcon,
        label: 'Failed',
      },

      cancelled: {
        color: 'bg-gray-100 text-gray-500',
        icon: XCircleIcon,
        label: 'Cancelled',
      },
    };

    return configs[status] || configs.draft;
  };

  const getTotalRecipients = (campaign) => {
    return Number(
      campaign.total_recipients ??
        campaign.recipients_count ??
        campaign.contacts_count ??
        campaign.messages_count ??
        campaign.messages?.length ??
        0
    );
  };

  const getSentCount = (campaign) => {
    return Number(
      campaign.sent_count ??
        campaign.sent_messages_count ??
        campaign.sent ??
        0
    );
  };

  const getFailedCount = (campaign) => {
    return Number(
      campaign.failed_count ??
        campaign.failed_messages_count ??
        campaign.failed ??
        0
    );
  };

  const getPendingCount = (campaign) => {
    return Number(
      campaign.pending_count ??
        campaign.pending_messages_count ??
        campaign.pending ??
        0
    );
  };

  const getProgress = (campaign) => {
    const total = getTotalRecipients(campaign);
    const sent = getSentCount(campaign);
    const failed = getFailedCount(campaign);

    if (total <= 0) {
      return 0;
    }

    return Math.min(
      100,
      Math.round(((sent + failed) / total) * 100)
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Campaigns
          </h1>

          <p className="text-gray-500 mt-1">
            គ្រប់គ្រង SMS Campaigns របស់អ្នក
          </p>
        </div>

        <Link
          to="/campaigns/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg transition-colors shadow-lg shadow-primary-500/30"
        >
          <PlusIcon className="w-5 h-5" />
          New Campaign
        </Link>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

            <input
              id="campaign-search"
              name="search"
              type="text"
              placeholder="ស្វែងរក Campaign..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <select
            id="campaign-filter"
            name="filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">ទាំងអស់</option>
            <option value="draft">Draft</option>
            <option value="sending">Sending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500" />
        </div>
      ) : campaigns.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <PlusIcon className="w-8 h-8 text-gray-400" />
          </div>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            មិនមាន Campaign ទេ
          </h3>

          <p className="text-gray-500 mb-4">
            ចាប់ផ្តើមបង្កើត Campaign ដំបូងរបស់អ្នក
          </p>

          <Link
            to="/campaigns/create"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg"
          >
            <PlusIcon className="w-5 h-5" />
            Create Campaign
          </Link>
        </div>
      ) : (
        /* Campaign Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => {
            const statusConfig = getStatusConfig(campaign.status);
            const StatusIcon = statusConfig.icon;

            const total = getTotalRecipients(campaign);
            const sent = getSentCount(campaign);
            const failed = getFailedCount(campaign);
            const pending = getPendingCount(campaign);
            const progress = getProgress(campaign);

            return (
              <div
                key={campaign.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden"
              >
                {/* Card Content */}
                <div className="p-6">
                  {/* Title + Status */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {campaign.name || 'Untitled Campaign'}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        #
                        {String(campaign.id).padStart(4, '0')}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusConfig.color}`}
                    >
                      <StatusIcon
                        className={`w-3.5 h-3.5 ${
                          campaign.status === 'sending'
                            ? 'animate-spin'
                            : ''
                        }`}
                      />

                      {statusConfig.label}
                    </span>
                  </div>

                  {/* Message */}
                  <p className="text-sm text-gray-600 line-clamp-3 min-h-[60px] mb-4">
                    {campaign.message ||
                      campaign.content ||
                      'No message content'}
                  </p>

                  {/* Progress */}
                  <div className="mb-5">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Progress</span>

                      <span>{progress}%</span>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full transition-all"
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div>
                      <p className="text-lg font-bold text-gray-900">
                        {total}
                      </p>

                      <p className="text-xs text-gray-500">
                        Total
                      </p>
                    </div>

                    <div>
                      <p className="text-lg font-bold text-green-600">
                        {sent}
                      </p>

                      <p className="text-xs text-gray-500">
                        Sent
                      </p>
                    </div>

                    <div>
                      <p className="text-lg font-bold text-red-600">
                        {failed}
                      </p>

                      <p className="text-xs text-gray-500">
                        Failed
                      </p>
                    </div>

                    <div>
                      <p className="text-lg font-bold text-yellow-600">
                        {pending}
                      </p>

                      <p className="text-xs text-gray-500">
                        Pending
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="border-t border-gray-200 px-6 py-3 bg-gray-50 flex items-center justify-between">
                  <Link
                    to={`/campaigns/${campaign.id}`}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-1"
                  >
                    <EyeIcon className="w-4 h-4" />
                    View
                  </Link>

                  <div className="flex items-center gap-3">
                    {/* Send */}
                    {campaign.status === 'draft' && (
                      <button
                        type="button"
                        onClick={() =>
                          handleSend(campaign.id)
                        }
                        disabled={sendingId === campaign.id}
                        className="text-sm text-green-600 hover:text-green-700 font-medium inline-flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <PlayIcon
                          className={`w-4 h-4 ${
                            sendingId === campaign.id
                              ? 'animate-pulse'
                              : ''
                          }`}
                        />

                        {sendingId === campaign.id
                          ? 'Sending...'
                          : 'Send'}
                      </button>
                    )}

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(campaign.id)
                      }
                      disabled={deletingId === campaign.id}
                      className="text-sm text-red-600 hover:text-red-700 font-medium inline-flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <TrashIcon className="w-4 h-4" />

                      {deletingId === campaign.id
                        ? 'Deleting...'
                        : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
