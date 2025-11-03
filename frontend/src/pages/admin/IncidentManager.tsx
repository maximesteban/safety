import { Plus } from 'lucide-react';

export default function IncidentManager() {
  return (
    <div className="p-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Incident Manager</h1>
          <p className="text-gray-600 mt-2">Create and manage emergency drills and incidents</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-danger-600 text-white rounded-lg hover:bg-danger-700 transition-colors">
          <Plus className="w-5 h-5" />
          Create Incident
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-600">Incident management interface will be implemented here</p>
        <p className="text-sm text-gray-500 mt-2">
          Features: Create drills, trigger real incidents, view responses, manage status
        </p>
      </div>
    </div>
  );
}
