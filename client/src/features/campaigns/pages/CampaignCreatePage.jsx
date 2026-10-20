import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { analyzeSms } from '../../../utils/smsSegments';

import {
  ChevronRightIcon,
  ChevronLeftIcon,
  PaperAirplaneIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

import { campaignApi } from '../../../services/campaignApi';

import CampaignStepper from '../components/CampaignStepper';
import MessageEditor from '../components/MessageEditor';
import CampaignReview from '../components/CampaignReview';
import RecipientSelector from '../components/RecipientSelector';

export default function CampaignCreatePage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    message: '',
  });

  const [selectedImportIds, setSelectedImportIds] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [importContactCount, setImportContactCount] = useState(0);
  

  const canProceedStep1 =
    selectedImportIds.length > 0 || selectedContacts.length > 0;

  const canProceedStep2 =
    formData.name.trim() !== '' &&
    formData.message.trim() !== '';

  const smsInfo = analyzeSms(formData.message);
  const PRICE_PER_SEGMENT = 0.296;
  
  const recipientCount = importContactCount + selectedContacts.length;
  const estimate = recipientCount * smsInfo.segments * PRICE_PER_SEGMENT;

  const handleNext = () => {
    setStep((currentStep) => Math.min(currentStep + 1, 4));
  };

  const handlePrev = () => {
    setStep((currentStep) => Math.max(currentStep - 1, 1));
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('សូមបញ្ចូល Campaign name');
      setStep(2);
      return;
    }

    if (!formData.message.trim()) {
      toast.error('សូមបញ្ចូល Message');
      setStep(2);
      return;
    }

    if (selectedImportIds.length === 0 && selectedContacts.length === 0) {
      toast.error('សូមជ្រើសរើស Import ឬ Contact យ៉ាងហោចណាស់ 1');
      setStep(1);
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        name: formData.name.trim(),
        message: formData.message.trim(),
      };

      if (selectedContacts.length > 0) {
        payload.contact_ids = selectedContacts;
      }
      if (selectedImportIds.length > 0) {
        payload.contact_import_ids = selectedImportIds;
      }

      const response = await campaignApi.createCampaign(payload);

      console.log('Create campaign response:', response);

      toast.success('បង្កើត Campaign ជោគជ័យ!');

      navigate('/campaigns');
    } catch (error) {
      console.error('Create campaign error:', error);

      const data = error.response?.data;
      const firstValidationError = data?.errors
        ? Object.values(data.errors).flat()[0]
        : null;

      toast.error(
        firstValidationError ||
          data?.message ||
          'មិនអាចបង្កើត Campaign បានទេ'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/campaigns')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title="ត្រឡប់ទៅ Campaigns"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
        </button>

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Create New Campaign
          </h1>

          <p className="text-gray-500 mt-1">
            បង្កើត SMS Campaign ថ្មីក្នុង 4 ជំហាន
          </p>
        </div>
      </div>

      {/* Stepper */}
      <CampaignStepper currentStep={step} />

      {/* Step Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[400px]">
        {/* Step 1 */}
        {step === 1 && (
          <RecipientSelector
            selectedImportIds={selectedImportIds}
            setSelectedImportIds={setSelectedImportIds}
            selectedContacts={selectedContacts}
            setSelectedContacts={setSelectedContacts}
            onImportCountChange={setImportContactCount}
          />
        )}

        {/* Step 2 */}
        {step === 2 && (
          <MessageEditor
            formData={formData}
            setFormData={setFormData}
          />
        )}

        {/* Step 3 */}
        {step === 3 && (
          <CampaignReview
            formData={formData}
            selectedContacts={selectedContacts}
            selectedImportIds={selectedImportIds}
          />
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="space-y-6 text-center py-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircleIcon className="w-10 h-10 text-green-600" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Ready to Create
              </h2>

              <p className="text-gray-500 max-w-md mx-auto mt-2">
                Campaign របស់អ្នកត្រៀមរួចរាល់សម្រាប់បង្កើត។
              </p>
            </div>

            {/* Summary */}
            <div className="max-w-md mx-auto bg-gray-50 rounded-lg p-5 text-left space-y-3">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Campaign</span>
                <span className="font-medium text-gray-900 text-right">
                  {formData.name}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Imports</span>
                <span className="font-medium text-gray-900">
                  {selectedImportIds.length}
                </span>
              </div>

              {/* <div className="flex justify-between gap-4">
                <span className="text-gray-500">Contacts</span>
                <span className="font-medium text-gray-900">
                  {selectedContacts.length}
                </span>
              </div> */}

              <div>
                <p className="text-gray-500 mb-1">Message</p>
                <p className="text-gray-900 text-sm break-words">
                  {formData.message}
                </p>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Length</span>
                <span className="font-medium text-gray-900">
                  {smsInfo.length} chars · {smsInfo.encoding}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Segments / number</span>
                <span
                  className={`font-medium ${
                    smsInfo.segments > 1 ? 'text-amber-600' : 'text-gray-900'
                  }`}
                >
                  {smsInfo.segments}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Cost / number</span>
                <span className="font-medium text-gray-900">
                  ≈ ${(smsInfo.segments * PRICE_PER_SEGMENT).toFixed(3)}
                </span>
              </div>
            </div>

            <p className="text-sm text-gray-500">
              Campaign នឹងត្រូវបានបង្កើតជា <strong>Draft</strong>។
              <br />
              អ្នកអាចចុច <strong>Send</strong> ពេលក្រោយ ដើម្បីផ្ញើ SMS។
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        {/* Previous */}
        <button
          type="button"
          onClick={handlePrev}
          disabled={step === 1 || submitting}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
        >
          <ChevronLeftIcon className="w-5 h-5" />
          Previous
        </button>

        {/* Next / Create */}
        {step < 4 ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={
              (step === 1 && !canProceedStep1) ||
              (step === 2 && !canProceedStep2)
            }
            className="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
          >
            Next
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
          >
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Creating...
              </>
            ) : (
              <>
                <PaperAirplaneIcon className="w-5 h-5" />
                Create Campaign
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}