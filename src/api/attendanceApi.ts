import axiosInstance from '../utils/api';
import { toast } from 'react-toastify';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Student {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  section: string;
  present: boolean;
  late: boolean;
  absentReason?: string;
}

interface AttendanceRecord {
  id: string;
  date: string;
  courseId: string;
  courseName: string;
  section: string;
  session: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  markedBy: string;
  markedAt: string;
}

interface Course {
  id: string;
  name: string;
  code: string;
  section: string;
  time: string;
  room: string;
}

interface MarkAttendanceRequest {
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

interface AttendanceFilters {
  date?: string;
  courseId?: string;
  section?: string;
  session?: string;
  startDate?: string;
  endDate?: string;
}

// ─── Attendance API Functions ─────────────────────────────────────────────────────
export const attendanceApi = {
  // Get attendance records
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
      return {
        success: true,
        data: response.data,
        message: 'Attendance records loaded successfully'
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load attendance records";
      toast.error(errorMessage);
      
      // Fallback to localStorage
      const STORAGE_KEY = "attendance_records";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const records = existingData ? JSON.parse(existingData) : [];
      
      // Filter records based on criteria
      let filteredRecords = records;
      if (filters?.date) {
        filteredRecords = filteredRecords.filter((record: any) => record.date === filters.date);
      }
      if (filters?.courseId) {
        filteredRecords = filteredRecords.filter((record: any) => record.courseId === filters.courseId);
      }
      if (filters?.section) {
        filteredRecords = filteredRecords.filter((record: any) => record.section === filters.section);
      }
      if (filters?.session) {
        filteredRecords = filteredRecords.filter((record: any) => record.session === filters.session);
      }
      
      toast.warning(`${errorMessage} - Using offline data instead!`);
      
      return {
        success: true,
        data: filteredRecords,
        message: 'Using offline data'
      };
    }
  },

