import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { contactApi } from '../../../services/contactApi';
import toast from 'react-hot-toast';

const contactSchema = z.object({
  name: z.string().min(2, 'ឈ្មោះត្រូវមានយ៉ាងតិច 2 តួអក្សរ'),
  phone: z
    .string()
    .min(9, 'លេខទូរស័ព្ទត្រូវមានយ៉ាងតិច 9 ខ្ទង់')
    .regex(/^855\d{8,9}$/, 'លេខទូរស័ព្ទមិនត្រឹមត្រូវ'),
  is_active: z.boolean().default(true),
});

export default function ContactFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(isEdit);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      phone: '',
      is_active: true,
    },
  });

  useEffect(() => {
    if (isEdit) {
      fetchContact();
    }
  }, [id]);

  const fetchContact = async () => {
    try {
      setLoading(true);

      const { data } = await contactApi.getContact(id);

      const contact = data.data || data;

      setValue('name', contact.name || '');
      setValue('phone', contact.phone || '');
      setValue('is_active', Boolean(contact.is_active));
    } catch (error) {
      console.error('Get contact error:', error);

      toast.error('មិនអាចទាញយកព័ត៌មាន Contact បានទេ');
      navigate('/contacts');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (formData) => {
    try {
      if (isEdit) {
        await contactApi.updateContact(id, formData);
        toast.success('Update Contact ជោគជ័យ');
      } else {
        await contactApi.createContact(formData);
        toast.success('បង្កើត Contact ថ្មីជោគជ័យ');
      }

      navigate('/contacts');
    } catch (error) {
      console.error('Save contact error:', error);

      const message =
        error.response?.data?.message ||
        (isEdit ? 'មិនអាច Update បានទេ' : 'មិនអាចបង្កើតបានទេ');

      toast.error(message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEdit ? 'Edit Contact' : 'Add New Contact'}
        </h1>

        <p className="text-gray-500 mt-1">
          {isEdit
            ? 'កែសម្រួលព័ត៌មានទំនាក់ទំនង'
            : 'បន្ថែមទំនាក់ទំនងថ្មី'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6"
      >
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Name <span className="text-red-500">*</span>
          </label>

          <input
            {...register('name')}
            type="text"
            placeholder="ឈ្មោះ"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />

          {errors.name && (
            <p className="mt-1 text-sm text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number <span className="text-red-500">*</span>
          </label>

          <input
            {...register('phone')}
            type="text"
            placeholder="012345678"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />

          {errors.phone && (
            <p className="mt-1 text-sm text-red-600">
              {errors.phone.message}
            </p>
          )}
        </div>

        {/* Active */}
        <div>
          <label className="flex items-center gap-2">
            <input
              {...register('is_active')}
              type="checkbox"
              className="w-4 h-4 text-primary-500 border-gray-300 rounded focus:ring-primary-500"
            />

            <span className="text-sm font-medium text-gray-700">
              Active
            </span>
          </label>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate('/contacts')}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'កំពុងរក្សាទុក...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}

