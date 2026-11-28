import React, { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import testimonialService from "../../services/testimonialService";
import { toast } from "react-hot-toast";
import { FaStar, FaImage } from "react-icons/fa";
import { useAuth } from "../../auth/context/AuthContext";

const emptyForm = {
  clientName: "",
  email: "",
  testimonialText: "",
  companyName: "",
  position: "",
  rating: 5,
  projectLink: "",
  clientImageUrlInput: "",
};

/**
 * Create mode (no `testimonial` prop) or Edit mode (`testimonial` given).
 * onSuccess / onCancel are called so the page can close the form and refresh.
 */
const TestimonialForm = ({ testimonial = null, onSuccess, onCancel }) => {
  const isEdit = !!testimonial;
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [formData, setFormData] = useState(() =>
    isEdit
      ? {
          ...emptyForm,
          clientName: testimonial.clientName || "",
          email: testimonial.email || "",
          testimonialText: testimonial.testimonialText || "",
          companyName: testimonial.companyName || "",
          position: testimonial.position || "",
          rating: Number(testimonial.rating) || 5,
          projectLink: testimonial.projectLink || "",
        }
      : emptyForm
  );

  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  // edit mode: show the current photo until the user picks another one
  const [imagePreview, setImagePreview] = useState(isEdit ? testimonial.clientImageURL || null : null);

  // Create mode: default name/email from the logged-in user
  useEffect(() => {
    if (user && !isEdit) {
      setFormData(prev => ({
        ...prev,
        email: user.email || "",
        clientName: user.displayName || user.email?.split("@")[0] || "",
      }));
    }
  }, [user, isEdit]);

  const saveMutation = useMutation({
    mutationFn: data =>
      isEdit
        ? testimonialService.updateTestimonial(testimonial._id, data)
        : testimonialService.submitTestimonial(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testimonials"] });
      toast.success(
        isEdit
          ? "Testimonial updated."
          : "Testimonial submitted successfully! It will be visible after approval."
      );
      if (!isEdit) resetForm();
      if (onSuccess) onSuccess();
    },
    onError: error => {
      toast.error(
        error.response?.data?.message ||
          (isEdit ? "Failed to update testimonial" : "Failed to submit testimonial")
      );
    },
  });

  const validateForm = () => {
    const newErrors = {};
    if (!formData.clientName) newErrors.clientName = "Name is required";
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email format";
    if (!formData.testimonialText) newErrors.testimonialText = "Testimonial text is required";
    if (!formData.companyName) newErrors.companyName = "Company name is required";
    if (!formData.position) newErrors.position = "Position is required";
    if (formData.rating < 1 || formData.rating > 5)
      newErrors.rating = "Rating must be between 1 and 5";

    // Validate image URL if provided
    if (formData.clientImageUrlInput && !isValidImageUrl(formData.clientImageUrlInput)) {
      newErrors.clientImageUrlInput = "Please enter a valid image URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const isValidImageUrl = url => {
    try {
      new URL(url);
      return url.match(/\.(jpeg|jpg|gif|png)$/) != null;
    } catch {
      return false;
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to submit a testimonial");
      return;
    }
    if (!validateForm()) return;

    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      // edit mode: an empty URL box must not wipe the existing photo
      if (isEdit && key === "clientImageUrlInput" && !formData[key]) return;
      formDataToSend.append(key, formData[key]);
    });
    if (image) {
      formDataToSend.append("clientImageFile", image);
    }

    saveMutation.mutate(formDataToSend);
  };

  const resetForm = () => {
    setFormData(prev => ({
      ...prev,
      testimonialText: "",
      companyName: "",
      position: "",
      rating: 5,
      projectLink: "",
      clientImageUrlInput: "",
    }));
    setImage(null);
    setImagePreview(null);
    setErrors({});
  };

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    // Update image preview when URL changes
    if (name === "clientImageUrlInput" && value) {
      if (isValidImageUrl(value)) {
        setImagePreview(value);
      } else {
        setImagePreview(null);
      }
    }
  };

  const handleImageChange = e => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      // Create preview for uploaded image
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      // Clear URL input when file is selected
      setFormData(prev => ({
        ...prev,
        clientImageUrlInput: "",
      }));
    }
  };

  if (!user) {
    return (
      <div className="text-center p-6 bg-[var(--background-paper)] rounded-lg shadow-lg">
        <p className="text-[var(--text-primary)]">Please login to submit a testimonial.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl mx-auto p-6 bg-[var(--background-paper)] rounded-lg shadow-lg"
    >
      <h2 className="text-2xl font-bold mb-6 text-[var(--text-primary)]">
        {isEdit ? "Edit Your Testimonial" : "Share Your Experience"}
      </h2>

      <div className="space-y-4">
        <div>
          <label htmlFor="tf-clientName" className="block text-[var(--text-primary)] mb-2">Name *</label>
          <input
            type="text"
            id="tf-clientName"
            name="clientName"
            value={formData.clientName}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border border-[var(--border-main)] bg-[var(--background-default)] text-[var(--text-primary)]"
          />
          {errors.clientName && <p className="text-red-500 text-sm mt-1">{errors.clientName}</p>}
        </div>

        <div>
          <label htmlFor="tf-email" className="block text-[var(--text-primary)] mb-2">Email *</label>
          <input
            type="email"
            id="tf-email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border border-[var(--border-main)] bg-[var(--background-default)] text-[var(--text-primary)]"
            readOnly
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="tf-companyName" className="block text-[var(--text-primary)] mb-2">Company Name *</label>
          <input
            type="text"
            id="tf-companyName"
            name="companyName"
            value={formData.companyName}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border border-[var(--border-main)] bg-[var(--background-default)] text-[var(--text-primary)]"
          />
          {errors.companyName && <p className="text-red-500 text-sm mt-1">{errors.companyName}</p>}
        </div>

        <div>
          <label htmlFor="tf-position" className="block text-[var(--text-primary)] mb-2">Position *</label>
          <input
            type="text"
            id="tf-position"
            name="position"
            value={formData.position}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border border-[var(--border-main)] bg-[var(--background-default)] text-[var(--text-primary)]"
          />
          {errors.position && <p className="text-red-500 text-sm mt-1">{errors.position}</p>}
        </div>

        <div>
          <label className="block text-[var(--text-primary)] mb-2">Rating *</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                aria-pressed={star === formData.rating}
                className="text-2xl"
              >
                <FaStar className={star <= formData.rating ? "text-yellow-400" : "text-gray-300"} />
              </button>
            ))}
          </div>
          {errors.rating && <p className="text-red-500 text-sm mt-1">{errors.rating}</p>}
        </div>

        <div>
          <label htmlFor="tf-testimonialText" className="block text-[var(--text-primary)] mb-2">Your Testimonial *</label>
          <textarea
            id="tf-testimonialText"
            name="testimonialText"
            value={formData.testimonialText}
            onChange={handleInputChange}
            rows="4"
            className="w-full px-4 py-2 rounded-lg border border-[var(--border-main)] bg-[var(--background-default)] text-[var(--text-primary)]"
          />
          {errors.testimonialText && (
            <p className="text-red-500 text-sm mt-1">{errors.testimonialText}</p>
          )}
        </div>

        <div>
          <label htmlFor="tf-projectLink" className="block text-[var(--text-primary)] mb-2">Project Link (Optional)</label>
          <input
            type="url"
            id="tf-projectLink"
            name="projectLink"
            value={formData.projectLink}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border border-[var(--border-main)] bg-[var(--background-default)] text-[var(--text-primary)]"
          />
        </div>

        {/* Image Section */}
        <div className="space-y-4">
          <div>
            <label className="block text-[var(--text-primary)] mb-2">Your Photo</label>
            <div className="flex flex-col gap-4">
              {/* Image URL Input */}
              <div>
                <label htmlFor="tf-clientImageUrlInput" className="block text-sm text-[var(--text-secondary)] mb-2">
                  Or provide an image URL
                </label>
                <input
                  type="url"
                  id="tf-clientImageUrlInput"
                  name="clientImageUrlInput"
                  value={formData.clientImageUrlInput}
                  onChange={handleInputChange}
                  placeholder="https://example.com/your-image.jpg"
                  className="w-full px-4 py-2 rounded-lg border border-[var(--border-main)] bg-[var(--background-default)] text-[var(--text-primary)]"
                />
                {errors.clientImageUrlInput && (
                  <p className="text-red-500 text-sm mt-1">{errors.clientImageUrlInput}</p>
                )}
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-2">
                  Or upload an image
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 px-4 py-2 bg-[var(--primary-main)] text-white rounded-lg cursor-pointer hover:bg-[var(--primary-dark)] transition-colors duration-300">
                    <FaImage />
                    <span>Choose Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                  {image && <span className="text-[var(--text-secondary)]">{image.name}</span>}
                </div>
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div className="mt-4">
                  <p className="text-sm text-[var(--text-secondary)] mb-2">Preview:</p>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-lg border border-[var(--border-main)]"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="py-3 px-6 rounded-lg border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)] transition-colors duration-300"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="flex-1 py-3 bg-[var(--primary-main)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors duration-300 disabled:opacity-50"
          >
            {saveMutation.isPending
              ? isEdit
                ? "Saving..."
                : "Submitting..."
              : isEdit
                ? "Save Changes"
                : "Submit Testimonial"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default TestimonialForm;
