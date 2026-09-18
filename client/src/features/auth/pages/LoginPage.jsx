import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Email មិនត្រឹមត្រូវ'),
  password: z.string().min(6, 'Password តរូវមានយ៉ាងតិច 6 តួ'),
});

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  // ✅ Function នេះនឹងត្រូវហៅពេល Form Submit
  const onSubmit = async (data) => {
    console.log(' Form submitted with:', data);
    try {
      await login(data);
      toast.success('Login ជោគជ័យ!');
      navigate('/');
    } catch (error) {
      console.error('❌ Login error:', error);
      const message =
        error.response?.data?.message || 'Login បរាជ័យ! សូមពិនិត្យ Email ឬ Password';
      toast.error(message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
        <p className="text-gray-500">សូមបញ្ចូលពត៌មានរបស់អ្នក</p>
      </div>

      {/* ✅ ត្រូវប្រាកដថា onSubmit={handleSubmit(onSubmit)} */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Email Address</label>
          <input
            {...register('email')}
            type="email"
            placeholder="name@company.com"
            className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
          {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Password</label>
          <input
            {...register('password')}
            type="password"
            placeholder="••••••••"
            className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
        </div>

        {/* ✅ តរូវប្រាកដថា type="submit" */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 px-4 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? 'កំពុងចូល...' : 'Sign in'}
        </button>
      </form>

      <div className="text-center">
        <p className="text-sm text-gray-600">
          មិនទាន់មានគណនី?{' '}
          <Link to="/register" className="font-semibold text-orange-600 hover:text-orange-500">
            ចុះឈ្មោះឥឡូវនេះ
          </Link>
        </p>
      </div>
    </div>
  );
}