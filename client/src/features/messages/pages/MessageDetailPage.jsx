import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  XMarkIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

import { messageApi } from "../../../services/messageApi";

export default function MessageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const fetchMessage = async () => {
    try {
      setLoading(true);

      const response = await messageApi.getMessage(id);

      const payload = response?.data;
      const data = payload?.data || payload;

      setMessage(data);
    } catch (error) {
      console.error("Failed to fetch message:", error);

      toast.error(
        error.response?.data?.message ||
          "មិនអាចទាញយក Message បានទេ"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessage();
  }, [id]);

  const isDelivered = () => {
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

  const getStatus = () => {
    if (!message) return 'pending';
    if (isDelivered()) {
      return 'deliveried';
    }
    const deliveryStatus = (message.delivery_status || '').toLowerCase();
    if (deliveryStatus && deliveryStatus !== 'pending') {
      return deliveryStatus;
    }
    return (message.status || 'pending').toLowerCase();
  };

  const getStatusConfig = () => {
    const status = getStatus();

    const configs = {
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

      sent: {
        label: "Sent",
        className: "bg-blue-100 text-blue-700",
        icon: ArrowPathIcon,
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

      failed: {
        label: "Failed",
        className: "bg-red-100 text-red-700",
        icon: XCircleIcon,
      },

      cancelled: {
        label: "Cancelled",
        className: "bg-gray-100 text-gray-600",
        icon: XCircleIcon,
      },
    };

    return configs[status] || configs.pending;
  };

  const handleRetry = async () => {
    const confirmed = window.confirm(
      "តើអ្នកចង់ Retry Message នេះមែនទេ?"
    );

    if (!confirmed) return;

    try {
      setRetrying(true);

      await messageApi.retryMessage(id);

      toast.success("Message ត្រូវបានដាក់ចូល Queue សម្រាប់ Retry!");

      await fetchMessage();
    } catch (error) {
      console.error("Retry message error:", error);

      toast.error(
        error.response?.data?.message ||
          "មិនអាច Retry Message បានទេ"
      );
    } finally {
      setRetrying(false);
    }
  };

  const handleCancel = async () => {
    const confirmed = window.confirm(
      "តើអ្នកចង់ Cancel Message នេះមែនទេ?"
    );

    if (!confirmed) return;

    try {
      setCancelling(true);

      await messageApi.cancelMessage(id);

      toast.success("Message ត្រូវបាន Cancel!");

      await fetchMessage();
    } catch (error) {
      console.error("Cancel message error:", error);

      toast.error(
        error.response?.data?.message ||
          "មិនអាច Cancel Message បានទេ"
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!message) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => navigate("/messages")}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Messages
        </button>

        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            Message មិនត្រូវបានរកឃើញ
          </h2>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;
  const status = getStatus();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/messages"
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
        </Link>

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Message Detail
          </h1>

          <p className="text-gray-500 mt-1">
            Message #{message.id}
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Status */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">
              Delivery Status
            </p>

            <span
              className={`mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${statusConfig.className}`}
            >
              <StatusIcon className="w-4 h-4" />
              {statusConfig.label}
            </span>
          </div>

          <div className="text-right">
            <p className="text-sm text-gray-500">
              Message ID
            </p>

            <p className="font-semibold text-gray-900">
              #{message.id}
            </p>
          </div>
        </div>

        {/* Information */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">
                Phone
              </p>

              <p className="font-medium text-gray-900">
                {message.phone || message.to || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-1">
                Campaign ID
              </p>

              <p className="font-medium text-gray-900">
                {message.campaign_id || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-1">
                Status
              </p>

              <p className="font-medium text-gray-900">
                {message.status || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-1">
                Delivery Status
              </p>

              <p className="font-medium text-gray-900">
                {message.delivery_status || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-1">
                Sent At
              </p>

              <p className="font-medium text-gray-900">
                {message.sent_at
                  ? new Date(message.sent_at).toLocaleString()
                  : "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-1">
                Delivered At
              </p>

              <p className="font-medium text-gray-900">
                {message.delivered_at
                  ? new Date(
                      message.delivered_at
                    ).toLocaleString()
                  : "-"}
              </p>
            </div>
          </div>

          {/* Message Content */}
          <div>
            <p className="text-sm text-gray-500 mb-2">
              Message Content
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-gray-900 whitespace-pre-wrap break-words">
                {message.message ||
                  message.content ||
                  "-"}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="border-t border-gray-200 bg-gray-50 px-6 py-4 flex justify-end gap-3">
          {status === "failed" && (
            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium disabled:opacity-50"
            >
              <ArrowPathIcon
                className={`w-5 h-5 ${
                  retrying ? "animate-spin" : ""
                }`}
              />

              {retrying ? "Retrying..." : "Retry"}
            </button>
          )}

          {(status === "pending" || status === "sending") && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium disabled:opacity-50"
            >
              <XMarkIcon className="w-5 h-5" />

              {cancelling ? "Cancelling..." : "Cancel"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}