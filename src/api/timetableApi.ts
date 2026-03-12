import axiosInstance from "../utils/api";
import { toast } from "react-toastify";

export const timetableApi = {
    /**
     * Copy all class slots from one day to another for a specific configuration.
     */
    copyDay: async (data: {
        source_date: string;
        target_date: string;
        section: string;
    }) => {
        try {
            const response = await axiosInstance.post("/api/v1/timetable/copy-day", null, {
                params: {
                    source_date: data.source_date,
                    target_date: data.target_date,
                    section: data.section
                }
            });
            toast.success(response.data?.message || `Successfully copied classes from ${data.source_date} to ${data.target_date}`);
            return { success: true, data: response.data };
        } catch (error: any) {
            console.error("Timetable API Error (copyDay):", error);
            const msg = error.response?.data?.detail || error.response?.data?.message || "Failed to copy day classes.";
            toast.error(msg);
            return { success: false, error: msg };
        }
    },

    /**
     * Fetch all timetables.
     */
    getTimetables: async (term: string, section: string) => {
        try {
            const response = await axiosInstance.get("/api/v1/timetable/timetables", {
                params: { term, section }
            });
            return { success: true, data: response.data };
        } catch (error: any) {
            const msg = error.response?.data?.detail || error.response?.data?.message || "Failed to fetch timetables.";
            toast.error(msg);
            return { success: false, error: msg };
        }
    },

    /**
     * Clear all manual adjustments or specific timetable data for a given date.
     */
    resetDate: async (sem_time_table_id: number) => {
        try {
            const response = await axiosInstance.patch(`/api/v1/timetable/${sem_time_table_id}/reset-dates`);
            toast.info(response.data?.message || `Timetable reset successfully`);
            return { success: true, data: response.data };
        } catch (error: any) {
            const msg = error.response?.data?.detail || error.response?.data?.message || "Failed to reset timetable date.";
            toast.error(msg);
            return { success: false, error: msg };
        }
    },

    /**
     * Delete the entire timetable for a specific department/semester/section.
     */
    deleteTimetable: async (sem_time_table_id: number) => {
        try {
            const response = await axiosInstance.delete(`/api/v1/timetable/${sem_time_table_id}`);
            toast.success(response.data?.message || "Timetable deleted successfully.");
            return { success: true, data: response.data };
        } catch (error: any) {
            const msg = error.response?.data?.detail || error.response?.data?.message || "Failed to delete timetable.";
            toast.error(msg);
            return { success: false, error: msg };
        }
    }
};
