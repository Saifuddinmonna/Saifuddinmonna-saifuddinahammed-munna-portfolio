import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllPortfolioProjects, getAllCategories, getProjectWork } from "../../../shared/services/apiService";

export const portfolioProjectsKey = category => ["portfolio-projects", category || "all"];
export const portfolioCategoriesKey = ["portfolio-categories"];

export const fetchPortfolioProjects = async (category = null) => {
  const response = await getAllPortfolioProjects(category ? { category } : {});
  return Array.isArray(response?.data) ? response.data : [];
};

export const fetchPortfolioCategories = async () => {
  const response = await getAllCategories();
  return Array.isArray(response?.data) ? response.data : [];
};

/**
 * One cached source for project data.
 * /MyWork, /gallery and the navbar prefetch share it, so switching pages does not refetch
 * (the app's QueryClient keeps data fresh for 5 minutes).
 */
export const usePortfolioProjects = (category = null) =>
  useQuery({
    queryKey: portfolioProjectsKey(category),
    queryFn: () => fetchPortfolioProjects(category),
  });

export const usePortfolioCategories = () =>
  useQuery({
    queryKey: portfolioCategoriesKey,
    queryFn: fetchPortfolioCategories,
  });

/** Warm the cache (used by the navbar on hover/touch so the page opens with data ready) */
export const prefetchPortfolioData = queryClient => {
  queryClient.prefetchQuery({
    queryKey: portfolioProjectsKey(null),
    queryFn: () => fetchPortfolioProjects(null),
  });
  queryClient.prefetchQuery({
    queryKey: portfolioCategoriesKey,
    queryFn: fetchPortfolioCategories,
  });
};

// ---------- single project (the /project/:id details page) ----------
export const portfolioProjectKey = id => ["portfolio-project", id];

export const fetchPortfolioProject = async id => {
  const response = await getProjectWork(id);
  return response?.data || null;
};

/**
 * Details page data. While the full record loads, the matching item from the
 * already-cached project list is shown instantly (title, images, overview).
 */
export const usePortfolioProject = id => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: portfolioProjectKey(id),
    queryFn: () => fetchPortfolioProject(id),
    enabled: Boolean(id),
    placeholderData: () =>
      (queryClient.getQueryData(portfolioProjectsKey(null)) || []).find(p => p._id === id),
  });
};

/** Called when the visitor hovers a "View Details" link, so the page opens ready */
export const prefetchPortfolioProject = (queryClient, id) => {
  if (!id) return;
  queryClient.prefetchQuery({
    queryKey: portfolioProjectKey(id),
    queryFn: () => fetchPortfolioProject(id),
  });
};
