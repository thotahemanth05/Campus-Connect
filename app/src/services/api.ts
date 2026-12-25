import axios from 'axios';

// ==========================
// API TYPES
// ==========================

interface PaginationParams {
  page?: number;
  limit?: number;
}

interface StudentSignupData {
  name: string;
  email: string;
  password: string;
  rollNo?: string;
  department?: string;
  section?: string;
  currentYear?: number | string;
  phone?: string;
}

interface FacultySignupData {
  name: string;
  email: string;
  password: string;
  department?: string;
  designation?: string;
  employeeId?: string;
  phone?: string;
}

interface ClubData {
  name?: string;
  description?: string;
  category?: string;
  facultyId?: string;
  logo?: string | null;
  socialLinks?: Record<string, string>;
}

interface EventData {
  title?: string;
  description?: string;
  shortDescription?: string;
  clubId?: string;
  eventDate?: string;
  eventEndDate?: string;
  venue?: string;
  registrationStart?: string;
  registrationEnd?: string;
  isPaid?: boolean;
  price?: number;
  maxCapacity?: number | null;
  category?: string;
  tags?: string[];
  bannerImage?: string | null;
}

interface EventQueryParams extends PaginationParams {
  status?: string;
  category?: string;
  clubId?: string;
  search?: string;
  upcoming?: string | boolean;
  ongoing?: string | boolean;
  past?: string | boolean;
}

interface RegistrationQueryParams extends PaginationParams {
  status?: string;
  paymentStatus?: string;
  department?: string;
  year?: number | string;
  section?: string;
  search?: string;
  attended?: boolean | string;
  eventId?: string;
}

interface StudentQueryParams extends PaginationParams {
  department?: string;
  year?: number | string;
  currentYear?: number | string;
  section?: string;
  search?: string;
  status?: string;
}

interface ProfileData {
  name?: string;
  email?: string;
  phone?: string;
  department?: string;
  section?: string;
  currentYear?: number | string;
  designation?: string;
  profileImage?: string | null;
}

// ==========================
// API CONFIGURATION
// ==========================

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==========================
// REQUEST INTERCEPTOR
// ==========================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================
// RESPONSE INTERCEPTOR
// ==========================

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      if (error.response?.data?.code === 'TOKEN_EXPIRED') {
        try {
          const refreshToken = localStorage.getItem('refreshToken');

          if (!refreshToken) {
            throw new Error('No refresh token found');
          }

          const response = await axios.post(
            `${API_BASE_URL}/auth/refresh`,
            { refreshToken }
          );

          const {
            accessToken,
            refreshToken: newRefreshToken,
          } = response.data;

          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          api.defaults.headers.common[
            'Authorization'
          ] = `Bearer ${accessToken}`;

          originalRequest.headers[
            'Authorization'
          ] = `Bearer ${accessToken}`;

          return api(originalRequest);

        } catch (refreshError) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');

          delete api.defaults.headers.common['Authorization'];

          window.location.href = '/login';

          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error);
  }
);

// ==========================
// AUTH API
// ==========================

export const authAPI = {
  login: async (credentials: {
    email: string;
    password: string;
  }) => {
    const response = await api.post('/auth/login', credentials);

    const { accessToken, refreshToken, user } = response.data;

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);

    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }

    return response;
  },

  signupStudent: (data: StudentSignupData) =>
    api.post('/auth/signup-student', data),

  signupFaculty: (data: FacultySignupData) =>
    api.post('/auth/signup-faculty', data),

  verifyOTP: (userId: string, otp: string) =>
    api.post('/auth/verify-otp', { userId, otp }),

  resendOTP: (userId: string) =>
    api.post('/auth/resend-otp', { userId }),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (data: {
    email: string;
    otp: string;
    newPassword: string;
  }) =>
    api.post('/auth/reset-password', data),

  logout: async () => {
    try {
      return await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');

      delete api.defaults.headers.common['Authorization'];
    }
  },

  me: () =>
    api.get('/auth/me'),
};

// ==========================
// ADMIN API
// ==========================

