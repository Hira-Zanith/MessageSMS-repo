import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  EyeIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

import { messageApi } from "../../../services/messageApi";

export default function MessageListPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchMessages = async () => {
    try {
      setLoading(true);

      const params = {};

      if (search.trim()) {
        params.search = search.trim();
      }

      if (filter === "deliveried" || filter === "delivered") {
        params.delivery_status = "delivered";
      } else if (filter !== "all") {
        params.status = filter;
      }

      const response = await messageApi.getMessages(params);
      const payload = response?.data;

      if (Array.isArray(payload?.data?.data)) {
        setMessages(payload.data.data);
      } else if (Array.isArray(payload?.data)) {
        setMessages(payload.data);
      } else if (Array.isArray(payload)) {
        setMessages(payload);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error("Failed to fetch messages:", error);

      toast.error(
        error.response?.data?.message ||
          "មិនអាចទាញយក Messages បានទេ"
      );

      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [search, filter]);

  const isDelivered = (message) => {
    if (!message) return false;
    const status = (message.status || '').toLowerCase();
    const deliveryStatus = (message.delivery_status || '').toLowerCase();

    if (
      deliveryStatus === 'delivered' ||
      deliveryStatus === 'deliveried' ||
      status === 'delivered' ||
      status === 'deliveried' ||
      Boolean(message.delivered_at)
    ) {
      return true;
    }

    const smsList = message.sms_messages || message.smsMessages;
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

  const getStatusConfig = (status) => {
    const configs = {
      sent: {
        label: "Sent",
        className: "bg-blue-100 text-blue-700",
        icon: ArrowPathIcon,
      },

      delivered: {
        label: "deliveried",
        className: "bg-green-100 text-green-700",
        icon: CheckCircleIcon,
      },

      deliveried: {
        label: "deliveried",
        className: "bg-green-100 text-green-700",
        icon: CheckCircleIcon,
      },

      failed: {
        label: "Failed",
        className: "bg-red-100 text-red-700",
        icon: XCircleIcon,
      },

      pending: {
        label: "Pending",
        className: "bg-yellow-100 text-yellow-700",
        icon: ClockIcon,
      },

      sending: {
        label: "Sending",
        className: "bg-yellow-100 text-yellow-700",
        icon: ArrowPathIcon,
      },

      cancelled: {
        label: "Cancelled",
        className: "bg-gray-100 text-gray-600",
        icon: XCircleIcon,
      },
    };

    return configs[status] || configs.pending;
  };

  const getMessageStatus = (message) => {
    if (!message) return 'pending';
    if (isDelivered(message)) {
      return 'deliveried';
    }
    const deliveryStatus = (message.delivery_status || '').toLowerCase();
    if (deliveryStatus && deliveryStatus !== 'pending') {
      return deliveryStatus;
    }
    return (message.status || 'pending').toLowerCase();
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Messages
        </h1>

        <p className="text-gray-500 mt-1">
          គ្រប់គ្រង និងពិនិត្យ SMS Messages
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

            <input
              id="message-search"
              name="search"
              type="text"
              placeholder="ស្វែងរក Phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          {/* Status */}
          <select
            id="message-filter"
            name="status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">ទាំងអស់</option>
            <option value="pending">Pending</option>
            <option value="sending">Sending</option>
            <option value="sent">Sent</option>
            <option value="deliveried">Deliveried</option>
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
      ) : messages.length === 0 ? (
        /* Empty */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ArrowPathIcon className="w-8 h-8 text-gray-400" />
          </div>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            មិនមាន Messages ទេ
          </h3>

          <p className="text-gray-500">
            មិនទាន់មាន SMS Messages សម្រាប់បង្ហាញទេ
          </p>
        </div>
      ) : (
        /* Table */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    ID
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Phone
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Message
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Sent At
                  </th>

                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {messages.map((message) => {
                  const status = getMessageStatus(message);
                  const statusConfig = getStatusConfig(status);
                  const StatusIcon = statusConfig.icon;

                  return (
                    <tr
                      key={message.id}
                      className="hover:bg-gray-50"
                    >
                      {/* ID */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{message.id}
                      </td>

                      {/* Phone */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {message.phone ||
                          message.to ||
                          "-"}
                      </td>

                      {/* Message */}
                      <td className="px-6 py-4 max-w-xs">
                        <p className="text-sm text-gray-700 truncate">
                          {message.message ||
                            message.content ||
                            "-"}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.className}`}
                        >
                          <StatusIcon
                            className={`w-3.5 h-3.5 ${
                              status === "sending"
                                ? "animate-spin"
                                : ""
                            }`}
                          />

                          {statusConfig.label}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(
                          message.sent_at ||
                            message.created_at
                        )}
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <Link
                          to={`/messages/${message.id}`}
                          className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 font-medium"
                        >
                          <EyeIcon className="w-4 h-4" />
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}