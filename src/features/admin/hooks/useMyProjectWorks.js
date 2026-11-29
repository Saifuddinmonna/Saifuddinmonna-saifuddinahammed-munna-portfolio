import { useDataFetching } from "../../../shared/hooks/useDataFetching";
import { myProjectWorksAPI } from "../../../shared/services/apiService";

export const useMyProjectWorks = (params = {}) => {
  return useDataFetching(
    ["my-project-works", params.page, params.search],
    () => myProjectWorksAPI.getAllProjectWorks(params),
    {
      staleTime: 3 * 60 * 1000, // 3 minutes for projects
      retry: 2,
    }
  );
};

export default useMyProjectWorks;
