import { useDataFetching } from "../../../shared/hooks/useDataFetching";
import { blogService } from "../services/blogService";

export const useBlogs = (params = {}) => {
  return useDataFetching(
    ["blogs", params.page, params.search, params.category],
    () => blogService.getAllBlogs(params),
    {
      staleTime: 2 * 60 * 1000, // 2 minutes for blogs
      retry: 2,
    }
  );
};

export default useBlogs;
