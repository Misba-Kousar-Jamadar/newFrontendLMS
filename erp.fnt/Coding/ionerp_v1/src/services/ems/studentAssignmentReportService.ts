import { useAxios } from "../../hooks/useAxios";
import { ApiEndpoint } from "../../utils/ApiEndpoint/emsapiEndpoint";

export const useStudentAssignmentReportService = () => {
  const { customApiCall, custompdfApiCall } = useAxios("", {
    method: "post",
    shouldFetch: false,
    loader: false,
  });

  // =====================================================
  // ✅ DROPDOWNS - Reuse existing topic endpoints
  // =====================================================

  // Curriculum (reuse topic service pattern)
  const getCurriculums = async () => {
    try {
      const response = await customApiCall<{}, any[]>(
        ApiEndpoint.topic.curriculumList,
        "post",
        {}
      );
      console.log("✅ Curriculums fetched:", response);
      
      // Transform to consistent {value, label} format
      const transformed = (response || []).map((item: any) => ({
        value: item.value || item.id || "",
        label: item.label || item.academic_batch_desc || ""
      }));
      return transformed;
    } catch (error) {
      console.error("❌ Error fetching curriculums:", error);
      return [];
    }
  };

  // Semester  
  const getSemesters = async () => {
    try {
      const response = await customApiCall<{}, any[]>(
        ApiEndpoint.topic.semesterList,
        "post",
        {}
      );
      console.log("✅ Semesters fetched:", response);
      
      const transformed = (response || []).map((item: any) => ({
        value: item.value || item.id || "",
        label: item.label || item.semester_desc || `Semester ${item.semester}`
      }));
      return transformed;
    } catch (error) {
      console.error("❌ Error fetching semesters:", error);
      return [];
    }
  };

  // Courses (needs curriculum_id)
  const getCourses = async (curriculum_id?: number) => {
    try {
      console.log("DEBUG: getCourses payload:", { curriculum_id });
      const payload = curriculum_id ? { curriculum_id } : {};
      
      const response = await customApiCall<any, any[]>(
        ApiEndpoint.topic.courseList,
        "post",
        payload
      );
      console.log("✅ Courses fetched:", response);
      
      const transformed = (response || []).map((item: any) => ({
        value: item.value || item.crs_id || "",
        label: item.label || item.crs_title || ""
      }));
      return transformed;
    } catch (error) {
      console.error("❌ Error fetching courses:", error);
      return [];
    }
  };

  // Sections (needs course_id, semester_id, academic_batch_id=curriculum_id)
  const getSections = async (params: { 
    course_id?: number; 
    semester_id?: number; 
    curriculum_id?: number 
  } = {}) => {
    try {
      console.log("DEBUG: getSections params:", params);
      const payload = {
        course_id: params.course_id,
        semester_id: params.semester_id,
        academic_batch_id: params.curriculum_id
      };

      const response = await customApiCall<any, any[]>(
        ApiEndpoint.topic.sectionList,
        "post",
        payload
      );
      console.log("✅ Sections fetched:", response);
      
      const transformed = (response || []).map((item: any) => ({
        value: item.value || item.id || "",
        label: item.label || item.section || ""
      }));
      return transformed;
    } catch (error) {
      console.error("❌ Error fetching sections:", error);
      return [];
    }
  };

  // =====================================================
  // ✅ ASSIGNMENTS & REPORT - Student Assignment APIs
  // =====================================================

  const getAssignments = async (course_id: number, semester_id: number) => {
    try {
      console.log("DEBUG: getAssignments:", { course_id, semester_id });
      const payload = { course_id, semester_id };
      
      const response: any = await customApiCall(
        ApiEndpoint.studentAssignmentReport.assignmentList,
        "post",
        payload
      );
      console.log("✅ Assignments response:", response);
      
      // Handle {status: true, data: [{assignment_id, assignment_name}]} format
      console.log("Raw assignment response:", response);
      let data = [];
      if (response && response.status === true) {
        data = response.data || [];
      } else if (Array.isArray(response)) {
        data = response;
      }
      const transformed = Array.isArray(data) ? data.map((item: any) => ({
        value: item.assignment_id || item.lms_assignment_id || "",
        label: item.assignment_name || ""
      })) : [];
      console.log("Transformed assignments:", transformed);
      return transformed;
    } catch (error) {
      console.error("❌ Error fetching assignments:", error);
      return [];
    }
  };

  const getStudentReport = async (assignment_id: number) => {
    try {
      console.log("DEBUG: getStudentReport:", { lms_assignment_id: assignment_id });
      const payload = { lms_assignment_id: assignment_id };
      
      const response: any = await customApiCall(
        ApiEndpoint.studentAssignmentReport.report,
        "post",
        payload
      );
      console.log("✅ Student report response:", response);
      
      // Handle {status: true, data: [{student_usn, secured_marks, ...}]} format
      const data = response?.data || response || [];
      const transformed = data.map((item: any, index: number) => ({
        id: index + 1,
        usn: item.student_usn || "",
        student_name: item.student_name || item.student_usn || `Student ${index + 1}`, 
        marks: item.secured_marks ? `${item.secured_marks}/50` : "0/50"
      }));
      return transformed;
    } catch (error) {
      console.error("❌ Error fetching student report:", error);
      return [];
    }
  };

  // Export XLS - FIXED: use custompdfApiCall for blob download
  const exportXLS = async (assignment_id: number, filters: any) => {
    try {
      console.log("DEBUG: exportXLS:", { assignment_id, filters });
      const payload = { 
        lms_assignment_id: assignment_id,
        curriculum_id: Number(filters.curriculum) || null,
        semester_id: Number(filters.semester) || null,
        course_id: Number(filters.course) || null,
        section_id: Number(filters.section) || null,
      };
      
      // Use custompdfApiCall with excel filetype for automatic blob download
      await custompdfApiCall(
        ApiEndpoint.studentAssignmentReport.report,
        "post",
        payload,
        false, // no toast
        "excel",
        `student_assignment_report_${assignment_id}`
      );
    } catch (error) {
      console.error("❌ Error exporting XLS:", error);
      throw error;
    }
  };

  return {
    // Dropdowns
    getCurriculums,
    getSemesters, 
    getCourses,
    getSections,
    // Assignment/Report
    getAssignments,
    getStudentReport,
    exportXLS,
  };
};