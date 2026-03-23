import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userChallengeAPI } from '../../services/api';
import { useToast } from '../common/Toast';

/**
 * CompleteForm Component
 * Form to submit challenge completion with proof
 * Author: Nishitha Thatha Anil
 */
const CompleteForm = ({ userChallengeId, challenge, onComplete }) => {
  const navigate = useNavigate();
  const { show: showToast } = useToast();
  const [formData, setFormData] = useState({
    quantity: '',
    location: '',
    impact_description: '',
    notes: '',
  });
  const [proofFiles, setProofFiles] = useState([]);
  const [proofPreviews, setProofPreviews] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Handle form field changes
   */
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear error for this field
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  /**
   * Handle proof file selection
   */
  const handleProofChange = (e) => {
    const files = Array.from(e.target.files);

    if (proofFiles.length + files.length > 5) {
      showToast('You can upload up to 5 proof files', 'warning');
      return;
    }

    // Create preview URLs
    const newPreviews = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith('image/') ? 'image' : 'document',
    }));

    setProofFiles([...proofFiles, ...files]);
    setProofPreviews([...proofPreviews, ...newPreviews]);
  };

  /**
   * Remove proof file
   */
  const handleRemoveProof = (index) => {
    const newFiles = proofFiles.filter((_, i) => i !== index);
    const newPreviews = proofPreviews.filter((_, i) => i !== index);

    // Revoke old URL
    URL.revokeObjectURL(proofPreviews[index].preview);

    setProofFiles(newFiles);
    setProofPreviews(newPreviews);
  };

  /**
   * Validate form
   */
  const validateForm = () => {
    const errors = {};

    if (!formData.quantity || formData.quantity <= 0) {
      errors.quantity = 'Please enter a valid quantity';
    }

    if (!formData.impact_description.trim()) {
      errors.impact_description = 'Please describe your impact';
    }

    if (proofFiles.length === 0) {
      errors.proof = 'Please upload at least one proof file (photo or document)';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      // Prepare completion data
      const completionData = {
        quantity: parseFloat(formData.quantity),
        location: formData.location.trim() || null,
        impact_description: formData.impact_description.trim(),
        notes: formData.notes.trim() || null,
        completed: true,
        completed_at: new Date().toISOString(),
      };

      // TODO: Upload proof files to server
      // In production, upload files to storage service (S3, Cloudinary, etc.)
      // and include URLs in completionData.proof_url
      // For now, we'll submit without proof URLs

      const response = await userChallengeAPI.complete(userChallengeId, completionData);

      if (response.success) {
        // Notify parent component
        if (onComplete) {
          onComplete(response.data);
        }

        // Navigate to success page or profile
        navigate('/challenges/my', {
          state: { message: 'Challenge completed successfully! Pending verification.' },
        });
      }
    } catch (err) {
      console.error('Error completing challenge:', err);
      setError(err.message || 'Failed to submit completion. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Cleanup preview URLs on unmount
   */
  React.useEffect(() => {
    return () => {
      proofPreviews.forEach((preview) => URL.revokeObjectURL(preview.preview));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-6">Complete Challenge</h3>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Quantity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Quantity {challenge?.impactUnit && `(${challenge.impactUnit})`}
            <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.quantity}
            onChange={(e) => handleChange('quantity', e.target.value)}
            placeholder="e.g., 5"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              formErrors.quantity ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={submitting}
          />
          {formErrors.quantity && (
            <p className="mt-1 text-sm text-red-600">{formErrors.quantity}</p>
          )}
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location (Optional)
          </label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => handleChange('location', e.target.value)}
            placeholder="e.g., San Francisco, CA"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={submitting}
          />
          <p className="mt-1 text-xs text-gray-500">Where did you complete this challenge?</p>
        </div>

        {/* Impact Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Impact Description <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.impact_description}
            onChange={(e) => handleChange('impact_description', e.target.value)}
            placeholder="Describe the impact you made..."
            rows="4"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              formErrors.impact_description ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={submitting}
          />
          {formErrors.impact_description && (
            <p className="mt-1 text-sm text-red-600">{formErrors.impact_description}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Explain how you completed the challenge and what difference it made
          </p>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Notes (Optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Any additional information..."
            rows="3"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={submitting}
          />
        </div>

        {/* Proof Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Proof of Completion <span className="text-red-500">*</span>
          </label>

          {/* Proof Previews */}
          {proofPreviews.length > 0 && (
            <div className="mb-4 grid grid-cols-2 md:grid-cols-3 gap-3">
              {proofPreviews.map((preview, index) => (
                <div key={preview.preview} className="relative">
                  {preview.type === 'image' ? (
                    <img
                      src={preview.preview}
                      alt={`Proof ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border border-gray-300"
                    />
                  ) : (
                    <div className="w-full h-32 flex items-center justify-center bg-gray-100 rounded-lg border border-gray-300">
                      <div className="text-center">
                        <svg
                          className="w-8 h-8 mx-auto text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <p className="text-xs text-gray-600 mt-1">
                          {preview.file.name.substring(0, 15)}...
                        </p>
                      </div>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveProof(index)}
                    className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                    aria-label={`Remove file ${index + 1}`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

          {/* Upload Button */}
          <input
            type="file"
            id="proof-upload"
            accept="image/*,.pdf,.doc,.docx"
            multiple
            onChange={handleProofChange}
            className="hidden"
            disabled={submitting || proofFiles.length >= 5}
          />
          <label
            htmlFor="proof-upload"
            className={`inline-flex items-center space-x-2 px-6 py-3 rounded-lg font-medium cursor-pointer transition-colors ${
              proofFiles.length >= 5
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <span>{proofFiles.length >= 5 ? 'Max 5 files' : 'Upload Photos/Documents'}</span>
          </label>

          {formErrors.proof && <p className="mt-2 text-sm text-red-600">{formErrors.proof}</p>}

          <p className="mt-2 text-xs text-gray-500">
            Upload photos or documents that prove you completed this challenge (max 5 files)
          </p>
        </div>

        {/* Submit Buttons */}
        <div className="flex space-x-4 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Submitting...' : 'Submit Completion'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompleteForm;