  // Get students for a course and section
  getStudentsForCourse: async (courseId: string, section: string) => {
    try {
      const response = await axiosInstance.get(`/api/v1/attendance/students/${courseId}/${section}`);
      return {
        success: true,
        data: response.data,
        message: 'Students loaded successfully'
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load students";
      toast.error(errorMessage);
      
      // Fallback to mock data
      const mockStudents: Student[] = [
        { id: '1', rollNumber: 'CS2021001', name: 'John Doe', email: 'john@example.com', section: section, present: false, late: false },
        { id: '2', rollNumber: 'CS2021002', name: 'Jane Smith', email: 'jane@example.com', section: section, present: false, late: false },
        { id: '3', rollNumber: 'CS2021003', name: 'Mike Johnson', email: 'mike@example.com', section: section, present: false, late: false },
        { id: '4', rollNumber: 'CS2021004', name: 'Sarah Williams', email: 'sarah@example.com', section: section, present: false, late: false },
        { id: '5', rollNumber: 'CS2021005', name: 'Tom Brown', email: 'tom@example.com', section: section, present: false, late: false },
      ];
      
      toast.warning(`${errorMessage} - Using offline data instead!`);
      
      return {
        success: true,
        data: mockStudents,
        message: 'Using offline data'
      };
    }
  },

  // Mark attendance
  markAttendance: async (attendanceData: MarkAttendanceRequest) => {
    try {
      const response = await axiosInstance.post('/api/v1/attendance/mark', attendanceData);
      toast.success("Attendance marked successfully!");
      return {
        success: true,
        data: response.data,
        message: 'Attendance marked successfully'
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to mark attendance";
      toast.error(errorMessage);
      
      // Fallback to localStorage
      const STORAGE_KEY = "attendance_records";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const records = existingData ? JSON.parse(existingData) : [];
      
      const newRecord = {
        id: Date.now().toString(),
        courseId: attendanceData.courseId,
        date: attendanceData.date,
        section: attendanceData.section,
        session: attendanceData.session,
        markedAt: new Date().toISOString(),
        markedBy: 'Current User',
        students: attendanceData.students,
        totalStudents: attendanceData.students.length,
        presentCount: attendanceData.students.filter(s => s.present).length,
        absentCount: attendanceData.students.filter(s => !s.present).length,
        lateCount: attendanceData.students.filter(s => s.late).length
      };
      
      records.push(newRecord);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      
      toast.warning(`${errorMessage} - Saved locally instead!`);
      
      return {
        success: true,
        data: newRecord,
        message: 'Attendance saved locally'
      };
    }
  },

  // Update attendance record
  updateAttendance: async (recordId: string, attendanceData: Partial<AttendanceRecord>) => {
    try {
      const response = await axiosInstance.put(`/api/v1/attendance/${recordId}`, attendanceData);
      toast.success("Attendance updated successfully!");
      return {
        success: true,
        data: response.data,
        message: 'Attendance updated successfully'
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to update attendance";
      toast.error(errorMessage);
      
      // Fallback to localStorage
      const STORAGE_KEY = "attendance_records";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const records = existingData ? JSON.parse(existingData) : [];
      
      const updatedRecords = records.map((record: any) => 
        record.id === recordId ? { ...record, ...attendanceData } : record
      );
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
      
      toast.warning(`${errorMessage} - Updated locally instead!`);
      
      return {
        success: true,
        data: { id: recordId, ...attendanceData },
        message: 'Attendance updated locally'
      };
    }
  },

  // Delete attendance record
  deleteAttendance: async (recordId: string) => {
    try {
      const response = await axiosInstance.delete(`/api/v1/attendance/${recordId}`);
      toast.success("Attendance deleted successfully!");
      return {
        success: true,
        data: response.data,
        message: 'Attendance deleted successfully'
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete attendance";
      toast.error(errorMessage);
      
      // Fallback to localStorage
      const STORAGE_KEY = "attendance_records";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const records = existingData ? JSON.parse(existingData) : [];
      
      const updatedRecords = records.filter((record: any) => record.id !== recordId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
      
      toast.warning(`${errorMessage} - Deleted locally instead!`);
      
      return {
        success: true,
        data: { id: recordId },
        message: 'Attendance deleted locally'
      };
    }
  },

  // Export attendance to CSV
  exportAttendance: async (filters: AttendanceFilters) => {
    try {
      const response = await axiosInstance.post('/api/v1/attendance/export', filters, {
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success("Attendance exported successfully!");
      return {
        success: true,
        data: response.data,
        message: 'Attendance exported successfully'
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to export attendance";
      toast.error(errorMessage);
      
      return {
        success: false,
        message: errorMessage
      };
    }
  },

  // Import attendance from file
  importAttendance: async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axiosInstance.post('/api/v1/attendance/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      toast.success("Attendance imported successfully!");
      return {
        success: true,
        data: response.data,
        message: 'Attendance imported successfully'
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to import attendance";
      toast.error(errorMessage);
      
      return {
        success: false,
        message: errorMessage
      };
    }
  },

  // Get attendance statistics
  getAttendanceStatistics: async (filters?: AttendanceFilters) => {
    try {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);
      if (filters?.courseId) params.append('courseId', filters.courseId);
      if (filters?.section) params.append('section', filters.section);

      const response = await axiosInstance.get(`/api/v1/attendance/statistics?${params.toString()}`);
      return {
        success: true,
        data: response.data,
        message: 'Statistics loaded successfully'
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load statistics";
      toast.error(errorMessage);
      
      // Fallback to mock statistics
      const mockStats = {
        averageAttendance: 85,
        totalClasses: 1234,
        lateArrivals: 12,
        absenceRate: 3,
        presentCount: 1049,
        absentCount: 37,
        lateCount: 148
      };
      
      toast.warning(`${errorMessage} - Using offline data instead!`);
      
      return {
        success: true,
        data: mockStats,
        message: 'Using offline statistics'
      };
    }
  },

  // Get attendance summary for a specific date
  getAttendanceSummary: async (date: string, courseId?: string, section?: string) => {
    try {
      const params = new URLSearchParams();
      if (courseId) params.append('courseId', courseId);
      if (section) params.append('section', section);

      const response = await axiosInstance.get(`/api/v1/attendance/summary/${date}?${params.toString()}`);
      return {
        success: true,
        data: response.data,
        message: 'Attendance summary loaded successfully'
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load attendance summary";
      toast.error(errorMessage);
      
      return {
        success: false,
        message: errorMessage
      };
    }
  },

  // Mark multiple students as present/absent
  bulkMarkAttendance: async (attendanceData: {
    date: string;
    courseId: string;
    section: string;
    session: string;
    studentIds: string[];
    status: 'present' | 'absent' | 'late';
  }) => {
    try {
      const response = await axiosInstance.post('/api/v1/attendance/bulk-mark', attendanceData);
      toast.success(`Students marked as ${attendanceData.status} successfully!`);
      return {
        success: true,
        data: response.data,
        message: `Students marked as ${attendanceData.status} successfully`
      };
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to bulk mark attendance";
      toast.error(errorMessage);
      
      return {
        success: false,
        message: errorMessage
      };
    }
  }
};

export default attendanceApi;
