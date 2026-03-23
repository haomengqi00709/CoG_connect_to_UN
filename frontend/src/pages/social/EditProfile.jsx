import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/api';
import SkeletonCard from '../../components/common/SkeletonCard';
import useNerdStats from '../../hooks/useNerdStats';

/**
 * EditProfile Page
 * Edit user profile information
 * Author: Nishitha Thatha Anil
 */
const EditProfile = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, updateUser } = useAuth();
  const { toggle: toggleNerdStats, storageEnabled: nerdStatsEnabled } = useNerdStats();

  // Avatar is a File — kept outside Formik since Formik is for serialisable values
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarError, setAvatarError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Redirect if not authenticated — only runs once on mount
  useEffect(() => {
    if (!isAuthenticated || !user) navigate('/login');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const formik = useFormik({
    enableReinitialize: true, // re-populate when user loads from context
    initialValues: {
      name: user?.name ?? '',
      username: user?.username ?? '',
      bio: user?.bio ?? '',
    },
    validate: (values) => {
      const errors = {};
      if (!values.name.trim()) {
        errors.name = 'Name is required';
      } else if (values.name.trim().length < 2) {
        errors.name = 'Name must be at least 2 characters';
      }
      if (!values.username.trim()) {
        errors.username = 'Username is required';
      } else if (values.username.trim().length < 3) {
        errors.username = 'Username must be at least 3 characters';
      } else if (!/^[a-zA-Z0-9_]+$/.test(values.username)) {
        errors.username = 'Username can only contain letters, numbers, and underscores';
      }
      if (values.bio.length > 500) {
        errors.bio = 'Bio must be less than 500 characters';
      }
      return errors;
    },
    onSubmit: async (values, { setSubmitting }) => {
      setSubmitError(null);
      setSuccess(false);
      try {
        // TODO: Upload avatarFile to S3 via services/s3Service when wired to frontend
        const response = await userAPI.update(user.id, {
          name: values.name.trim(),
          username: values.username.trim(),
          bio: values.bio.trim() || null,
        });
        if (response.success) {
          updateUser(response.data);
          setSuccess(true);
          setTimeout(() => navigate(`/profile/${user.id}`), 2000);
        }
      } catch (err) {
        console.error('Error updating profile:', err);
        setSubmitError(err.message || 'Failed to update profile. Please try again.');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Image size must be less than 5MB');
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setAvatarError(null);
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  // Initialise avatar preview from existing user avatar
  useEffect(() => {
    if (user?.avatarUrl && !avatarPreview) setAvatarPreview(user.avatarUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-6 max-w-3xl">
          <div className="h-5 w-28 bg-gray-200 rounded animate-skeleton mb-6" />
          <SkeletonCard lines={6} height="h-12" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        {/* Page Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="text-blue-600 hover:text-blue-700 font-medium mb-4 inline-flex items-center"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Profile
          </button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Profile</h1>
          <p className="text-gray-600">Update your profile information</p>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3">
            <svg
              className="w-6 h-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-green-800">Profile updated successfully! Redirecting...</p>
          </div>
        )}

        {submitError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{submitError}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-6">
          <form onSubmit={formik.handleSubmit} className="space-y-6">
            {/* Avatar Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Profile Picture
              </label>
              <div className="flex items-center space-x-6">
                <div className="relative">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Avatar preview"
                      className="w-24 h-24 rounded-full object-cover border-2 border-gray-300"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center text-white text-3xl font-bold">
                      {formik.values.name.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="absolute -top-2 -right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                      aria-label="Remove avatar"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    id="avatar-upload"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 cursor-pointer transition-colors"
                  >
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    Upload Photo
                  </label>
                  {avatarError && <p className="mt-2 text-sm text-red-600">{avatarError}</p>}
                  <p className="mt-2 text-xs text-gray-500">JPG, PNG or GIF. Max size 5MB.</p>
                </div>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...formik.getFieldProps('name')}
                placeholder="Your full name"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formik.touched.name && formik.errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                disabled={formik.isSubmitting}
              />
              {formik.touched.name && formik.errors.name && (
                <p className="mt-1 text-sm text-red-600">{formik.errors.name}</p>
              )}
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-gray-500">@</span>
                <input
                  type="text"
                  {...formik.getFieldProps('username')}
                  placeholder="username"
                  className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    formik.touched.username && formik.errors.username
                      ? 'border-red-500'
                      : 'border-gray-300'
                  }`}
                  disabled={formik.isSubmitting}
                />
              </div>
              {formik.touched.username && formik.errors.username && (
                <p className="mt-1 text-sm text-red-600">{formik.errors.username}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                Only letters, numbers, and underscores. Min 3 characters.
              </p>
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
              <textarea
                {...formik.getFieldProps('bio')}
                placeholder="Tell us about yourself..."
                rows="4"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formik.touched.bio && formik.errors.bio ? 'border-red-500' : 'border-gray-300'
                }`}
                disabled={formik.isSubmitting}
              />
              {formik.touched.bio && formik.errors.bio && (
                <p className="mt-1 text-sm text-red-600">{formik.errors.bio}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                {formik.values.bio.length}/500 characters
              </p>
            </div>

            {/* Nerd Stats */}
            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-700">Enable Nerd Stats</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Shows SQL queries and API details on charts in Advanced Analytics. Also activate
                    with <code className="bg-gray-100 px-1 rounded">?nerdstats=true</code> in the
                    URL.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleNerdStats}
                  className={`
                    relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                    focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                    ${nerdStatsEnabled ? 'bg-indigo-600' : 'bg-gray-200'}
                  `}
                  aria-label="Toggle Nerd Stats"
                >
                  <span
                    className={`
                      inline-block h-4 w-4 rounded-full bg-white shadow transition-transform
                      ${nerdStatsEnabled ? 'translate-x-6' : 'translate-x-1'}
                    `}
                  />
                </button>
              </div>
              {nerdStatsEnabled && (
                <p className="mt-2 text-xs text-indigo-600 font-medium">
                  Nerd Stats are on — look for the &lt;/&gt; button on each chart in Advanced
                  Analytics.
                </p>
              )}
            </div>

            {/* Submit Buttons */}
            <div className="flex space-x-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                disabled={formik.isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formik.isSubmitting}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {formik.isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
