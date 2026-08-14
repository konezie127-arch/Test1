import { apiClient } from './client';

/**
 * Thin wrappers around every route exposed by backend/src/routes.
 * Each function returns the raw `data` payload from the backend's
 * `{ success, message, data }` envelope (see backend/src/utils/response.util.js).
 */
async function unwrap<T = any>(promise: Promise<{ data: { data?: T; message?: string } }>) {
  const res = await promise;
  return res.data.data as T;
}

// --- Auth ---------------------------------------------------------------
export const authApi = {
  register: (payload: { fullName: string; phone: string; password: string; email?: string; role: string }) =>
    unwrap(apiClient.post('/auth/register', payload)),
  verifyRegistrationOtp: (payload: { phone: string; code: string }) =>
    unwrap(apiClient.post('/auth/verify-registration-otp', payload)),
  login: (payload: { phone: string; password: string }) => unwrap(apiClient.post('/auth/login', payload)),
  requestLoginOtp: (payload: { phone: string }) => unwrap(apiClient.post('/auth/login-otp/request', payload)),
  verifyLoginOtp: (payload: { phone: string; code: string }) =>
    unwrap(apiClient.post('/auth/login-otp/verify', payload)),
  requestPasswordReset: (payload: { phone: string }) => unwrap(apiClient.post('/auth/reset-password/request', payload)),
  confirmPasswordReset: (payload: { phone: string; code: string; newPassword: string }) =>
    unwrap(apiClient.post('/auth/reset-password/confirm', payload)),
};

// --- Users ----------------------------------------------------------------
export const userApi = {
  me: () => unwrap(apiClient.get('/users/me')),
  updateMe: (payload: any) => unwrap(apiClient.patch('/users/me', payload)),
  deleteMe: () => unwrap(apiClient.delete('/users/me')),
  addRole: (role: string) => unwrap(apiClient.post('/users/me/roles', { role })),
  switchActiveRole: (role: string) => unwrap(apiClient.patch('/users/me/active-role', { role })),
};

// --- Candidate profile ------------------------------------------------
export const candidateApi = {
  upsertMyProfile: (payload: any) => unwrap(apiClient.post('/candidates/me', payload)),
  getMyProfile: () => unwrap(apiClient.get('/candidates/me')),
  deleteMyProfile: () => unwrap(apiClient.delete('/candidates/me')),
  getMyCv: () => unwrap(apiClient.get('/candidates/me/cv')),
};

// --- Company ----------------------------------------------------------
export const companyApi = {
  createMyCompany: (payload: any) => unwrap(apiClient.post('/companies/me', payload)),
  getMyCompany: () => unwrap(apiClient.get('/companies/me')),
  updateMyCompany: (payload: any) => unwrap(apiClient.patch('/companies/me', payload)),
  deleteMyCompany: () => unwrap(apiClient.delete('/companies/me')),
  getByIfu: (ifu: string) => unwrap(apiClient.get(`/companies/${ifu}`)),
};

// --- Offers -------------------------------------------------------------
export const offerApi = {
  listActive: (params?: { metier?: string; zone?: string }) => unwrap(apiClient.get('/offers', { params })),
  listMine: () => unwrap(apiClient.get('/offers/mine')),
  getById: (id: string) => unwrap(apiClient.get(`/offers/${id}`)),
  create: (payload: any) => unwrap(apiClient.post('/offers', payload)),
  update: (id: string, payload: any) => unwrap(apiClient.patch(`/offers/${id}`, payload)),
  remove: (id: string) => unwrap(apiClient.delete(`/offers/${id}`)),
  apply: (id: string, message?: string) => unwrap(apiClient.post(`/offers/${id}/apply`, { message })),
};

// --- Matching -------------------------------------------------------------
export const matchingApi = {
  offersForMe: () => unwrap(apiClient.get('/matching/offers-for-me')),
  candidatesForOffer: (offerId: string) => unwrap(apiClient.get(`/matching/offers/${offerId}/candidates`)),
};

