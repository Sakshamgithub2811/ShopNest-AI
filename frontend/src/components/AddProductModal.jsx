import { useState, useEffect } from 'react';
import {
  X,
  UploadCloud,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Tag,
  IndianRupee,
  Boxes,
  Plus,
  Pencil,
  Save,
  Sparkles,
} from 'lucide-react';
import API from '../services/api';
import { ELECTRONICS_SUBCATEGORIES, getProductSubcategory } from '../utils/categories';

const EMPTY_FORM = {
  name: '',
  category: 'Electronics',
  subcategory: 'Mobile',
  price: '',
  stock: '',
  description: '',
  image_url: '',
  public_id: '',
};

export const AddProductModal = ({ isOpen, onClose, onProductAdded, productToEdit = null }) => {
  const isEditMode = Boolean(productToEdit);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const [uploading, setUploading] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || '',
        category: productToEdit.category || 'Electronics',
        subcategory: getProductSubcategory(productToEdit),
        price: productToEdit.price !== undefined ? String(productToEdit.price) : '',
        stock: productToEdit.stock !== undefined ? String(productToEdit.stock) : '',
        description: productToEdit.description || '',
        image_url: productToEdit.image_url || '',
        public_id: productToEdit.public_id || '',
      });
    } else {
      setFormData(EMPTY_FORM);
    }
  }, [isOpen, productToEdit]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  // ✨ Generate Product Description via Gemini AI (POST /api/ai/generate-description)
  const handleGenerateDescription = async () => {
    if (!formData.name.trim()) {
      setError('Please enter Product Title first so Gemini AI can generate a description.');
      return;
    }

    try {
      setGeneratingAI(true);
      setError('');

      const { data } = await API.post('/ai/generate-description', {
        name: formData.name.trim(),
        category: `Electronics (${formData.subcategory || 'Mobile'})`,
        keywords: formData.description.trim(),
      });

      if (data.success && data.data) {
        const { description, features = [] } = data.data;
        const limitedHighlights = Array.isArray(features) ? features.slice(0, 2) : [];
        const formattedText =
          limitedHighlights.length > 0
            ? `${description}\n\nKey Highlights:\n${limitedHighlights.map((f) => `• ${f}`).join('\n')}`
            : description;

        setFormData((prev) => ({ ...prev, description: formattedText || prev.description }));
      }
    } catch (err) {
      console.error('AI description generation failed:', err);
      setError(err.response?.data?.message || 'Failed to generate description with Gemini AI.');
    } finally {
      setGeneratingAI(false);
    }
  };

  // Direct Cloudinary Stream Upload
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, WEBP).');
      return;
    }

    const uploadData = new FormData();
    uploadData.append('image', file);

    try {
      setUploading(true);
      setError('');
      const { data } = await API.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.success) {
        setFormData((prev) => ({
          ...prev,
          image_url: data.url,
          public_id: data.public_id || '',
        }));
      }
    } catch (err) {
      console.error('Image upload failed:', err);
      setError(err.response?.data?.message || 'Failed to upload image to Cloudinary.');
    } finally {
      setUploading(false);
    }
  };

  // Submit Product to MongoDB (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      formData.price === '' ||
      Number(formData.price) <= 0 ||
      formData.stock === '' ||
      Number(formData.stock) < 0 ||
      !formData.description.trim() ||
      !formData.image_url
    ) {
      setError('Please fill in all fields (valid price & stock) and upload a product image.');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      category: 'Electronics',
      subcategory: formData.subcategory || 'Mobile',
      price: Number(formData.price),
      stock: Number(formData.stock),
      description: formData.description.trim(),
      image_url: formData.image_url,
      public_id: formData.public_id,
    };

    try {
      setSubmitting(true);
      setError('');

      if (isEditMode) {
        await API.put(`/products/${productToEdit._id}`, payload);
      } else {
        await API.post('/products', payload);
      }

      setFormData(EMPTY_FORM);
      onProductAdded();
      onClose();
    } catch (err) {
      console.error('Save product failed:', err);
      setError(
        err.response?.data?.message ||
          (isEditMode ? 'Failed to update product.' : 'Failed to create product.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-100 z-10 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-xs">
              {isEditMode ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isEditMode ? 'Edit Product' : 'Add New Smart Gear'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isEditMode ? 'Update details, stock or product photo' : 'Publish product to ShopNest catalog'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          {/* Cloudinary Image Upload Dropzone */}
          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">
              Product Image (Cloudinary CDN)
            </label>
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:border-indigo-400 transition-colors relative bg-slate-50/60">
              {formData.image_url ? (
                <div className="flex flex-col items-center">
                  <img
                    src={formData.image_url}
                    alt="Preview"
                    className="w-24 h-24 object-contain rounded-xl bg-white border border-slate-200 p-1 mb-2 shadow-xs"
                  />
                  <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Uploaded to Cloudinary CDN</span>
                  </div>
                  <label className="mt-2 text-indigo-600 font-semibold cursor-pointer hover:underline text-[11px]">
                    Change Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center cursor-pointer py-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
                    {uploading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <UploadCloud className="w-5 h-5" />
                    )}
                  </div>
                  <span className="font-bold text-slate-700">
                    {uploading ? 'Streaming to Cloudinary...' : 'Click to select image file'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    Supports high-resolution PNG, JPG, WEBP
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Product Name */}
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Product Title</label>
            <div className="relative">
              <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Nothing Ear (2) Transparent Wireless Earbuds"
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900"
              />
            </div>
          </div>

          {/* Sub-Category & Price & Stock (3 Columns) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Electronics Type
              </label>
              <select
                name="subcategory"
                value={formData.subcategory}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900 bg-slate-50 font-semibold cursor-pointer"
              >
                {ELECTRONICS_SUBCATEGORIES.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Price (₹)</label>
              <div className="relative">
                <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="number"
                  name="price"
                  min="1"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="9999"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Initial Stock</label>
              <div className="relative">
                <Boxes className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="number"
                  name="stock"
                  min="0"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="25"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-slate-700">Description &amp; Specs</label>
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={generatingAI}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 text-indigo-700 font-bold text-[11px] transition-all cursor-pointer disabled:opacity-50"
                title="Generate description from Product Title (and any rough keywords typed below)"
              >
                {generatingAI ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-indigo-600" />
                    <span>Generate with Gemini AI</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              name="description"
              rows="5"
              value={formData.description}
              onChange={handleChange}
              placeholder="Hi-Res Audio with LHDC 5.0, Custom 11.6mm driver... (Tip: Type rough keywords & click 'Generate with Gemini AI')"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900 leading-relaxed"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading || generatingAI}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold flex items-center gap-2 transition-all shadow-xs cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{isEditMode ? 'Updating...' : 'Publishing...'}</span>
                </>
              ) : isEditMode ? (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Publish Product</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProductModal;
