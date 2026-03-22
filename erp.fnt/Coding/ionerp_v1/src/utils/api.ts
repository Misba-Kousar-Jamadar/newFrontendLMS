import axios from "axios";
import { LocalStorageHelper } from "./localStorageHelper";
import { loginData, orgDataResponse } from "../pages/login/loginModel";
import { toast } from "react-toastify";

const AUTH_COOKIE_KEY = "auth_state";
const AUTH_COOKIE_ORG_KEY = "auth_org_state";

// const axiosInstance = axios.create({
//   baseURL: process.env.REACT_APP_API_URL,
//   timeout: 10000,
//   withCredentials: true,
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

const axiosInstance = axios.create({
  baseURL: "http://127.0.0.1:8000", // ✅ VERY IMPORTANT
  headers: {
    "Content-Type": "application/json",
  },
});


console.log("API URL:", process.env.REACT_APP_API_URL);

axiosInstance.interceptors.request.use(
  (config) => {
    if (!config.headers) {
      config.headers = {};
    }
    const role = LocalStorageHelper.getObject<string>('role');
    const authOrg = LocalStorageHelper.getObject<orgDataResponse>(AUTH_COOKIE_ORG_KEY);
    config.headers.role = role;
    // Token-based authentication disabled
    // if (authState && authState?.access_token) {
    //   config.headers.Authorization = `Bearer ${authState.access_token}`;
    // }
    if (authOrg && authOrg?.value) {
      config.headers["org-id"] = authOrg?.value;
    }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  },
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      if (error.response.status === 404) {
        // Only show error toast for 404s if it's not an optional endpoint
        const optionalEndpoints = [
          "comman_function/get_dept_programtype",
          "department_list",
          "comman_function/department_list"
        ];
        const requestUrl = error.config?.url || "";
        
        if (!optionalEndpoints.some(endpoint => requestUrl.includes(endpoint))) {
          toast.error(error.response.data?.message || "Resource not found");
        }
        return Promise.reject(error);
      }
      // Token-based authentication disabled - not handling 401
      // if (error.response.status === 401) {
      //   LocalStorageHelper.removeAll();
      //   window.location.href = "/login";
      //   return Promise.reject(error);
      // }
    } else {
      toast.error("Network error: Server is unreachable.");
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
