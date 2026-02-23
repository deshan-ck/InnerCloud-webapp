import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { GET_JOB_REQUEST_ROUTE, UPDATE_JOB_REQUEST_ROUTE } from "../../../../utils/constants";
import Navbar from "../../../../components/Navbar";
import Footer from "../../../../components/Footer";
import { categories } from "../../../../utils/categories";

function EditJobRequest() {
  const router = useRouter();
  const { id } = router.query;
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    subcategory: "",
    requiredSkills: [],
    deliverables: "",
    timeline: "",
    budgetMin: "",
    budgetMax: "",
  });
  const [attachments, setAttachments] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      fetchRequest();
    }
  }, [id]);

  const fetchRequest = async () => {
    try {
      setLoading(true);
      const response = await axios.get(GET_JOB_REQUEST_ROUTE(id), {
        withCredentials: true,
      });
      const req = response.data.jobRequest;
      setFormData({
        title: req.title || "",
        description: req.description || "",
        category: req.category || "",
        subcategory: req.subcategory || "",
        requiredSkills: req.requiredSkills || [],
        deliverables: req.deliverables || "",
        timeline: req.timeline?.toString() || "",
        budgetMin: req.budgetMin?.toString() || "",
        budgetMax: req.budgetMax?.toString() || "",
      });
    } catch (error) {
      console.error("Error fetching request:", error);
      alert("Failed to load job request");
      router.push("/buyer/requests");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.requiredSkills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        requiredSkills: [...prev.requiredSkills, skillInput.trim()]
      }));
      setSkillInput("");
    }
  };

  const removeSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(s => s !== skill)
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + attachments.length > 5) {
      setError("Maximum 5 files allowed");
      return;
    }
    setAttachments(prev => [...prev, ...files]);
  };

  const removeFile = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("category", formData.category);
      data.append("subcategory", formData.subcategory);
      data.append("requiredSkills", JSON.stringify(formData.requiredSkills));
      data.append("deliverables", formData.deliverables);
      data.append("timeline", formData.timeline);
      data.append("budgetMin", formData.budgetMin);
      data.append("budgetMax", formData.budgetMax);

      attachments.forEach(file => {
        data.append("attachments", file);
      });

      await axios.put(UPDATE_JOB_REQUEST_ROUTE(id), data, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      router.push("/buyer/requests");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update job request");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto py-8 px-4">
        <button
          onClick={() => router.push("/buyer/requests")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Requests
        </button>

        <h1 className="text-3xl font-bold mb-6">Edit Job Request</h1>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">Job Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full border rounded px-3 py-2"
              placeholder="E.g., Build a responsive e-commerce website"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={6}
              className="w-full border rounded px-3 py-2"
              placeholder="Describe your project requirements in detail..."
              required
            />
          </div>

          {/* Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full border rounded px-3 py-2"
                required
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat.name} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Subcategory</label>
              <input
                type="text"
                name="subcategory"
                value={formData.subcategory}
                onChange={handleInputChange}
                className="w-full border rounded px-3 py-2"
                placeholder="E.g., Web Development"
              />
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium mb-2">Required Skills *</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                className="flex-1 border rounded px-3 py-2"
                placeholder="Type skill and press Enter"
              />
              <button
                type="button"
                onClick={addSkill}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.requiredSkills.map(skill => (
                <span key={skill} className="bg-gray-100 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Deliverables */}
          <div>
            <label className="block text-sm font-medium mb-2">Deliverables *</label>
            <textarea
              name="deliverables"
              value={formData.deliverables}
              onChange={handleInputChange}
              rows={3}
              className="w-full border rounded px-3 py-2"
              placeholder="What should the freelancer deliver?"
              required
            />
          </div>

          {/* Timeline & Budget */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Timeline (days) *</label>
              <input
                type="number"
                name="timeline"
                value={formData.timeline}
                onChange={handleInputChange}
                className="w-full border rounded px-3 py-2"
                placeholder="30"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Min Budget ($) *</label>
              <input
                type="number"
                name="budgetMin"
                value={formData.budgetMin}
                onChange={handleInputChange}
                className="w-full border rounded px-3 py-2"
                placeholder="500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Max Budget ($) *</label>
              <input
                type="number"
                name="budgetMax"
                value={formData.budgetMax}
                onChange={handleInputChange}
                className="w-full border rounded px-3 py-2"
                placeholder="1000"
                required
              />
            </div>
          </div>

          {/* File Attachments */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Add New Attachments (Max 5 files, 10MB each)
            </label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="w-full border rounded px-3 py-2"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip"
            />
            {attachments.length > 0 && (
              <div className="mt-2 space-y-1">
                {attachments.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                    <span className="text-sm">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 justify-end">
            <button
              type="button"
              onClick={() => router.push("/buyer/requests")}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="px-8 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}

export default EditJobRequest;
