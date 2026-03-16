import axiosInstance from "../utils/api";
import { scheduledClasses as mockScheduledClasses } from "../modules/scheduleClass/mockData";
import { toast } from "react-toastify";
import {
  getCourseNameById,
  getSectionNameById,
  getTopicNameById
} from "../constants/scheduleConstants";

const STORAGE_KEY = "scheduled_classes";

/**
 * Normalizes a string and removes all special characters and extra spaces.
 * Ensures that "Room 101" and "Room-101" or "Room 101 " are treated identical.
 */
const normalize = (val: any) => {
  if (val === null || val === undefined) return "";
  return String(val).toLowerCase().replace(/[^a-z0-9]/g, "").trim();
};

/**
 * Standardizes a class object for comparison.
 * Maps IDs to canonical names and normalizes all fields to prevent subtle duplicates.
 */
const getComparisonKey = (item: any) => {
  const date = normalize(item.date || item.classDate);
  const day = normalize(item.day);
  const startTime = item.startTime || "";
  const endTime = item.endTime || "";
  const time = normalize(item.time || (startTime && endTime ? `${startTime}-${endTime}` : ""));

  // Resolve canonical names from IDs or fallback to raw names
  const course = normalize(item.course || (item.courseId ? getCourseNameById(Number(item.courseId)) : ""));
  const section = normalize(item.section || (item.sectionId ? getSectionNameById(Number(item.sectionId)) : ""));
  const topic = normalize(item.topic || (item.topicId ? getTopicNameById(Number(item.topicId)) : ""));
  const location = normalize(item.location);

  return `${date}|${day}|${time}|${course}|${section}|${topic}|${location}`;
};

/**
 * Deduplicates an array of class objects based on their content fingerprint.
 */
const deduplicateData = (data: any[]) => {
  const uniqueMap = new Map();
  (Array.isArray(data) ? data : []).forEach((item: any) => {
    const key = getComparisonKey(item);
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, item);
    }
  });
  return Array.from(uniqueMap.values());
};

export const scheduleClassApi = {
  saveSchedule: async (data: any) => {
    try {
      const response = await axiosInstance.post("/api/v1/comman_function/schedule-class", data);
      toast.success("Class scheduled successfully!");
      return { success: true, data: response.data };
    } catch (error: any) {
      const existingData = localStorage.getItem(STORAGE_KEY);
      const scheduledClasses = existingData ? JSON.parse(existingData) : [...mockScheduledClasses];

      const newKey = getComparisonKey(data);
      const isDuplicate = scheduledClasses.some((cls: any) => getComparisonKey(cls) === newKey);

      if (isDuplicate) {
        return { success: true, data: data, isDuplicate: true };
      }

      const newClass = {
        ...data,
        id: String(data.id || Date.now()),
        date: data.date || data.classDate,
        time: data.time || (data.startTime && data.endTime ? `${data.startTime} - ${data.endTime}` : null),
        createdAt: new Date().toISOString()
      };

      const updatedList = deduplicateData([...scheduledClasses, newClass]);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));

      return { success: true, data: newClass, allData: updatedList };
    }
  },

  getAll: async () => {
    try {
      const response = await axiosInstance.get("/api/v1/timetable/scheduled-classes");
      const backendData = Array.isArray(response.data) ? response.data : [];

      if (backendData.length > 0) {
        const processedData = deduplicateData(backendData);
        return { success: true, data: processedData };
      }

      // Backend returned empty — fall back to localStorage or mock data
      const existingData = localStorage.getItem(STORAGE_KEY);
      let dataFiltered = [];
      if (existingData) {
        dataFiltered = JSON.parse(existingData);
      } else {
        dataFiltered = [...mockScheduledClasses];
      }

      const cleanedData = deduplicateData(dataFiltered);
      return { success: true, data: cleanedData };
    } catch (error: any) {
      const existingData = localStorage.getItem(STORAGE_KEY);
      let data = existingData ? JSON.parse(existingData) : [...mockScheduledClasses];

      const cleanedData = deduplicateData(data);
      return { success: true, data: cleanedData };
    }
  },

  delete: async (target: any) => {
    try {
      await axiosInstance.delete(`/api/v1/schedule-class/delete/${target}`);
      return { success: true };
    } catch (error: any) {
      const existingData = localStorage.getItem(STORAGE_KEY);
      const scheduledClasses = existingData ? JSON.parse(existingData) : [...mockScheduledClasses];

      const targetStr = String(target).toLowerCase();

      const filtered = scheduledClasses.filter((cls: any) => {
        const itemKey = getComparisonKey(cls);
        const itemId = String(cls.id).toLowerCase();
        return itemId !== targetStr && itemKey !== targetStr;
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      return { success: true, allData: filtered };
    }
  }
};
