import { apiRequest } from './api.js';

export const challengeService = {
  listChallenges({ search = '', difficulty = '', status = '' } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (difficulty.trim()) params.set('difficulty', difficulty.trim());
    if (status.trim()) params.set('status', status.trim());

    const query = params.toString();
    return apiRequest(`/challenges${query ? `?${query}` : ''}`);
  },

  getChallenge(idOrSlug) {
    return apiRequest(`/challenges/${encodeURIComponent(idOrSlug)}`);
  },

  submitChallenge(challengeId, { submittedCode, testsPassed }) {
    return apiRequest(`/challenges/${challengeId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ submittedCode, testsPassed }),
    });
  },
};
