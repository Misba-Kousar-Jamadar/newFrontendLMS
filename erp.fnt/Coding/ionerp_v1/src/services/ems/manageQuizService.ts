import { useAxios } from "../../hooks/useAxios";
import axiosInstance from "../../utils/api";
import { ApiEndpoint } from "../../utils/ApiEndpoint/emsapiEndpoint";
import type { CreateQuizPayload } from "../../types/ems/quiz";

export const useManageQuizService = () => {
  const { customApiCall } = useAxios<any, any>("", {
    method: "post",
    shouldFetch: false,
    loader: false,
  });

  // Quiz CRUD (axiosInstance - uses baseURL http://127.0.0.1:8000)
  const getQuizList = async (params?: any) => {
    const res: any = await axiosInstance.get(ApiEndpoint.quiz.list, { params });
    return res.data?.data?.items || res.data?.items || [];
  };

  const createQuiz = async (payload: CreateQuizPayload) => {
    const res: any = await axiosInstance.post(ApiEndpoint.quiz.create, payload);
    return res.data;
  };

  const deleteQuiz = async (id: number) => {
    const res: any = await axiosInstance.delete(ApiEndpoint.quiz.delete(id));
    return res.data;
  };

  // Meta dropdowns - use axiosInstance so baseURL is applied correctly
  const getMetaCurriculums = async () => {
    try {
      const res: any = await axiosInstance.get(ApiEndpoint.quiz.meta.curriculums);
      const d = res.data?.data ?? res.data;
      return Array.isArray(d) ? d : [];
    } catch (error) {
      console.error("❌ Curriculums error:", error);
      return [];
    }
  };

  const getMetaTerms = async (academic_batch_id?: number) => {
    try {
      const params: any = {};
      if (academic_batch_id) params.academic_batch_id = academic_batch_id;
      const res: any = await axiosInstance.get(ApiEndpoint.quiz.meta.terms, { params });
      console.log("✅ Terms:", res.data);
      const d = res.data?.data ?? res.data;
      return Array.isArray(d) ? d : [];
    } catch (error) {
      console.error("❌ Terms error:", error);
      return [];
    }
  };

  const getMetaCourses = async (academic_batch_id?: number, semester_id?: number) => {
    try {
      const params: any = {};
      if (academic_batch_id) params.academic_batch_id = academic_batch_id;
      if (semester_id) params.semester_id = semester_id;
      const res: any = await axiosInstance.get(ApiEndpoint.quiz.meta.courses, { params });
      console.log("✅ Courses:", res.data);
      const d = res.data?.data ?? res.data;
      return Array.isArray(d) ? d : [];
    } catch (error) {
      console.error("❌ Courses error:", error);
      return [];
    }
  };

  const getMetaSections = async (academic_batch_id?: number, semester_id?: number) => {
    try {
      const params: any = {};
      if (academic_batch_id) params.academic_batch_id = academic_batch_id;
      if (semester_id) params.semester_id = semester_id;
      const res: any = await axiosInstance.get(ApiEndpoint.quiz.meta.sections, { params });
      console.log("✅ Sections:", res.data);
      const d = res.data?.data ?? res.data;
      return Array.isArray(d) ? d : [];
    } catch (error) {
      console.error("❌ Sections error:", error);
      return [];
    }
  };

  const getMetaTopics = async (academic_batch_id: number, semester_id: number, crs_id: number) => {
    try {
      const params = { academic_batch_id, semester_id, crs_id };
      const res: any = await axiosInstance.get(ApiEndpoint.quiz.meta.topics, { params });
      console.log("✅ Topics:", res.data);
      const d = res.data?.data ?? res.data;
      return Array.isArray(d) ? d : [];
    } catch (error) {
      console.error("❌ Topics error:", error);
      return [];
    }
  };

  // Detail methods
  const getQuizDetails = async (id: number) => {
    const res: any = await axiosInstance.get(ApiEndpoint.quiz.details(id));
    return res.data || null;
  };

  const getStudents = async (id: number) => {
    const res: any = await axiosInstance.get(ApiEndpoint.quiz.students(id));
    return res.data || [];
  };

  const shareQuiz = async (id: number, payload: any) => {
    const res: any = await axiosInstance.post(ApiEndpoint.quiz.share(id), payload);
    return res.data;
  };

  return {
    getQuizList,
    createQuiz,
    deleteQuiz,
    getMetaCurriculums,
    getMetaTerms,
    getMetaCourses,
    getMetaSections,
    getMetaTopics,
    getQuizDetails,
    getStudents,
    shareQuiz
  };
};