export const adminAPI = {
  getDashboard: () =>
    api.get('/admin/dashboard'),

  getPendingUsers: (params?: {
    role?: string;
    page?: number;
    limit?: number;
  }) =>
    api.get('/admin/pending-users', { params }),

  approveUser: (
    userId: string,
    status: 'approved' | 'rejected',
    reason?: string
  ) =>
    api.patch(`/admin/approve-user/${userId}`, {
      status,
      reason,
    }),

  getUsers: (params?: {
    role?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) =>
    api.get('/admin/users', { params }),

  createClub: (data: ClubData) =>
    api.post('/admin/clubs', data),

  getClubs: () =>
    api.get('/admin/clubs'),

  updateClub: (clubId: string, data: ClubData) =>
    api.put(`/admin/clubs/${clubId}`, data),

  assignCoordinators: (
    clubId: string,
    studentIds: string[]
  ) =>
    api.post(`/admin/clubs/${clubId}/coordinators`, {
      studentIds,
    }),

  removeCoordinator: (
    clubId: string,
    coordinatorId: string
  ) =>
    api.delete(
      `/admin/clubs/${clubId}/coordinators/${coordinatorId}`
    ),

  getPendingEvents: () =>
    api.get('/admin/pending-events'),

  approveEvent: (
    eventId: string,
    status: 'approved' | 'rejected',
    reason?: string
  ) =>
    api.patch(`/admin/approve-event/${eventId}`, {
      status,
      reason,
    }),

  getAuditLogs: (params?: {
    action?: string;
    page?: number;
    limit?: number;
  }) =>
    api.get('/admin/audit-logs', { params }),
};

// ==========================
// EVENTS API
// ==========================

export const eventsAPI = {
  getEvents: (params?: EventQueryParams) =>
    api.get('/events', { params }),

  getMyEvents: () =>
    api.get('/events/my-events'),

  getEvent: (eventId: string) =>
    api.get(`/events/${eventId}`),

  createEvent: (data: EventData) =>
    api.post('/events', data),

  updateEvent: (eventId: string, data: EventData) =>
    api.put(`/events/${eventId}`, data),

  deleteEvent: (eventId: string) =>
    api.delete(`/events/${eventId}`),

  getEventRegistrations: (
    eventId: string,
    params?: RegistrationQueryParams
  ) =>
    api.get(`/events/${eventId}/registrations`, { params }),
};

// ==========================
// REGISTRATIONS API
// ==========================

export const registrationsAPI = {
  register: (eventId: string) =>
    api.post(`/registrations/events/${eventId}/register`),

  getMyRegistrations: (params?: RegistrationQueryParams) =>
    api.get('/registrations/my-registrations', { params }),

  getTicket: (registrationId: string) =>
    api.get(`/registrations/${registrationId}/ticket`),

  cancelRegistration: (registrationId: string) =>
    api.delete(`/registrations/${registrationId}`),

  verifyPayment: (data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) =>
    api.post('/payments/verify', data),
};

// ==========================
// PAYMENTS API
// ==========================

export const paymentsAPI = {
  processDemoPayment: (data: {
    orderId: string;
    outcome: 'success' | 'failure';
  }) =>
    api.post('/payments/demo', data),

  verifyPayment: (data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) =>
    api.post('/payments/verify', data),

  getMyPayments: () =>
    api.get('/payments/my-payments'),
};

// ==========================
// REVIEWS API
// ==========================

export const reviewsAPI = {
  createReview: (
    eventId: string,
    data: {
      rating: number;
      comment?: string;
    }
  ) =>
    api.post(`/reviews/events/${eventId}`, data),

  getEventReviews: (
    eventId: string,
    params?: PaginationParams
  ) =>
    api.get(`/reviews/events/${eventId}`, { params }),

  getMyReviews: () =>
    api.get('/reviews/my-reviews'),

  deleteReview: (reviewId: string) =>
    api.delete(`/reviews/${reviewId}`),
};

// ==========================
// COORDINATOR API
// ==========================

export const coordinatorAPI = {
  getEvents: (params?: EventQueryParams) =>
    api.get('/coordinator/events', { params }),

  getEventRegistrations: (
    eventId: string,
    params?: RegistrationQueryParams
  ) =>
    api.get(
      `/coordinator/events/${eventId}/registrations`,
      { params }
    ),

  markAttendance: (
    registrationId: string,
    attended: boolean
  ) =>
    api.post(
      `/coordinator/registrations/${registrationId}/attendance`,
      { attended }
    ),

  verifyTicket: (ticketId: string) =>
    api.post('/coordinator/verify-ticket', { ticketId }),

  exportRegistrations: (
    eventId: string,
    params?: RegistrationQueryParams
  ) =>
    api.get(
      `/coordinator/export-registrations/${eventId}`,
      {
        params,
        responseType: 'blob',
      }
    ),
};

// ==========================
// CLUBS API
// ==========================

export const clubsAPI = {
  getClubs: () =>
    api.get('/clubs'),

  getClub: (clubId: string) =>
    api.get(`/clubs/${clubId}`),

  getClubEvents: (
    clubId: string,
    params?: EventQueryParams
  ) =>
    api.get(`/clubs/${clubId}/events`, { params }),
};

// ==========================
// USERS API
// ==========================

export const usersAPI = {
  getProfile: () =>
    api.get('/users/profile'),

  updateProfile: (data: ProfileData) =>
    api.put('/users/profile', data),

  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
  }) =>
    api.put('/users/change-password', data),

  getFaculty: () =>
    api.get('/users/faculty'),

  getStudents: (params?: StudentQueryParams) =>
    api.get('/users/students', { params }),
};

export default api;