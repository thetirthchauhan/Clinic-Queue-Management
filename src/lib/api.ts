import axios from "axios";
import Cookies from "js-cookie";

const API_BASE = "https://cmsback.sampaarsh.cloud";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      Cookies.remove("token");
      Cookies.remove("user");
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

// auth
export const login = (email: string, password: string) =>
  api.post("/auth/login", { email, password });

// appointments (patient)
export const bookAppointment = (appointmentDate: string, timeSlot: string) =>
  api.post("/appointments", { appointmentDate, timeSlot });

export const getMyAppointments = () => api.get("/appointments/my");

export const getAppointmentDetails = (id: number) =>
  api.get(`/appointments/${id}`);

// queue (receptionist)
export const getDailyQueue = (date: string) =>
  api.get("/queue", { params: { date } });

export const updateQueueStatus = (id: number, status: string) =>
  api.patch(`/queue/${id}`, { status });

// doctor
export const getDoctorQueue = () => api.get("/doctor/queue");

// prescriptions
export const getMyPrescriptions = () => api.get("/prescriptions/my");

export const addPrescription = (
  appointmentId: number,
  data: {
    medicines: { name: string; dosage: string; duration: string }[];
    notes?: string;
  }
) => api.post(`/prescriptions/${appointmentId}`, data);

// reports
export const getMyReports = () => api.get("/reports/my");

export const addReport = (
  appointmentId: number,
  data: { diagnosis: string; testRecommended?: string; remarks?: string }
) => api.post(`/reports/${appointmentId}`, data);

// admin
export const getClinicInfo = () => api.get("/admin/clinic");

export const getUsers = () => api.get("/admin/users");

export const createUser = (userData: {
  name: string;
  email: string;
  password: string;
  role: string;
  phone?: string;
}) => api.post("/admin/users", userData);

export default api;
