import axios from "axios";
import { ApiEndpoint } from "../../utils/ApiEndpoint/emsapiEndpoint";

const BASE = "http://127.0.0.1:8000";

function api(path: string): string {
  return `${BASE}/${path}`.replace(/([^:])\/\//g, "$1/");
}

// ── Types ──────────────────────────────────────────────────────────────────────

export interface CurriculumOption {
  id: number;
  name: string;
}

export interface TermOption {
  id: number;
  name: string;
}

export interface CourseItem {
  course_id: number;
  course_code: string;
  course_title: string;
  instructor: string;
  section: string;
  section_id: number;
  status: "LS not added" | "Not started" | "In-progress" | "Completed";
  color: "blue" | "red" | "orange" | "green";
}

export interface SectionGroup {
  section_id: number;
  section: string;
  courses: CourseItem[];
}

export interface TopicItem {
  topic_id: number;
  topic_code: string;
  topic_title: string;
  status: string;
  color: string;
  class_dates: string[];
}

export interface CourseTopicsResponse {
  course_id: number;
  section_id: number;
  topics: TopicItem[];
}

// ── API calls ──────────────────────────────────────────────────────────────────

export const getCurriculumList = async (): Promise<CurriculumOption[]> => {
  const res = await axios.get(
    api(ApiEndpoint.topicCoverage.curriculum)
  );

  console.log("🔥 Curriculum API:", res.data);   // ✅ ADD

  return res.data;
};;

export const getTerms = async (curriculumId: number): Promise<TermOption[]> => {
  const res = await axios.get<TermOption[]>(
    api(ApiEndpoint.topicCoverage.terms(curriculumId))
  );
  return res.data;
};

export const getCourses = async (
  academicBatchId: number,
  semesterId: number
): Promise<SectionGroup[]> => {
  const res = await axios.get<SectionGroup[]>(api(ApiEndpoint.topicCoverage.courses), {
    params: { academic_batch_id: academicBatchId, semester_id: semesterId },
  });
  return res.data;
};

export const getCourseTopics = async (
  courseId: number,
  sectionId: number,
  academicBatchId: number,
  semesterId: number
): Promise<any> => {
  const res = await axios.get(
    api(ApiEndpoint.topicCoverage.courseTopics),
    {
      params: {
        course_id: courseId,
        section_id: sectionId,
        academic_batch_id: academicBatchId,
        semester_id: semesterId
      },
    }
  );

  return res.data;
};

// Triggers a PDF download in the browser
export const exportPdf = async (academicBatchId: number, semesterId: number) => {
  const res = await axios.get(
    api(ApiEndpoint.topicCoverage.exportPdf),
    {
      params: {
        academic_batch_id: academicBatchId,
        semester_id: semesterId
      },
      responseType: "blob"
    }
  );

  const blob = new Blob([res.data], { type: "application/pdf" });
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "Topic_Coverage_Report.pdf";
  link.click();

  window.URL.revokeObjectURL(url);
};