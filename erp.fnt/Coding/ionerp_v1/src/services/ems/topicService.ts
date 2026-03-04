import { useAxios } from "../../hooks/useAxios";
import { ApiEndpoint } from "../../utils/ApiEndpoint/emsapiEndpoint";

export const useTopicService = () => {
  // ✅ create reusable api caller
  const { customApiCall } = useAxios<any, any>(
    "", // no default endpoint
    {
      method: "post",
      shouldFetch: false,
      loader: false,
    }
  );

  // 🔹 Get Course List
  const getCourseList = async (payload: any) => {
    return await customApiCall(
      ApiEndpoint.topic.courseList,
      "post",
      payload
    );
  };

  // 🔹 Get Section List
  const getSectionList = async (payload: any) => {
    return await customApiCall(
      ApiEndpoint.topic.sectionList,
      "post",
      payload
    );
  };

  // 🔹 Import Topics
  const importTopic = async (payload: any) => {
    return await customApiCall(
      ApiEndpoint.topic.importTopic,
      "post",
      payload
    );
  };

  // 🔹 Topic List (datatable)
  const getTopicList = async (payload: any) => {
    return await customApiCall(
      ApiEndpoint.topic.topicList,
      "post",
      payload
    );
  };

  return {
    getCourseList,
    getSectionList,
    importTopic,
    getTopicList,
  };
};