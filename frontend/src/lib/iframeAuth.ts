/**
 * Iframe Authentication Handler
 * Handles postMessage communication with parent app
 */

import { mockUsers } from './mockData';

interface AuthData {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

type AuthCallback = (authData: AuthData) => void;

let authCallback: AuthCallback | null = null;
const useMockApi = import.meta.env.VITE_USE_FAKE_API === 'true';

export function initializeIframeAuth(callback: AuthCallback) {
  authCallback = callback;

  // Listen for messages from parent app
  window.addEventListener('message', handleParentMessage);

  // Check if running in iframe or standalone
  const isInIframe = window.self !== window.top;

  if (isInIframe) {
    // Request auth data from parent on initialization
    sendToParent({
      type: 'Guard_APP_READY',
      data: { ready: true },
    });
    console.log('Iframe auth initialized, waiting for parent authentication...');
  } else {
    if (useMockApi) {
      autoAuthenticateForDevelopment(callback);
    } else {
      console.log('Running in standalone mode - please login manually');
    }
  }
}

async function autoAuthenticateForDevelopment(callback: AuthCallback) {
  try {
    if (useMockApi) {
      const user = mockUsers.find((mockUser) => mockUser.role === 'super_admin') || mockUsers[0];
      if (!user) {
        throw new Error('No mock users available for authentication');
      }

      callback({
        token: `mock-token-${user.id}`,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });

      console.log('✅ Auto-authenticated (mock) as:', user.email, `(${user.role})`);
      return;
    }

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

    // Get fake token from backend
    const response = await fetch(`${API_URL}/auth/fake-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@Guard.local', // Default to admin user for development
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to authenticate: ${response.status}`);
    }

    const data = await response.json();

    callback({
      token: data.token,
      user: data.user,
    });

    console.log('✅ Auto-authenticated as:', data.user.email, `(${data.user.role})`);
  } catch (error) {
    console.error('❌ Failed to authenticate - is backend running on', import.meta.env.VITE_API_URL || 'http://localhost:3001?', error);
  }
}

function handleParentMessage(event: MessageEvent) {
  // TODO: In production, validate event.origin for security
  // if (event.origin !== 'https://your-parent-app.com') return;

  const { type, token, user } = event.data;

  switch (type) {
    case 'AUTH_TOKEN':
      if (authCallback && token && user) {
        authCallback({ token, user });
        console.log('Received auth from parent:', user.email);
      }
      break;

    case 'AUTH_REFRESH':
      if (authCallback && token && user) {
        authCallback({ token, user });
        console.log('Auth refreshed from parent');
      }
      break;

    case 'LOGOUT':
      if (authCallback) {
        authCallback({ token: '', user: { id: '', email: '', name: '', role: '' } });
        console.log('Logout received from parent');
      }
      break;

    default:
      break;
  }
}

export function sendToParent(data: { type: string; data: any }) {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(data, '*'); // TODO: Use specific origin in production
  }
}

export function notifyEmergency(incidentId: string, type: string, severity: string) {
  sendToParent({
    type: 'EMERGENCY_TRIGGERED',
    data: { incidentId, type, severity, timestamp: new Date().toISOString() },
  });
}

export function requestPushNotification(userId: string, title: string, message: string) {
  sendToParent({
    type: 'REQUEST_PUSH_NOTIFICATION',
    data: { userId, title, message },
  });
}
