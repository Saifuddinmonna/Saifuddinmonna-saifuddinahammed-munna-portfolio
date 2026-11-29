import React, { memo } from "react";
import BlogCard from "./BlogCard";

const GRID_CLASSES = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  5: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
};

const BlogGrid = memo(({ blogs, handleLike, user, columns = 3, featuredFirst = false }) => {
  if (!blogs || blogs.length === 0) {
    return (
      <div className="bp-empty">
        <h3>No blogs found.</h3>
        <p>Try adjusting your search or category filters.</p>
      </div>
    );
  }

  return (
    <div className={`grid ${GRID_CLASSES[columns] || GRID_CLASSES[3]} gap-5 sm:gap-7 lg:gap-8`}>
      {blogs.map((blog, index) => {
        const featured = featuredFirst && index === 0 && columns > 1 && blogs.length > 2;
        return (
          <div key={blog._id || blog.id} className={`flex ${featured ? "col-span-full" : ""}`}>
            <BlogCard
              blog={blog}
              handleLike={handleLike}
              user={user}
              featured={featured}
              priority={index < 2}
            />
          </div>
        );
      })}
    </div>
  );
});

BlogGrid.displayName = "BlogGrid";

export default BlogGrid;
