import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { postAPI, sdgAPI, challengeAPI } from '../../services/api';
import UserAvatar from './UserAvatar';
import { useToast } from '../common/Toast';

/**
 * PostCreate Component
 * Create new posts with images, SDG tags, and challenge links
 * Author: Nishitha Thatha Anil
 */
const PostCreate = ({ onPostCreated, defaultChallengeId = null }) => {
  const { user, isAuthenticated } = useAuth();
  const { show: showToast } = useToast();
  const [caption, setCaption] = useState('');
  const [selectedSDG, setSelectedSDG] = useState('');
  const [selectedChallenge, setSelectedChallenge] = useState(defaultChallengeId || '');
  const [visibility, setVisibility] = useState('PUBLIC');
  const [images, setImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [sdgs, setSDGs] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  // Fetch SDGs and Challenges on mount
  useEffect(() => {
    fetchData();
  }, []);

  /**
   * Fetch SDGs and Challenges
   */
  const fetchData = async () => {
    try {
      setLoadingData(true);
      const [sdgResponse, challengeResponse] = await Promise.all([
        sdgAPI.getAll(),
        challengeAPI.getAll({ limit: 100 }),
      ]);

      if (sdgResponse.success) {
        setSDGs(sdgResponse.data || []);
      }

      if (challengeResponse.success) {
        setChallenges(challengeResponse.data || []);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  /**
   * Handle image selection
   */
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    if (images.length + files.length > 4) {
      showToast('You can only upload up to 4 images per post', 'warning');
      return;
    }

    // Create preview URLs
    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages([...images, ...newImages]);
    setImageFiles([...imageFiles, ...files]);
  };

  /**
   * Remove image
   */
  const handleRemoveImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    const newFiles = imageFiles.filter((_, i) => i !== index);

    // Revoke old URL
    URL.revokeObjectURL(images[index].preview);

    setImages(newImages);
    setImageFiles(newFiles);
  };

  /**
   * Handle post submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated || !user) {
      showToast('Please login to create posts', 'warning');
      return;
    }

    if (!caption.trim() && images.length === 0) {
      setError('Please add a caption or at least one image');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Prepare post data
      const postData = {
        caption: caption.trim() || null,
        sdgId: selectedSDG || null,
        challengeId: selectedChallenge || null,
        visibility: visibility,
        images: [],
      };

      // TODO: Implement image upload to server
      // For now, we'll create post without images
      // In production, you'd upload images to a storage service (S3, Cloudinary, etc.)
      // and get back URLs to include in postData.images

      const response = await postAPI.create(postData);

      if (response.success) {
        // Reset form
        setCaption('');
        setSelectedSDG('');
        setSelectedChallenge(defaultChallengeId || '');
        setVisibility('PUBLIC');
        setImages([]);
        setImageFiles([]);
        setExpanded(false);

        // Notify parent component
        if (onPostCreated) {
          onPostCreated(response.data);
        }
      }
    } catch (err) {
      console.error('Error creating post:', err);
      setError('Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Cleanup preview URLs on unmount
   */
  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.preview));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <p className="text-center text-gray-600">Please login to create posts</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Post Input */}
      <div className="flex space-x-3">
        <UserAvatar user={user} size="md" />

        <div className="flex-1">
          {/* Caption Input */}
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onFocus={() => setExpanded(true)}
            placeholder={`What's on your mind, ${user?.name?.split(' ')[0] || 'User'}?`}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={expanded ? 4 : 2}
            disabled={loading}
          />

          {/* Expanded Options */}
          {expanded && (
            <div className="mt-4 space-y-4">
              {/* Image Preview */}
              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {images.map((image, index) => (
                    <div key={image.preview} className="relative">
                      <img
                        src={image.preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-40 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                        aria-label={`Remove image ${index + 1}`}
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
                    </div>
                  ))}
                </div>
              )}

              {/* Options Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* SDG Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    SDG (Optional)
                  </label>
                  <select
                    value={selectedSDG}
                    onChange={(e) => setSelectedSDG(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading || loadingData}
                  >
                    <option value="">No SDG</option>
                    {sdgs.map((sdg) => (
                      <option key={sdg.id} value={sdg.id}>
                        SDG {sdg.sdgNumber}: {sdg.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Challenge Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Challenge (Optional)
                  </label>
                  <select
                    value={selectedChallenge}
                    onChange={(e) => setSelectedChallenge(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading || loadingData}
                  >
                    <option value="">No Challenge</option>
                    {challenges.map((challenge) => (
                      <option key={challenge.id} value={challenge.id}>
                        {challenge.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Visibility Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Visibility</label>
                <div className="flex space-x-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      value="PUBLIC"
                      checked={visibility === 'PUBLIC'}
                      onChange={(e) => setVisibility(e.target.value)}
                      className="text-blue-600 focus:ring-blue-500"
                      disabled={loading}
                    />
                    <span className="text-sm text-gray-700">Public</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      value="PRIVATE"
                      checked={visibility === 'PRIVATE'}
                      onChange={(e) => setVisibility(e.target.value)}
                      className="text-blue-600 focus:ring-blue-500"
                      disabled={loading}
                    />
                    <span className="text-sm text-gray-700">Private</span>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                {/* Add Image Button */}
                <div>
                  <input
                    type="file"
                    id="post-images"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={loading || images.length >= 4}
                  />
                  <label
                    htmlFor="post-images"
                    className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium cursor-pointer transition-colors ${
                      images.length >= 4
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span className="text-sm">
                      {images.length >= 4 ? 'Max 4 images' : 'Add Photos'}
                    </span>
                  </label>
                </div>

                {/* Submit Buttons */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setExpanded(false);
                      setCaption('');
                      setImages([]);
                      setImageFiles([]);
                      setSelectedSDG('');
                      setSelectedChallenge(defaultChallengeId || '');
                      setVisibility('PUBLIC');
                      setError(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading || (!caption.trim() && images.length === 0)}
                    className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Posting...' : 'Post'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostCreate;
