import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignApi } from '../../../services/campaignApi';
import toast from 'react-hot-toast';
import {
  ChevronRightIcon,
  ChevronLeftIcon,
  PaperAirplaneIcon,
  ArrowLeftIcon, // ✅ បន្ថែម Icon នេះ
} from '@heroicons/react/24/outline';
import CampaignStepper from '../components/CampaignStepper';
import ContactSelector from '../components/ContactSelector';
import MessageEditor from '../components/MessageEditor';
import CampaignReview from '../components/CampaignReview';

export default function CampaignCreatePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    message: '',
  });

  const [selectedContacts, setSelectedContacts] = useState([]);

  const canProceedStep1 = selectedContacts.length > 0;
  const canProceedStep2 = formData.name.trim() && formData.message.trim();

  const handleNext = () => setStep((s) => Math.min(s + 1, 4));
  const handlePrev = () => setStep((s) => Math.max(s - 1, 1));

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      await campaignApi.createCampaign({
        name: formData.name,
        message: formData.message,
        contact_ids: selectedContacts.map((c) => c.id),
      });
      toast.success('បង្កើត Campaign ជោគជ័យ!');
      navigate('/campaigns');
    } catch (error) {
      toast.error(error.response?.data?.message || 'មិនអាចបង្កើត Campaign បានទេ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/campaigns')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title="ត្រឡប់ទៅ Campaigns"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create New Campaign</h1>
          <p className="text-gray-500 mt-1">បង្កើត SMS Campaign ថ្មីក្នុង 4 ជំហ៊ាន</p>
        </div>
      </div>

      {/* Stepper */}
      <CampaignStepper currentStep={step} />

      {/* Step Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[400px]">
        {step === 1 && (
          <ContactSelector
            selectedContacts={selectedContacts}
            setSelectedContacts={setSelectedContacts}
          />
        )}

        {step === 2 && (
          <MessageEditor
            formData={formData}
            setFormData={setFormData}
          />
        )}

        {step === 3 && (
          <CampaignReview
            formData={formData}
            selectedContacts={selectedContacts}
          />
        )}

        {step === 4 && (
          <div className="space-y-4 text-center py-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <PaperAirplaneIcon className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Ready to Send!</h2>
            <p className="text-gray-500 max-w-md mx-auto">
              Campaign <strong>"{formData.name}"</strong> នឹងត្រូវផ្ញើទៅកាន់{' '}
              <strong>{selectedContacts.length} contacts</strong>
            </p>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <button
          onClick={handlePrev}
          disabled={step === 1}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
        >
          <ChevronLeftIcon className="w-5 h-5" />
          Previous
        </button>

        {step < 4 ? (
          <button
            onClick={handleNext}
            disabled={(step === 1 && !canProceedStep1) || (step === 2 && !canProceedStep2)}
            className="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
          >
            Next
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50 inline-flex items-center gap-2"
          >
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Sending...
              </>
            ) : (
              <>
                <PaperAirplaneIcon className="w-5 h-5" />
                Send Campaign
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}