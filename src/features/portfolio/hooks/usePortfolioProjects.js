import { useQuery } from "@tanstack/react-query";
import { getAllPortfolioProjects } from "shared/services/apiService";

/**
 * One cached source for project data.
 * /gallery and /portfoliolayout share it, so switching pages does not refetch
 * (the app's QueryClient keeps data fresh for 5 minutes).
 */
export const usePortfolioProjects = (category = null) =>
  useQuery({
    queryKey: ["portfolio-projects", category || "all"],
    queryFn: async () => {
      const response = await getAllPortfolioProjects(category ? { category } : {});
      return Array.isArray(response?.data) ? response.data : [];
    },
  });
