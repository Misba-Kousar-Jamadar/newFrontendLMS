// @ts-nocheck

import { useAxios } from "../../hooks/useAxios";
import { ApiEndpoint } from "../../utils/ApiEndpoint/emsapiEndpoint";

export const useTopicService = () => {
  const api = useAxios("", { shouldFetch: false, loader: false });

  const getCurriculumList = async () => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.curriculumList, method: "post" });
    return response || [];
  };

  const getSemesterList = async () => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.semesterList, method: "post" });
    return response || [];
  };

  const getCourseList = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.courseList, method: "post", data: payload });
    return response || [];
  };

  const getSectionList = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.sectionList, method: "post", data: payload });
    return response || [];
  };

  const importTopic = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.importTopic, method: "post", data: payload });
    return response;
  };

  const getTopicList = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.topicList, method: "post", data: payload });
    return Array.isArray(response) ? response : (response?.data ?? []);
  };

  const updateTopic = async (topicId, payload) => {
    const response = await api.customApiCall({ 
      url: `${ApiEndpoint.topic.updateTopic}/${topicId}`, 
      method: "put", 
      data: payload 
    });
    return response;
  };

  const deleteTopic = async (topicId) => {
    const response = await api.customApiCall({ 
      url: `${ApiEndpoint.topic.deleteTopic}/${topicId}`, 
      method: "delete" 
    });
    return response;
  };

  const getInstructorList = async () => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.instructorList, method: "get" });
    return Array.isArray(response) ? response : (response?.data ?? []);
  };

  const updateInstructor = async (mappingId, payload) => {
    const response = await api.customApiCall({ 
      url: `${ApiEndpoint.topic.updateInstructor}/${mappingId}`, 
      method: "put", 
      data: payload 
    });
    return response;
  };

  const getCudosTopics = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.cudosTopics, method: "post", data: payload });
    return response || [];
  };

  const importCudosTopics = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.importCudosTopics, method: "post", data: payload });
    return response;
  };

  const getTopicSchedules = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.topicSchedules, method: "post", data: payload });
    return response || [];
  };

  const updateSchedule = async (scheduleId, payload) => {
    const response = await api.customApiCall({ 
      url: `${ApiEndpoint.topic.updateSchedule}/${scheduleId}`, 
      method: "put", 
      data: payload 
    });
    return response;
  };

  const addSchedule = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.addSchedule, method: "post", data: payload });
    return response;
  };

  const addExtraClass = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.addExtraClass, method: "post", data: payload });
    return response;
  };

  const updateMapping = async (mappingId, payload) => {
    const response = await api.customApiCall({ 
      url: `${ApiEndpoint.topic.updateMapping}/${mappingId}`, 
      method: "put", 
      data: payload 
    });
    return response;
  };

  const addNewTopic = async (payload) => {
    const response = await api.customApiCall({ url: ApiEndpoint.topic.addNewTopic, method: "post", data: payload });
    return response;
  };

  return {
    getCurriculumList,
    getSemesterList,
    getCourseList,
    getSectionList,
    importTopic,
    getTopicList,
    updateTopic,
    deleteTopic,
    getInstructorList,
    updateInstructor,
    getCudosTopics,
    importCudosTopics,
    getTopicSchedules,
    updateSchedule,
    addSchedule,
    addExtraClass,
    updateMapping,
    addNewTopic,
  };
};

