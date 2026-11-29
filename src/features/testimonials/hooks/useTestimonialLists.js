import { useQuery } from "@tanstack/react-query";
import testimonialService from "../services/testimonialService";

/**
 * The three lists the testimonials page can show.
 *  - public: approved testimonials, the same for every visitor (not replaced after login)
 *  - mine:   the logged-in visitor's own submissions (any status)
 *  - admin:  everything, only for admins
 * All keys start with "testimonials", so one invalidateQueries({ queryKey: ["testimonials"] })
 * refreshes all of them.
 */
export const useTestimonialLists = ({ user, isAdmin }) => {
  const publicQuery = useQuery({
    queryKey: ["testimonials", "public"],
    queryFn: testimonialService.getPublicTestimonials,
    enabled: !isAdmin,
  });

  const adminQuery = useQuery({
    queryKey: ["testimonials", "admin"],
    queryFn: testimonialService.getAllTestimonials,
    enabled: isAdmin,
  });

  const mineQuery = useQuery({
    queryKey: ["testimonials", "mine", user?.email],
    queryFn: testimonialService.getUserTestimonials,
    enabled: !!user && !isAdmin,
    retry: false,
  });

  return { publicQuery, adminQuery, mineQuery };
};

export default useTestimonialLists;
