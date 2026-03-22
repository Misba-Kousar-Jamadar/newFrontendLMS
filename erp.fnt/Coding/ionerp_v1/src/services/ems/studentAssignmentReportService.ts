// @ts-nocheck

import { useAxios } from "../../hooks/useAxios";
import { ApiEndpoint } from "../../utils/ApiEndpoint/emsapiEndpoint";

export const useStudentAssignmentReportService = () => {
  const api = useAxios("", {
    method: "post",
    shouldFetch: false,
    loader: false,
  });

  const getCurriculums = async () => {
    try {
      const response = await api.customApiCall({ url: ApiEndpoint.topic.curriculumList, method: "post" });
      const transformed = (response || []).map((item) => ({
        value: item.value || item.id || "",
        label: item.label || item.academic_batch_desc || ""
      }));
      return transformed;
    } catch (error) {
      return [];
    }
  }; 

  const getSemesters = async () => {
    try {
      const response = await api.customApiCall({ url: ApiEndpoint.topic.semesterList, method: "post" });
      const transformed = (response || []).map((item) => ({
        value: item.value || item.id || "",
        label: item.label || item.semester_desc || `Semester ${item.semester}`
      }));
      return transformed;
    } catch (error) {
      return [];
    }
  };

  const getCourses = async (curriculum_id?: number) => {
    try {
      const payload = curriculum_id ? { curriculum_id } : {};
      const response = await api.customApiCall({ url: ApiEndpoint.topic.courseList, method: "post", data: payload });
      const transformed = (response || []).map((item) => ({
        value: item.value || item.crs_id || "",
        label: item.label || item.crs_title || ""
      }));
      return transformed;
    } catch (error) {
      return [];
    }
  };

  const getSections = async (params: any = {}) => {
    try {
      const payload = {
        course_id: params.course_id,
        semester_id: params.semester_id,
        academic_batch_id: params.curriculum_id
      };
      const response = await api.customApiCall({ url: ApiEndpoint.topic.sectionList, method: "post", data: payload });
      const transformed = (response || []).map((item) => ({
        value: item.value || item.id || "",
        label: item.label || item.section || ""
      }));
      return transformed;
    } catch (error) {
      return [];
    }
  };

  const getAssignments = async (course_id: number, semester_id: number) => {
    try {
      const payload = { course_id, semester_id };
      const response = await api.customApiCall({ url: ApiEndpoint.studentAssignmentReport.assignmentList, method: "post", data: payload });
      let data = [];
      if (response && response.status === true) {
        data = response.data || [];
      } else if (Array.isArray(response)) {
        data = response;
      }
      const transformed = data.map((item) => ({
        value: item.assignment_id || item.lms_assignment_id || "",
        label: item.assignment_name || ""
      }));
      return transformed;
    } catch (error) {
      return [];
    }
  };

  const getStudentReport = async (assignment_id: number) => {
    try {
      const payload = { lms_assignment_id: assignment_id };
      const response = await api.customApiCall({ url: ApiEndpoint.studentAssignmentReport.report, method: "post", data: payload });
      const data = response?.data || response || [];
      const transformed = data.map((item, index) => ({
        id: item.sl_no || index + 1,
        usn: item.student_usn || "",
        student_name: item.student_name || item.student_usn || `Student ${index + 1}`,
        marks: item.marks || (item.secured_marks ? `${item.secured_marks}/50` : "0/50")
      }));
      return transformed;
    } catch (error) {
      return [];
    }
  };

  const exportXLS = async (assignment_id: number, filters: any) => {
    try {
      const payload = { 
        lms_assignment_id: assignment_id,
        curriculum_id: Number(filters.curriculum) || null,
        semester_id: Number(filters.semester) || null,
        course_id: Number(filters.course) || null,
        section_id: Number(filters.section) || null,
      };
      await api.custompdfApiCall({ url: ApiEndpoint.studentAssignmentReport.report, method: "post", data: payload, loader: false });
    } catch (error) {
      throw error;
    }
  };

  return {
    getCurriculums,
    getSemesters,
    getCourses,
    getSections,
    getAssignments,
    getStudentReport,
    exportXLS,
  };
};

