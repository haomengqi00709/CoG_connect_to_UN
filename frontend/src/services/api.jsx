// @author Nishitha Thatha Anil
// Barrel re-export — all domain API modules in one place.
// Every existing import of the form:
//   import { challengeAPI, userAPI } from '../services/api'
// continues to work without any changes to the caller.

export { api, deepCamel, API_BASE, API_URL } from './client.jsx';
export { authAPI, userAPI, badgeAPI } from './auth.api.jsx';
export { postAPI, socialAPI, feedAPI } from './social.api.jsx';
export { sdgAPI, challengeAPI, userChallengeAPI } from './challenge.api.jsx';
export { dashboardAPI } from './dashboard.api.jsx';
export { analyticsAPI } from './analytics.api.jsx';
export { adminAPI, dbAPI, healthCheck } from './admin.api.jsx';
export { researchAPI, configAPI, subscriptionAPI } from './platform.api.jsx';

// Default export for legacy `import api from '../services/api'` usage
export { api as default } from './client.jsx';
