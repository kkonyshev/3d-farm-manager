import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "69277ce6f9b47b5a01a575ad", 
  requiresAuth: true // Ensure authentication is required for all operations
});
