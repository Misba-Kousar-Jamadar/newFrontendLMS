import { useState, useCallback, useEffect } from "react";
import axiosInstance from "../utils/api";
import { useLoader } from "../contexts/LoaderContext";
import { toast } from "react-toastify";

export interface ApiResponse<T> {
  history: any;
  data: T;
  status: number;
  message?: string;
}

export const useAxios = <TPayload, TResponse>(
  url: string,
  options: {
    method?: "get" | "post" | "put" | "delete";
    payload?: TPayload;
    loader?: boolean;
    shouldFetch?: boolean; // Added this option to control useEffect
    [key: string]: any;
  } = {},
) => {
  const [responseData, setResponseData] = useState<TResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { loading, setLoading } = useLoader();

  const fetchData = useCallback(
    async (
      overrideOptions: Partial<typeof options> = {},
      abortController?: AbortController,
    ): Promise<ApiResponse<TResponse> | null> => {
      const mergedOptions = { ...options, ...overrideOptions };
      const controller = abortController || new AbortController();

      if (mergedOptions.loader !== false) {
        setResponseData(null);
        setLoading(true);
      }
      setError(null);
      try {
        const response = await axiosInstance.request<ApiResponse<TResponse>>({
          url,
          method: mergedOptions.method || "get",
          data: mergedOptions.payload as any,
          ...mergedOptions,
        });

        if (!response || !response.data) {
          toast.error("Server is busy, please try again later");
          return null;
        }

        if (!response.status && response.data.data === null) {
          return (response.data as ApiResponse<TResponse>) ?? null;
        }

        if (!response.status) {
          toast.error(response.data.message);
          return (response.data as ApiResponse<TResponse>) ?? null;
        }

        if (
          response.status &&
          response.data.status &&
          response.data.message === "Completed" &&
          typeof response.data.data === "string"
        ) {
          const res = {
            data: response.data.data,
            message: response.data.data,
            status: response.data.status,
            history: [],
          };
          setResponseData((response.data.data as TResponse) ?? null);
          return (res as ApiResponse<TResponse>) ?? null;
        }
        setResponseData((response.data.data as TResponse) ?? null);
        return (response.data as ApiResponse<TResponse>) ?? null;
      } catch (err: any) {
        if (err && !controller.signal.aborted) {
          const errorMessage = err.response?.data?.message || err.message || "Something went wrong";
          setError(errorMessage);
          toast.error(errorMessage);
        }
        return null;
      } finally {
        if (mergedOptions.loader !== false) {
          setLoading(false);
        }
      }
    },
    [setLoading, url, options],
  );

  useEffect(() => {
    const shouldFetch = options.shouldFetch ?? true;
    if (shouldFetch) {
      const abortController = new AbortController();
      fetchData({}, abortController);

      return () => {
        abortController.abort();
      };
    }
  }, [options.shouldFetch, fetchData]);

  const refetch = useCallback(
    (overrideOptions?: Partial<typeof options>): Promise<ApiResponse<TResponse> | null> =>
      fetchData(overrideOptions, new AbortController()),
    [fetchData],
  );

  return {
    responseData,
    setResponseData,
    error,
    loading,
    refetch,
    customApiCall: fetchData,
    custompdfApiCall: fetchData,
  };


};

