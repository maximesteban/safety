import { Shield, Loader2 } from 'lucide-react';

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-danger-500 to-danger-700">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-danger-100 rounded-full mb-4">
            <Shield className="w-8 h-8 text-danger-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Guard WebApp</h1>
          <p className="text-gray-600 mt-2">Emergency Management System</p>
        </div>

        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 text-danger-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Waiting for authentication from parent app...</p>
          <p className="text-sm text-gray-500 mt-2">
            This app must be embedded in an iframe and will receive authentication automatically.
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-center text-gray-500">
            If you're seeing this page, the app is not properly embedded or authentication hasn't
            been provided yet.
          </p>
        </div>
      </div>
    </div>
  );
}
