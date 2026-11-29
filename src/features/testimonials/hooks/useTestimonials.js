import { useDataFetching } from "../../../shared/hooks/useDataFetching";
import testimonialService from "../services/testimonialService";

export const useTestimonials = (userRole = null) => {
  const getTestimonials = async () => {
    if (userRole === "admin") {
      return await testimonialService.getAllTestimonials();
    } else {
      return await testimonialService.getPublicTestimonials();
    }
  };

  return useDataFetching(["testimonials", userRole], getTestimonials, {
    staleTime: 5 * 60 * 1000, // 5 minutes for testimonials
    retry: 2,
  });
};

export default useTestimonials;
