import axiosInstance from "../utils/api";
import { toast } from "react-toastify";

export interface CopyDayRequest {
  sourceDate: string;
  targetDate: string;
  curriculumId?: number;
  termId?: number;
  sectionId?: number;
}

export interface TimetableResponse {
  success: boolean;
  data?: any;
  message?: string;
}

export interface ApiError {
  message: string;
  status?: number;
  details?: any;
}

class TimetableApi {
  /**
   * Copy scheduled classes from one day to another
   */
  async copyDay(request: CopyDayRequest): Promise<TimetableResponse> {
    try {
      const response = await axiosInstance.post('/api/v1/timetable/copy-day', request);
      
      toast.success('Classes copied successfully!');
      return {
        success: true,
        data: response.data,
        message: 'Classes copied successfully'
      };
    } catch (error: any) {
      const errorMessage = this.handleError(error, 'Failed to copy classes');
      toast.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Reset timetable dates for a specific timetable
   */
  async resetTimetableDates(semTimeTableId: number): Promise<TimetableResponse> {
    try {
      const response = await axiosInstance.patch(`/api/v1/timetable/${semTimeTableId}/reset-dates`);
      
      toast.success('Timetable dates reset successfully!');
      return {
        success: true,
        data: response.data,
        message: 'Timetable dates reset successfully'
      };
    } catch (error: any) {
      const errorMessage = this.handleError(error, 'Failed to reset timetable dates');
      toast.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Delete a timetable
   */
  async deleteTimetable(semTimeTableId: number): Promise<TimetableResponse> {
    try {
      const response = await axiosInstance.delete(`/api/v1/timetable/${semTimeTableId}`);
      
      toast.success('Timetable deleted successfully!');
      return {
        success: true,
        data: response.data,
        message: 'Timetable deleted successfully'
      };
    } catch (error: any) {
      const errorMessage = this.handleError(error, 'Failed to delete timetable');
      toast.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Get timetables list
   */
  async getTimetables(params?: {
    curriculumId?: number;
    termId?: number;
    sectionId?: number;
  }): Promise<TimetableResponse> {
    try {
      const response = await axiosInstance.get('/api/v1/timetable/timetables', { params });
      
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      const errorMessage = this.handleError(error, 'Failed to fetch timetables');
      toast.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Get scheduled classes
   */
  async getScheduledClasses(params?: {
    curriculumId?: number;
    termId?: number;
    sectionId?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<TimetableResponse> {
    try {
      const response = await axiosInstance.get('/api/v1/timetable/scheduled-classes', { params });
      
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      const errorMessage = this.handleError(error, 'Failed to fetch scheduled classes');
      toast.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Update a scheduled class
   */
  async updateScheduledClass(classId: number, data: any): Promise<TimetableResponse> {
    try {
      const response = await axiosInstance.put(`/api/v1/timetable/scheduled-classes/${classId}`, data);
      
      toast.success('Class updated successfully!');
      return {
        success: true,
        data: response.data,
        message: 'Class updated successfully'
      };
    } catch (error: any) {
      const errorMessage = this.handleError(error, 'Failed to update class');
      toast.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Delete a scheduled class
   */
  async deleteScheduledClass(classId: number): Promise<TimetableResponse> {
    try {
      const response = await axiosInstance.delete(`/api/v1/timetable/scheduled-classes/${classId}`);
      
      toast.success('Class deleted successfully!');
      return {
        success: true,
        data: response.data,
        message: 'Class deleted successfully'
      };
    } catch (error: any) {
      const errorMessage = this.handleError(error, 'Failed to delete class');
      toast.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Sync date ranges for timetable
   */
  async syncDateRange(semTimeTableId: number, data: {
    startDate: string;
    endDate: string;
  }): Promise<TimetableResponse> {
    try {
      const response = await axiosInstance.patch(`/api/v1/timetable/${semTimeTableId}/sync-range`, data);
      
      toast.success('Date range synced successfully!');
      return {
        success: true,
        data: response.data,
        message: 'Date range synced successfully'
      };
    } catch (error: any) {
      const errorMessage = this.handleError(error, 'Failed to sync date range');
      toast.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Export timetable as PDF
   */
  async exportTimetablePdf(params?: {
    semTimeTableId?: number;
    curriculumId?: number;
    termId?: number;
    sectionId?: number;
  }): Promise<TimetableResponse> {
    try {
      const response = await axiosInstance.get('/api/v1/comman_function/timetable/export-pdf', {
        params,
        responseType: 'blob'
      });
      
      // Create download link
      const blob = new Blob([response.data as BlobPart], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `timetable_${new Date().getTime()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Timetable exported successfully!');
      return {
        success: true,
        message: 'Timetable exported successfully'
      };
    } catch (error: any) {
      const errorMessage = this.handleError(error, 'Failed to export timetable');
      toast.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Handle API errors and return appropriate error messages
   */
  private handleError(error: any, defaultMessage: string): string {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      switch (status) {
        case 400:
          return data?.message || data?.detail || 'Bad request. Please check your input.';
        case 401:
          return 'Authentication required. Please login again.';
        case 403:
          return 'You do not have permission to perform this action.';
        case 404:
          return 'The requested resource was not found.';
        case 409:
          return data?.message || data?.detail || 'Conflict with existing data.';
        case 422:
          // Validation errors
          if (data?.detail && Array.isArray(data.detail)) {
            return data.detail.map((err: any) => err.msg || err.message).join(', ');
          }
          return data?.message || data?.detail || 'Validation error.';
        case 500:
          return 'Server error. Please try again later.';
        default:
          return data?.message || data?.detail || defaultMessage;
      }
    } else if (error.request) {
      // Network error
      return 'Network error. Please check your connection and try again.';
    } else {
      // Other errors
      return error.message || defaultMessage;
    }
  }
}

export const timetableApi = new TimetableApi();
export default timetableApi;