// --- Applications (candidatures) ------------------------------------------
export const applicationApi = {
  listMine: () => unwrap(apiClient.get('/candidatures/mine')),
  listReceived: (offerId?: string) => unwrap(apiClient.get('/candidatures/received', { params: { offerId } })),
  getById: (id: string) => unwrap(apiClient.get(`/candidatures/${id}`)),
  updateStatus: (id: string, statut: string) => unwrap(apiClient.patch(`/candidatures/${id}/status`, { statut })),
};

// --- Conversations / messages ----------------------------------------
export const conversationApi = {
  listMine: () => unwrap(apiClient.get('/conversations/mine')),
  getById: (id: string) => unwrap(apiClient.get(`/conversations/${id}`)),
  listMessages: (id: string) => unwrap(apiClient.get(`/conversations/${id}/messages`)),
  sendMessage: (id: string, content: string) => unwrap(apiClient.post(`/conversations/${id}/messages`, { content })),
  markAsRead: (id: string) => unwrap(apiClient.patch(`/conversations/${id}/read`)),
};

// --- Trainings (formations) ------------------------------------------
export const trainingApi = {
  listPublished: (params?: { categorie?: string; niveau?: string }) =>
    unwrap(apiClient.get('/trainings', { params })),
  listMine: () => unwrap(apiClient.get('/trainings/mine')),
  getById: (id: string) => unwrap(apiClient.get(`/trainings/${id}`)),
  create: (payload: any) => unwrap(apiClient.post('/trainings', payload)),
  update: (id: string, payload: any) => unwrap(apiClient.patch(`/trainings/${id}`, payload)),
  remove: (id: string) => unwrap(apiClient.delete(`/trainings/${id}`)),
  purchase: (id: string, methode: string) => unwrap(apiClient.post(`/trainings/${id}/purchase`, { methode })),
};

// --- Transactions / payments -------------------------------------------
export const transactionApi = {
  listMine: () => unwrap(apiClient.get('/transactions/mine')),
  confirm: (id: string, code: string) => unwrap(apiClient.post(`/transactions/${id}/confirm`, { code })),
};

// --- Enrollments --------------------------------------------------------
export const enrollmentApi = {
  listMine: () => unwrap(apiClient.get('/enrollments/mine')),
  listForTraining: (trainingId: string) => unwrap(apiClient.get(`/enrollments/training/${trainingId}`)),
  validateCompletion: (id: string) => unwrap(apiClient.post(`/enrollments/${id}/validate`)),
};

// --- Certificates ---------------------------------------------------------
export const certificateApi = {
  listMine: () => unwrap(apiClient.get('/certificates/mine')),
  verify: (code: string) => unwrap(apiClient.get(`/certificates/verify/${code}`)),
  pdfUrl: (code: string) => `${apiClient.defaults.baseURL}/certificates/${code}/pdf`,
};

// --- Stats ----------------------------------------------------------------
export const statsApi = {
  global: () => unwrap(apiClient.get('/stats/global')),
  myCompany: () => unwrap(apiClient.get('/stats/my-company')),
  myCandidate: () => unwrap(apiClient.get('/stats/my-candidate')),
};

// --- Notifications -------------------------------------------------------
export const notificationApi = {
  listMine: () => unwrap(apiClient.get('/notifications/mine')),
  markAllAsRead: () => unwrap(apiClient.patch('/notifications/read-all')),
  markAsRead: (id: string) => unwrap(apiClient.patch(`/notifications/${id}/read`)),
  registerDeviceToken: (token: string, platform?: string) =>
    unwrap(apiClient.post('/notifications/device-token', { token, platform })),
};

// --- Reports (signalements) ---------------------------------------------
export const reportApi = {
  create: (payload: { targetType: 'offer' | 'company'; targetId: string; motif: string }) =>
    unwrap(apiClient.post('/reports', payload)),
};
