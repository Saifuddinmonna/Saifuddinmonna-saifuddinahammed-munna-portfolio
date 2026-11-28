import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import PrivateRoute from "features/auth/components/PrivateRoute";
import ProtectedRoute from "features/auth/components/ProtectedRoute";
import AdminRoute from "features/auth/components/AdminRoute";
import Blog from "features/blog/pages/Blog";
import BlogEditor from "features/blog/pages/BlogEditor";
import BlogPost from "features/blog/pages/BlogPost";
import AdminDashboardLayout from "features/admin/layout/AdminDashboardLayout";
import AdminTestimonialsManager from "features/admin/pages/AdminTestimonialsManager";
import AdminBlogManager from "features/admin/pages/AdminBlogManager";
import AdminMyProjectWorksManager from "features/admin/pages/AdminMyProjectWorksManager";
import MyProjectWorksList from "features/admin/pages/MyProjectWorksList";
import MyProjectWorksForm from "features/admin/pages/MyProjectWorksForm";
import MyProjectWorksDetail from "features/admin/pages/MyProjectWorksDetail";
import TestimonialsPage from "features/testimonials/pages/TestimonialsPage";
import MyPortfolios from "features/portfolio/pages/MyPortfoliosForHomePage";
import GalleryPage from "features/gallery/pages/GalleryPage";
import AdminDashboardHome from "features/admin/pages/AdminDashboardHome";
import { ErrorFallback, NotFoundError } from "shared/components/ErrorBoundary";
import LoadingSpinner from "shared/components/LoadingSpinner";
import AdminResumesManager from "features/admin/pages/AdminResumesManager";
import ModernResumeViewer from "features/admin/components/resume/ModernResumeViewer.js";
import AdminCategoryManager from "features/admin/pages/AdminCategoryManager";
import AdminGalleryManager from "features/admin/pages/AdminGalleryManager";
import ResumeFormModal from "features/admin/components/resume/ResumeFormModal";

// Lazy load components
const MainLayout = lazy(() => import("../layouts/MainLayout.js"));
const OptimizedHomeLayout = lazy(() => import("features/home/pages/OptimizedHomeLayout"));
const About = lazy(() => import("features/about/pages/About.js"));
const ContactPage = lazy(() => import("features/contact/pages/ContactPage"));
const ProjectPage = lazy(() => import("features/portfolio/pages/ProjectPage"));
const PortfolioLayout = lazy(() => import("features/portfolio/components/MyPortfolioLayout/PortfolioLayout"));
const PortfolioDetailsPage = lazy(() => import("features/portfolio/pages/PortfolioDetailsPage"));
const MyportfolioImage = lazy(() => import("features/portfolio/pages/MyportfolioImage"));
const ResumeViewer = lazy(() => import("features/resume/pages/ResumeViewer"));
const SignIn = lazy(() => import("features/auth/pages/SignIn"));
const SignUp = lazy(() => import("features/auth/pages/SignUp"));

// Create router configuration
const router = createBrowserRouter([
  {
    path: "/projects/:projectName",
    element: <Suspense fallback={<LoadingSpinner />}></Suspense>,
    errorElement: <ErrorFallback />,
  },

  {
    path: "/",
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <MainLayout />
      </Suspense>
    ),
    errorElement: <ErrorFallback />,
    children: [
      {
        path: "/",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <OptimizedHomeLayout />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/about",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <About />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/resume",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <ResumeViewer />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/resume/:id",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <ModernResumeViewer />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/portfolio",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <PortfolioLayout />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/gallery",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <GalleryPage />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/contact",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <ContactPage />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/mywork",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <MyPortfolios />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/project/:projectId",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <PortfolioDetailsPage />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/blog",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Blog />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/blog/new",
        element: (
          <ProtectedRoute>
            <BlogEditor />
          </ProtectedRoute>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/blog/edit/:id",
        element: (
          <ProtectedRoute>
            <BlogEditor />
          </ProtectedRoute>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/blog/:id",
        element: <BlogPost />,
        errorElement: <ErrorFallback />,
      },

      {
        path: "/testimonials",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <TestimonialsPage />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/signin",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <SignIn />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/signup",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <SignUp />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
      },
      {
        path: "/portfoliolayout",
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <PortfolioLayout />
          </Suspense>
        ),
        errorElement: <ErrorFallback />,
        children: [
          {
            path: "/portfoliolayout/:UsedPhone",
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <MyportfolioImage />
              </Suspense>
            ),
            errorElement: <ErrorFallback />,
            loader: () => {
              return fetch("portfolios.json");
            },
          },
        ],
      },
      {
        path: "/admin/dashboard",
        element: (
          <AdminRoute>
            <AdminDashboardLayout />
          </AdminRoute>
        ),
        errorElement: <ErrorFallback />,
        children: [
          {
            path: "",
            element: <AdminDashboardHome />,
            errorElement: <ErrorFallback />,
          },
          {
            path: "blog",
            element: <AdminBlogManager />,
            errorElement: <ErrorFallback />,
          },
          {
            path: "blog/new",
            element: <BlogEditor />,
            errorElement: <ErrorFallback />,
          },
          {
            path: "blog/edit/:id",
            element: <BlogEditor />,
            errorElement: <ErrorFallback />,
          },
          {
            path: "testimonials",
            element: <AdminTestimonialsManager />,
            errorElement: <ErrorFallback />,
          },
          {
            path: "myprojectworks",
            element: <AdminMyProjectWorksManager />,
            errorElement: <ErrorFallback />,
            children: [
              {
                path: "",
                element: <MyProjectWorksList />,
                errorElement: <ErrorFallback />,
              },
              {
                path: "create",
                element: <MyProjectWorksForm />,
                errorElement: <ErrorFallback />,
              },
              {
                path: "edit/:id",
                element: <MyProjectWorksForm />,
                errorElement: <ErrorFallback />,
              },
              {
                path: "detail/:id",
                element: <MyProjectWorksDetail />,
                errorElement: <ErrorFallback />,
              },
            ],
          },
          {
            path: "mywork",
            element: <MyPortfolios />,
            errorElement: <ErrorFallback />,
          },
          {
            path: "gallery",
            element: <AdminGalleryManager />,
            errorElement: <ErrorFallback />,
          },
          {
            path: "resumes",
            element: <AdminResumesManager />,
            errorElement: <ErrorFallback />,
          },
          {
            path: "categories",
            element: <AdminCategoryManager />,
            errorElement: <ErrorFallback />,
          },
          {
            path: "resumes/edit/:id",
            element: <ResumeFormModal isEdit={true} />, // Replace with your actual edit page if needed
            errorElement: <ErrorFallback />,
          },
        ],
      },
    ],
  },
  // Catch-all route for 404 errors
  {
    path: "*",
    element: <NotFoundError />,
  },
]);

export default router;
