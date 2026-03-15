import axiosInstance from "../utils/api";
import { toast } from "react-toastify";

export const timetableApi = {
  // Copy day - Copy timetable from one day to another
  copyDay: async (data: { fromDay: string; toDay: string }) => {
    try {
      const response = await axiosInstance.post("/api/v1/timetable/copy-day", data);
      toast.success("Timetable copied successfully!");
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to copy timetable";
      toast.error(errorMessage);
      
      return { success: false, message: errorMessage };
    }
  },

  // Reset timetable date - Clear all dates for a term
  resetDate: async (term: number) => {
    try {
      const response = await axiosInstance.put(`/api/v1/timetable/reset-date`, { term });
      toast.success("Timetable dates reset successfully!");
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to reset timetable dates";
      toast.error(errorMessage);
      
      return { success: false, message: errorMessage };
    }
  },

  // Note: Backend doesn't provide update endpoint for timetable entries
  // Update functionality should be implemented as delete + create
  updateEntry: async (id: number, data: any) => {
    try {
      // First delete the existing entry
      await axiosInstance.delete(`/api/v1/timetable/${id}`);
      
      // Then create new entry (backend doesn't have PUT endpoint)
      const response = await axiosInstance.post("/api/v1/comman_function/timetable", data);
      toast.success("Timetable entry updated successfully!");
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to update timetable entry";
      toast.error(errorMessage);
      
      return { success: false, message: errorMessage };
    }
  },

  // Delete timetable entry - Delete specific timetable entry
  deleteEntry: async (id: number) => {
    try {
      const response = await axiosInstance.delete(`/api/v1/timetable/${id}`);
      toast.success("Timetable entry deleted successfully!");
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete timetable entry";
      toast.error(errorMessage);
      
      return { success: false, message: errorMessage };
    }
  },

  // Delete timetable by term and section - Clear all entries for specific term and section
  deleteByTermSection: async (term: number, section: string) => {
    try {
      const response = await axiosInstance.delete(`/api/v1/timetable`, { 
        data: { term, section }
      });
      toast.success("Timetable cleared successfully!");
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to clear timetable";
      toast.error(errorMessage);
      
      return { success: false, message: errorMessage };
    }
  },

  // Get all timetable entries
  getAll: async () => {
    try {
      const response = await axiosInstance.get("/api/v1/comman_function/timetable");
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load timetable";
      toast.error(errorMessage);
      
      // Fallback to localStorage if backend is not available
      const STORAGE_KEY = "timetable_entries";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const timetableData = existingData ? JSON.parse(existingData) : [];
      
      toast.warning(`${errorMessage} - Using offline data instead!`);
      
      return { data: timetableData };
    }
  },

  // Get curriculums
  getCurriculums: async () => {
    try {
      const response = await axiosInstance.get("/api/v1/timetable/curriculums");
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load curriculums";
      toast.error(errorMessage);
      
      // Fallback to localStorage
      const STORAGE_KEY = "curriculums";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const curriculums = existingData ? JSON.parse(existingData) : [];
      
      toast.warning(`${errorMessage} - Using offline data instead!`);
      
      return { data: curriculums };
    }
  },

  // Get terms by curriculum
  getTermsByCurriculum: async (crclmId: number) => {
    try {
      const response = await axiosInstance.get(`/api/v1/timetable/curriculums/${crclmId}/terms`);
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load terms";
      toast.error(errorMessage);
      
      // Fallback to localStorage
      const STORAGE_KEY = "curriculum_terms";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const terms = existingData ? JSON.parse(existingData) : [];
      
      toast.warning(`${errorMessage} - Using offline data instead!`);
      
      return { data: terms };
    }
  },

  // Get sections by curriculum and term
  getSectionsByCurriculumTerm: async (crclmId: number, termName: string) => {
    try {
      const response = await axiosInstance.get(`/api/v1/timetable/curriculums/${crclmId}/terms/${termName}/sections`);
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load sections";
      toast.error(errorMessage);
      
      // Fallback to localStorage
      const STORAGE_KEY = "curriculum_term_sections";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const sections = existingData ? JSON.parse(existingData) : [];
      
      toast.warning(`${errorMessage} - Using offline data instead!`);
      
      return { data: sections };
    }
  },

  // Get all timetables
  getTimetables: async (term?: string, section?: string) => {
    try {
      const params: any = {};
      if (term) params.term = term;
      if (section) params.section = section;
      
      const response = await axiosInstance.get("/api/v1/timetable/timetables", { params });
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load timetables";
      toast.error(errorMessage);
      
      // Fallback to localStorage
      const STORAGE_KEY = "all_timetables";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const timetables = existingData ? JSON.parse(existingData) : [];
      
      toast.warning(`${errorMessage} - Using offline data instead!`);
      
      return { data: timetables };
    }
  },

  // Get scheduled classes (for timetable)
  getScheduledClasses: async () => {
    try {
      const response = await axiosInstance.get("/api/v1/timetable/scheduled-classes");
      return response.data;
    } catch (error: any) {
      console.error("Backend API error:", error);
      
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to load scheduled classes";
      toast.error(errorMessage);
      
      // Fallback to localStorage
      const STORAGE_KEY = "scheduled_classes";
      const existingData = localStorage.getItem(STORAGE_KEY);
      const scheduledClasses = existingData ? JSON.parse(existingData) : [];
      
      toast.warning(`${errorMessage} - Using offline data instead!`);
      
      return { data: scheduledClasses };
    }
  }
};
