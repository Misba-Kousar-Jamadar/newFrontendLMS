import axiosInstance from '../utils/api';
import { toast } from 'react-toastify';

// ─── Exported Types (used by AttendanceManager, AttendanceReports, etc.) ───────
export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  checkInTime?: string;
  markedBy: string;
  markedAt?: string;
  notes?: string;
  absentReason?: string;
  section?: string;
  session?: string;
}

export interface AttendanceSummary {
  courseId?: string;
  date?: string;
  totalStudents: number;
  // short names used by EnhancedAttendanceManager
  present: number;
  absent: number;
  late: number;
  excused: number;
  // long names used by AttendanceManager API response
  presentCount?: number;
  absentCount?: number;
  lateCount?: number;
  excusedCount?: number;
  attendancePercentage?: number;
}

export interface AttendanceStats {
  averageAttendance: number;
  totalClasses: number;
  lateArrivals: number;
  absenceRate: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
}

export interface AttendanceFilters {
  date?: string;
  courseId?: string;
  section?: string;
  session?: string;
  startDate?: string;
  endDate?: string;
}

// ──────────────────── New page request type ────────────────────────────────
export interface MarkAttendanceRequest {
  courseId: string;
  date: string;
  section: string;
  session: string;
  curriculum?: string;
  term?: string;
  students: Array<{
    studentId: string;
    present: boolean;
    late: boolean;
    absentReason?: string;
  }>;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const saveToLocalStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (_) { /* ignore quota errors */ }
};

const readFromLocalStorage = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) { return fallback; }
};

