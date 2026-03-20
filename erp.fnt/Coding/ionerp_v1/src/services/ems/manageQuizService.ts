import { useAxios } from "../../hooks/useAxios";
import axios from "axios";
import { ApiEndpoint } from "../../utils/ApiEndpoint/emsapiEndpoint";
import type { CreateQuizPayload } from "../../types/ems/quiz";

export const useManageQuizService = () => {
  const { customApiCall } = useAxios<any, any>("", {
    method: "post",
    shouldFetch: false,
    loader: false,
  });

  // Quiz CRUD (raw axios)
  const getQuizList = async (params?: any) => {
    const res: any = await axios.get(ApiEndpoint.quiz.list, { params });
    return res.data?.items || [];
  };

  const createQuiz = async (payload: CreateQuizPayload) => {
    const res: any = await axios.post(ApiEndpoint.quiz.create, payload);
    return res.data;
  };

  const deleteQuiz = async (id: number) => {
    const res: any = await axios.delete(ApiEndpoint.quiz.delete(id));
    return res.data;
  };

// Meta dropdowns - FIXED: Use GET axios like topicService.ts (POST was failing on GET backend endpoints)
  const getMetaCurriculums = async () => {
    const res: any = await customApiCall(ApiEndpoint.quiz.meta.curriculums, 'get');
    return res || [];
  };

  const getMetaTerms = async (academic_batch_id?: number) => {
    try {
      const params: any = {};
      if (academic_batch_id) params.academic_batch_id = academic_batch_id;
      const res: any = await axios.get(ApiEndpoint.quiz.meta.terms, { params });
      console.log("✅ Terms:", res.data);
      return res.data || [];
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
      const res: any = await axios.get(ApiEndpoint.quiz.meta.courses, { params });
      console.log("✅ Courses:", res.data);
      return res.data || [];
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
      const res: any = await axios.get(ApiEndpoint.quiz.meta.sections, { params });
      console.log("✅ Sections:", res.data);
      return res.data || [];
    } catch (error) {
      console.error("❌ Sections error:", error);
      return [];
    }
  };

  const getMetaTopics = async (academic_batch_id: number, semester_id: number, crs_id: number) => {
    try {
      const params = { academic_batch_id, semester_id, crs_id };
      const res: any = await axios.get(ApiEndpoint.quiz.meta.topics, { params });
      console.log("✅ Topics:", res.data);
      return res.data || [];
    } catch (error) {
      console.error("❌ Topics error:", error);
      return [];
    }
  };

  // Detail methods (raw axios)
  const getQuizDetails = async (id: number) => {
    const res: any = await axios.get(ApiEndpoint.quiz.details(id));
    return res.data || null;
  };

  const getStudents = async (id: number) => {
    const res: any = await axios.get(ApiEndpoint.quiz.students(id));
    return res.data || [];
  };

  const shareQuiz = async (id: number, payload: any) => {
    const res: any = await axios.post(ApiEndpoint.quiz.share(id), payload);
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

