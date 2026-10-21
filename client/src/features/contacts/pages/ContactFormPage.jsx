import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { contactApi } from '../../../services/contactApi';
import toast from 'react-hot-toast';
import { countries, toInternationalFormat, toLocalFormat, detectCountryFromPhone, isValidPhone } from '../../../../data/countries';

const contactSchema = z.object({
  name: z.string().min(2, 'ឈ្មោះត្រូវមានយ៉ាងតិច 2 តួអក្សរ'),
  phone: z.string().min(8, 'លេខទូរស័ព្ទមិនត្រឹមត្រូវ'),
  country_code: z.string().min(1, 'សូមជ្រើសរើសប្រទេស'),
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
    watch,
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      country_code: 'KH',
      is_active: true,
    },
  });

  const countryCode = watch('country_code');
  const phone = watch('phone');

  const fetchContact = useCallback(async () => {
    try {
      setLoading(true);

      const { data } = await contactApi.getContact(id);
      const contact = data.data || data;
      
      // បំប្លែងលេខអន្តរជាតិទៅជា local format
      const localPhone = toLocalFormat(contact.phone);
      const detectedCountry = detectCountryFromPhone(contact.phone);
      
      setValue('name', contact.name);
      setValue('phone', localPhone);
      setValue('country_code', detectedCountry);
      setValue('is_active', contact.is_active);
    } catch (error) {
      console.error('Get contact error:', error);

      toast.error('មិនអាចទាញយកព័ត៌មាន Contact បានទេ');
      navigate('/contacts');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, setValue]);

  useEffect(() => {
    if (isEdit) {
      fetchContact();
    }
  }, [isEdit, fetchContact]);

  const onSubmit = async (formData) => {
    // ផ្ទៀងផ្ទាត់លេខទូរស័ព្ទ
    if (!isValidPhone(formData.phone, formData.country_code)) {
      toast.error('លេខទូរស័ព្ទមិនតរឹមត្រូវសម្រាប់ប្រទេសនេះ');
      return;
    }

    try {
      // បំប្លែងទៅជា international format មុនពេលផ្ញើទៅ Backend
      const internationalPhone = toInternationalFormat(
        formData.phone,
        formData.country_code
      );

      const payload = {
        name: formData.name,
        phone: internationalPhone, // Backend រក្សាទុកជា international format
        is_active: formData.is_active,
      };

      if (isEdit) {
        await contactApi.updateContact(id, payload);
        toast.success('Update Contact ជោគជ័យ');
      } else {
        await contactApi.createContact(payload);
        toast.success('បង្កើត Contact ថ្មីជោគជ័យ');
      }

      navigate('/contacts');
    } catch (error) {
      const message = error.response?.data?.message || 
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
        <h1 className="text-3xl font-bold text-gray-900 font-khmer">
          {isEdit ? 'កែសមរួល Contact' : 'បន្ែម Contact ថ្មី'}
        </h1>
        <p className="text-gray-500 mt-1 font-khmer">
          {isEdit ? 'កែសម្រួលព័ត៌មានទំនាក់ទំនង' : 'បន្ថែមទំនាក់ទំនងថ្មី'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 font-khmer">
            ឈ្មោះ <span className="text-red-500">*</span>
          </label>

          <input
            {...register('name')}
            type="text"
            placeholder="ឈ្មោះ"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-khmer"
          />

          {errors.name && (
            <p className="mt-1 text-sm text-red-600 font-khmer">{errors.name.message}</p>
          )}
        </div>

        {/* Country Code */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 font-khmer">
            ប្រទេស <span className="text-red-500">*</span>
          </label>
          <select
            {...register('country_code')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-khmer"
          >
            {countries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.flag} {country.name} ({country.dialCode})
              </option>
            ))}
          </select>
          {errors.country_code && (
            <p className="mt-1 text-sm text-red-600 font-khmer">{errors.country_code.message}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 font-khmer">
            លេខទូរស័ព្ទ <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <div className="flex-1">
              <input
                {...register('phone')}
                type="tel"
                placeholder={countryCode === 'KH' ? '012345678' : 'លេខទូរស័ព្ទ'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-mono"
              />
            </div>
            <div className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg font-mono text-gray-600 whitespace-nowrap">
              {countries.find(c => c.code === countryCode)?.dialCode}
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1 font-khmer">
            💡 លេខនឹងត្រូវបំប្លែងទៅជា: <strong>{toInternationalFormat(phone || '0xxxxxxxxx', countryCode)}</strong>
          </p>
          {errors.phone && (
            <p className="mt-1 text-sm text-red-600 font-khmer">{errors.phone.message}</p>
          )}
        </div>

        {/* Active Status */}
        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              {...register('is_active')}
              type="checkbox"
              className="w-4 h-4 text-primary-500 border-gray-300 rounded focus:ring-primary-500"
            />
            <span className="text-sm font-medium text-gray-700 font-khmer">Active (សកម្ម)</span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate('/contacts')}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-khmer"
          >
            បោះបង់
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-khmer"
          >
            {isSubmitting ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក'}
          </button>
        </div>
      </form>
    </div>
  );
}