// ─── Attendance API ────────────────────────────────────────────────────────────
export const attendanceApi = {

  // Get attendance records (with filters)
  getAttendanceRecords: async (filters?: AttendanceFilters) => {
    try {
      const params = new URLSearchParams();
      if (filters?.date) params.append('date', filters.date);
      if (filters?.courseId) params.append('courseId', filters.courseId);
      if (filters?.section) params.append('section', filters.section);
      if (filters?.session) params.append('session', filters.session);
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);
      const response = await axiosInstance.get(`/api/v1/attendance/records?${params.toString()}`);
      return { success: true, data: response.data, message: 'Loaded' };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load records";
      toast.error(errorMessage);
      const records = readFromLocalStorage<any[]>('attendance_records', []);
      return { success: true, data: records, message: 'Using offline data' };
    }
  },

  // Get attendance records by course and date (used by AttendanceManager)
  getAttendanceByCourseDate: async (courseId: string, date: string) => {
    try {
      const response = await axiosInstance.get(
        `/api/v1/attendance/records?courseId=${courseId}&date=${date}`
      );
      return { success: true, data: response.data as AttendanceRecord[] };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load attendance";
      toast.error(errorMessage);
      const all = readFromLocalStorage<any[]>('attendance_records', []);
      const filtered = all.filter((r: any) => r.courseId === courseId && r.date === date);
      toast.warning(`${errorMessage} - Using offline data instead!`);
      return { success: true, data: filtered as AttendanceRecord[] };
    }
  },

  // Get students for a course and section
  getStudentsForCourse: async (courseId: string, section: string) => {
    try {
      const response = await axiosInstance.get(`/api/v1/attendance/students/${courseId}/${section}`);
      return { success: true, data: response.data, message: 'Students loaded' };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load students";
      toast.error(errorMessage);
      // Fallback mock students
      const mockStudents = [
        { id: '1', rollNumber: `${section}001`, name: 'John Doe', email: 'john@example.com', section },
        { id: '2', rollNumber: `${section}002`, name: 'Jane Smith', email: 'jane@example.com', section },
        { id: '3', rollNumber: `${section}003`, name: 'Mike Johnson', email: 'mike@example.com', section },
        { id: '4', rollNumber: `${section}004`, name: 'Sarah Williams', email: 'sarah@example.com', section },
        { id: '5', rollNumber: `${section}005`, name: 'Tom Brown', email: 'tom@example.com', section },
      ];
      toast.warning(`${errorMessage} - Using offline data instead!`);
      return { success: true, data: mockStudents, message: 'Using offline data' };
    }
  },

  // Mark attendance — accepts EITHER:
  //   (a) MarkAttendanceRequest object  (new AttendanceManagementPage)
  //   (b) Array of AttendanceRecord-like objects  (old AttendanceManager)
  markAttendance: async (attendanceData: MarkAttendanceRequest | any[]): Promise<any> => {
    try {
      const response = await axiosInstance.post('/api/v1/attendance/mark', attendanceData);
      toast.success("Attendance marked successfully!");
      return { success: true, data: response.data, message: 'Attendance marked successfully' };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to mark attendance";
      toast.error(errorMessage);
      // Persist offline
      const records = readFromLocalStorage<any[]>('attendance_records', []);
      const newRecord = {
        id: Date.now().toString(),
        ...(Array.isArray(attendanceData) ? { students: attendanceData } : attendanceData),
        markedAt: new Date().toISOString(),
      };
      records.push(newRecord);
      saveToLocalStorage('attendance_records', records);
      toast.warning(`${errorMessage} - Saved locally instead!`);
      return { success: true, data: newRecord, message: 'Saved locally' };
    }
  },

  // Save attendance (used by EnhancedAttendanceManager)
  saveAttendance: async (data: { courseId: string; date: string; records: any[]; [key: string]: any }): Promise<any> => {
    try {
      const response = await axiosInstance.post('/api/v1/attendance/save', data);
      toast.success("Attendance saved successfully!");
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to save attendance";
      toast.error(errorMessage);
      // Persist offline
      const records = readFromLocalStorage<any[]>('attendance_records', []);
      const newRecord = { id: Date.now().toString(), ...data, savedAt: new Date().toISOString() };
      records.push(newRecord);
      saveToLocalStorage('attendance_records', records);
      toast.warning(`${errorMessage} - Saved locally instead!`);
      return { success: true, data: newRecord, message: 'Saved locally' };
    }
  },

  // Update an existing attendance record
  updateAttendance: async (recordId: string, attendanceData: Partial<AttendanceRecord>): Promise<any> => {
    try {
      const response = await axiosInstance.put(`/api/v1/attendance/${recordId}`, attendanceData);
      toast.success("Attendance updated successfully!");
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to update attendance";
      toast.error(errorMessage);
      const records = readFromLocalStorage<any[]>('attendance_records', []);
      const updated = records.map((r: any) => r.id === recordId ? { ...r, ...attendanceData } : r);
      saveToLocalStorage('attendance_records', updated);
      toast.warning(`${errorMessage} - Updated locally instead!`);
      return { success: true, data: { id: recordId, ...attendanceData } };
    }
  },

  // Delete an attendance record
  deleteAttendance: async (recordId: string): Promise<any> => {
    try {
      const response = await axiosInstance.delete(`/api/v1/attendance/${recordId}`);
      toast.success("Attendance deleted successfully!");
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete attendance";
      toast.error(errorMessage);
      const records = readFromLocalStorage<any[]>('attendance_records', []);
      const filtered = records.filter((r: any) => r.id !== recordId);
      saveToLocalStorage('attendance_records', filtered);
      toast.warning(`${errorMessage} - Deleted locally instead!`);
      return { success: true, data: { id: recordId } };
    }
  },

  // Get attendance report (used by AttendanceManager / AttendanceReports)
  getAttendanceReport: async (courseId: string, startDate: string, endDate: string): Promise<any> => {
    try {
      const response = await axiosInstance.get(
        `/api/v1/attendance/report?courseId=${courseId}&startDate=${startDate}&endDate=${endDate}`
      );
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load report";
      toast.error(errorMessage);
      const records = readFromLocalStorage<any[]>('attendance_records', []);
      const filtered = records.filter((r: any) =>
        r.courseId === courseId &&
        (!startDate || r.date >= startDate) &&
        (!endDate || r.date <= endDate)
      );
      toast.warning(`${errorMessage} - Using offline data instead!`);
      return { success: true, data: filtered };
    }
  },

  // Get attendance summary for a date range (used by AttendanceManager)
  getAttendanceSummary: async (courseId: string, startDate?: string, endDate?: string): Promise<any> => {
    try {
      const params = new URLSearchParams({ courseId });
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      const response = await axiosInstance.get(`/api/v1/attendance/summary?${params.toString()}`);
      return { success: true, data: response.data as AttendanceSummary };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load summary";
      toast.error(errorMessage);
      const mockSummary: AttendanceSummary = {
        courseId,
        date: startDate || new Date().toISOString().split('T')[0],
        totalStudents: 0,
        present: 0, absent: 0, late: 0, excused: 0,
        presentCount: 0, absentCount: 0, lateCount: 0,
        excusedCount: 0, attendancePercentage: 0,
      };
      return { success: true, data: mockSummary };
    }
  },

  // Export attendance to CSV/Excel
  exportAttendance: async (filters: AttendanceFilters & { format?: string }): Promise<any> => {
    try {
      const response = await axiosInstance.post('/api/v1/attendance/export', filters, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data as any]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Attendance exported successfully!");
      return { success: true };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to export attendance";
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  },

  // Import attendance from uploaded file
  importAttendance: async (file: File): Promise<any> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await axiosInstance.post('/api/v1/attendance/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success("Attendance imported successfully!");
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to import attendance";
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  },

  // Get attendance statistics
  getAttendanceStatistics: async (filters?: AttendanceFilters): Promise<any> => {
    try {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);
      if (filters?.courseId) params.append('courseId', filters.courseId);
      if (filters?.section) params.append('section', filters.section);
      const response = await axiosInstance.get(`/api/v1/attendance/statistics?${params.toString()}`);
      return { success: true, data: response.data as AttendanceStats };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load statistics";
      toast.error(errorMessage);
      const mockStats: AttendanceStats = {
        averageAttendance: 85, totalClasses: 1234, lateArrivals: 12,
        absenceRate: 3, presentCount: 1049, absentCount: 37, lateCount: 148
      };
      toast.warning(`${errorMessage} - Using offline data instead!`);
      return { success: true, data: mockStats };
    }
  },

  // Bulk mark attendance
  bulkMarkAttendance: async (data: {
    date: string; courseId: string; section: string;
    session: string; studentIds: string[]; status: 'present' | 'absent' | 'late';
  }): Promise<any> => {
    try {
      const response = await axiosInstance.post('/api/v1/attendance/bulk-mark', data);
      toast.success(`Students marked as ${data.status} successfully!`);
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to bulk mark attendance";
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  },
};

export default attendanceApi;
