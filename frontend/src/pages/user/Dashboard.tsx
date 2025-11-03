import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, MapPin, X, Phone } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface SOSStatus {
  active: boolean;
  type: 'need_assistance' | 'not_safe' | null;
  location?: { latitude: number; longitude: number };
  timestamp?: Date;
}

interface ActiveAlert {
  id: string;
  title: string;
  type: 'drill' | 'real';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  instructions?: string;
}

export default function UserDashboard() {
  const { user } = useAuthStore();
  const [sosStatus, setSOSStatus] = useState<SOSStatus>({
    active: false,
    type: null,
  });
  const [showSOSOptions, setShowSOSOptions] = useState(false);
  const [userStatus, setUserStatus] = useState<'safe' | 'need_assistance' | 'not_safe' | null>(null);
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([]);
  const [locationSharing, setLocationSharing] = useState(false);

  useEffect(() => {
    // TODO: Fetch active alerts from API
    const mockAlerts: ActiveAlert[] = [];
    setActiveAlerts(mockAlerts);
  }, []);

  const handleSOSActivation = (type: 'need_assistance' | 'not_safe') => {
    setShowSOSOptions(false);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };

          setSOSStatus({
            active: true,
            type,
            location,
            timestamp: new Date(),
          });

          if (type === 'not_safe') {
            setLocationSharing(true);
            startRealtimeLocationTracking();
          }

          // TODO: Send to backend
          console.log('SOS activated:', { type, location, userId: user?.id });
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const startRealtimeLocationTracking = () => {
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        console.log('Location update:', location);
        // TODO: Send to backend via WebSocket or periodic API calls
      },
      (error) => {
        console.error('Error tracking location:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  };

  const cancelSOS = () => {
    setSOSStatus({
      active: false,
      type: null,
    });
    setLocationSharing(false);
    // TODO: Notify backend
    console.log('SOS cancelled');
  };

  const markAsSafe = () => {
    setUserStatus('safe');
    setLocationSharing(false);
    // TODO: Send to backend
    console.log('User marked as safe');
  };

  const shareLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          console.log('Location shared:', location);
          // TODO: Send to backend
          alert('Location shared successfully');
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your location');
        }
      );
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto space-y-4">
      {sosStatus.active && (
        <div
          className={`p-4 rounded-lg border-2 ${
            sosStatus.type === 'not_safe'
              ? 'bg-red-50 border-red-500'
              : 'bg-orange-50 border-orange-500'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle
                  className={`w-5 h-5 ${
                    sosStatus.type === 'not_safe' ? 'text-red-600' : 'text-orange-600'
                  }`}
                />
                <h3
                  className={`font-bold ${
                    sosStatus.type === 'not_safe' ? 'text-red-900' : 'text-orange-900'
                  }`}
                >
                  {sosStatus.type === 'not_safe' ? 'EMERGENCY - NOT SAFE' : 'ASSISTANCE REQUESTED'}
                </h3>
              </div>
              <p
                className={`text-sm ${
                  sosStatus.type === 'not_safe' ? 'text-red-700' : 'text-orange-700'
                }`}
              >
                {sosStatus.type === 'not_safe'
                  ? 'Emergency services have been notified. Your location is being shared in real-time.'
                  : 'Your request has been sent. Help is on the way.'}
              </p>
              {locationSharing && (
                <div className="flex items-center gap-1 mt-2 text-xs text-gray-600">
                  <MapPin className="w-3 h-3 animate-pulse" />
                  <span>Location tracking active</span>
                </div>
              )}
            </div>
            <button
              onClick={cancelSOS}
              className="p-1 hover:bg-white rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Emergency</h2>

        {!sosStatus.active && !showSOSOptions && (
          <button
            onClick={() => setShowSOSOptions(true)}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-6 px-4 rounded-xl transition-colors shadow-lg flex items-center justify-center gap-3"
          >
            <AlertTriangle className="w-8 h-8" />
            <span className="text-xl">SOS</span>
          </button>
        )}

        {showSOSOptions && !sosStatus.active && (
          <div className="space-y-3">
            <p className="text-sm text-gray-600 mb-4">Select the type of assistance you need:</p>

            <button
              onClick={() => handleSOSActivation('need_assistance')}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-4 px-4 rounded-lg transition-colors flex items-center justify-between"
            >
              <span>Need Assistance</span>
              <span className="text-sm opacity-90">Help</span>
            </button>

            <button
              onClick={() => handleSOSActivation('not_safe')}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-4 px-4 rounded-lg transition-colors flex items-center justify-between"
            >
              <span>Not Safe</span>
              <span className="text-sm opacity-90">Emergency</span>
            </button>

            <button
              onClick={() => setShowSOSOptions(false)}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        {sosStatus.active && (
          <div className="text-center">
            <button
              onClick={cancelSOS}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-4 px-4 rounded-lg transition-colors"
            >
              Cancel SOS
            </button>
            <p className="text-xs text-gray-500 mt-2">
              Only cancel if this was triggered by mistake
            </p>
          </div>
        )}
      </div>

      {activeAlerts.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Active Alerts</h2>

          <div className="space-y-4">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border-2 ${getSeverityColor(alert.severity)}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-bold">{alert.title}</h3>
                    <span className="text-xs uppercase font-semibold">
                      {alert.type === 'drill' ? '🔔 DRILL' : '🚨 REAL EMERGENCY'}
                    </span>
                  </div>
                </div>

                <p className="text-sm mb-3">{alert.description}</p>

                {alert.instructions && (
                  <div className="bg-white bg-opacity-50 p-3 rounded-lg mb-3">
                    <p className="text-sm font-medium">📋 Instructions:</p>
                    <p className="text-sm">{alert.instructions}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <button
                    onClick={markAsSafe}
                    disabled={userStatus === 'safe'}
                    className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold transition-colors ${
                      userStatus === 'safe'
                        ? 'bg-green-600 text-white cursor-not-allowed'
                        : 'bg-green-500 hover:bg-green-600 text-white'
                    }`}
                  >
                    <CheckCircle className="w-5 h-5" />
                    {userStatus === 'safe' ? "You're marked as safe" : "I'm Safe"}
                  </button>

                  <button
                    onClick={shareLocation}
                    className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-medium bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    Share My Location
                  </button>

                  <a
                    href="tel:911"
                    className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-medium bg-red-100 hover:bg-red-200 text-red-700 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    Call Emergency Services
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeAlerts.length === 0 && !sosStatus.active && (
        <div className="bg-white rounded-xl shadow-md p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">All Clear</h3>
          <p className="text-gray-600">No active alerts or emergencies at this time</p>
        </div>
      )}
    </div>
  );
}
