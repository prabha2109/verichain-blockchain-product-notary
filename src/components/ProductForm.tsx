import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Package, Calendar, Tag, DollarSign, Layers, PlusCircle, CheckCircle, Sparkles, Wand2, Box, Palette, ChevronRight, Loader2, Upload, Image as ImageIcon, Trash2 } from 'lucide-react';
import { ProductData } from '../types';
import { addProductToBlockchain } from '../services/productService';
import { generateProductDescription, generateDesignConcepts } from '../services/aiService';
import { QRCodeSVG } from 'qrcode.react';
import { cn } from '../lib/utils';

interface ProductFormProps {
  manufacturerId: string;
  onComplete: () => void;
}

export default function ProductForm({ manufacturerId, onComplete }: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [successBlock, setSuccessBlock] = useState<any>(null);
  const [generatingDesc, setGeneratingDesc] = useState(false);
  
  const [designConcepts, setDesignConcepts] = useState<any[]>([]);
  const [generatingConcepts, setGeneratingConcepts] = useState(false);
  const [selectedConceptIndex, setSelectedConceptIndex] = useState<number | null>(null);
  
  const [formData, setFormData] = useState<ProductData>({
    brand: '',
    name: '',
    batch: '',
    manufacturingDate: '',
    expiryDate: '',
    productId: Math.random().toString(36).substring(7).toUpperCase(),
    price: '',
    size: '',
    type: '',
    description: '',
    imageUrl: '',
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800000) { // Keep under 800KB for Base64 efficiency in one doc
        alert("Image too large. Please select an image under 800KB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const block = await addProductToBlockchain(formData, manufacturerId);
      setSuccessBlock(block);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAIDescription = async () => {
    if (!formData.name || !formData.brand || !formData.type) {
      alert("Please enter Product Name, Brand, and Type first to generate a description.");
      return;
    }
    setGeneratingDesc(true);
    try {
      const desc = await generateProductDescription(formData.name, formData.brand, formData.type);
      setFormData(prev => ({ ...prev, description: desc }));
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingDesc(false);
    }
  };

  const handleGenerateConcepts = async () => {
    if (!formData.name || !formData.type) {
      alert("Please enter both Product Name and Category to generate design concepts.");
      return;
    }
    setGeneratingConcepts(true);
    try {
      const concepts = await generateDesignConcepts(formData.name, formData.type);
      setDesignConcepts(concepts);
      setSelectedConceptIndex(null);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingConcepts(false);
    }
  };

  if (successBlock) {
    const verifyUrl = `${window.location.origin}/verify/${successBlock.hash}`;
    
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-2xl border border-gray-100 text-center"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 mb-6">
          <CheckCircle className="h-10 w-10" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Block Notarized!</h2>
        <p className="text-gray-500 mb-8">Product successfully added to the immutable ledger.</p>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 bg-gray-50 p-8 rounded-2xl border border-gray-200 mb-8">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <QRCodeSVG value={verifyUrl} size={180} level="H" includeMargin />
          </div>
          <div className="text-left space-y-4 max-w-sm">
            <div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Blockchain Hash</div>
              <div className="text-sm font-mono break-all text-blue-600 bg-blue-50 p-2 rounded mt-1">{successBlock.hash}</div>
            </div>
            <div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Verification URL</div>
              <div className="text-sm text-gray-600 break-all truncate underline mt-1">{verifyUrl}</div>
            </div>
          </div>
        </div>

        <button
          onClick={onComplete}
          className="w-full rounded-xl bg-gray-900 px-6 py-3.5 font-semibold text-white hover:bg-gray-800 transition-all"
        >
          Return to Dashboard
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-sm border border-gray-100"
    >
      <div className="mb-8 border-b border-gray-100 pb-6">
        <h2 className="text-2xl font-bold text-gray-900">Register New Product</h2>
        <p className="text-gray-500">All data entered here will be cryptographically hashed and stored on-chain.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload Section */}
        <div className="space-y-4">
          <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            Product Media
          </label>
          <div className="flex flex-col sm:flex-row gap-6">
            <div className={cn(
              "relative flex-shrink-0 h-48 w-48 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center overflow-hidden bg-gray-50",
              formData.imageUrl ? "border-blue-200" : "border-gray-200 hover:border-blue-400 hover:bg-blue-50/30"
            )}>
              {formData.imageUrl ? (
                <>
                  <img src={formData.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFormData(p => ({ ...p, imageUrl: '' }))}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600 text-white shadow-lg hover:bg-red-700 transition-colors"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-gray-300 mb-2" />
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 text-center">
                    Drag or Click to Upload
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </>
              )}
            </div>
            <div className="flex-1 space-y-3 py-2">
              <h4 className="font-bold text-gray-900 text-sm">Visual Verification</h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Adding an official product photo helps consumers verify the physical appearance. 
                Images are notarized alongside the metadata for maximum security.
              </p>
              <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono">
                <ImageIcon className="h-3 w-3" />
                MAX 800KB • AI-SECURE
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Tag className="h-4 w-4" /> Brand
            </label>
            <input
              required
              type="text"
              placeholder="e.g. PharmaCorp"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
              value={formData.brand}
              onChange={e => setFormData({...formData, brand: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Package className="h-4 w-4" /> Product Name
            </label>
            <input
              required
              type="text"
              placeholder="e.g. LifeCure Plus"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Layers className="h-4 w-4" /> Batch Number
            </label>
            <input
              required
              type="text"
              placeholder="e.g. BATCH-2024-001"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
              value={formData.batch}
              onChange={e => setFormData({...formData, batch: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Package className="h-4 w-4" /> Product ID (Auto-generated)
            </label>
            <input
              readOnly
              type="text"
              className="w-full rounded-xl border border-gray-100 bg-gray-50 p-3 text-gray-500"
              value={formData.productId}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Manufacturing Date
            </label>
            <input
              required
              type="date"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
              value={formData.manufacturingDate}
              onChange={e => setFormData({...formData, manufacturingDate: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Expiry Date
            </label>
            <input
              required
              type="date"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
              value={formData.expiryDate}
              onChange={e => setFormData({...formData, expiryDate: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <DollarSign className="h-4 w-4" /> Price
            </label>
            <input
              required
              type="text"
              placeholder="e.g. $50.00"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
              value={formData.price}
              onChange={e => setFormData({...formData, price: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Layers className="h-4 w-4" /> Size / Weight
            </label>
            <input
              required
              type="text"
              placeholder="e.g. 500mg, 10-pack"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
              value={formData.size}
              onChange={e => setFormData({...formData, size: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
               Category / Type
            </label>
            <input
              required
              type="text"
              placeholder="e.g. Medicine, Electronics, Luxury"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
              value={formData.type || ''}
              onChange={e => setFormData({...formData, type: e.target.value})}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-gray-700">Product Description</label>
            <button
              type="button"
              onClick={handleAIDescription}
              disabled={generatingDesc}
              className="flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-700 disabled:opacity-50 transition-colors"
            >
              {generatingDesc ? (
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
              ) : (
                <Sparkles className="h-3 w-3" />
              )}
              {generatingDesc ? 'Generating...' : 'AI Generate Description'}
            </button>
          </div>
          <div className="relative">
            <textarea
              placeholder="Brief overview of the product for the ledger..."
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all min-h-[100px] resize-none"
              value={formData.description || ''}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
            <div className="absolute bottom-3 right-3 text-[10px] text-gray-400 font-mono">
              {(formData.description || '').length}/200
            </div>
          </div>
        </div>

        {/* AI Concept Studio Section */}
        <div className="mt-8 rounded-3xl border border-purple-100 bg-purple-50/30 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-white shadow-lg shadow-purple-600/20">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">AI Design Studio</h3>
                <p className="text-xs text-gray-500 font-medium">Generate aesthetic concept variations</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleGenerateConcepts}
              disabled={generatingConcepts}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/20 transition-all hover:bg-purple-700 disabled:opacity-50"
            >
              {generatingConcepts ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              {generatingConcepts ? 'Scanning Trends...' : 'Generate Variations'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AnimatePresence mode="popLayout">
              {generatingConcepts ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={`skeleton-${i}`} className="h-48 rounded-2xl bg-white/50 border border-purple-100 animate-pulse flex items-center justify-center">
                    <Box className="h-8 w-8 text-purple-200" />
                  </div>
                ))
              ) : designConcepts.length > 0 ? (
                designConcepts.map((concept, index) => (
                  <motion.div
                    key={concept.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => setSelectedConceptIndex(index)}
                    className={cn(
                      "cursor-pointer group relative overflow-hidden rounded-2xl border transition-all duration-300",
                      selectedConceptIndex === index 
                        ? "bg-white border-purple-400 shadow-xl ring-2 ring-purple-100" 
                        : "bg-white border-gray-100 hover:border-purple-200 hover:shadow-lg"
                    )}
                  >
                    <div className="aspect-square relative overflow-hidden bg-gray-50">
                      <img
                        src={`https://picsum.photos/seed/${concept.seed}/400/400?blur=1`}
                        alt={concept.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-xs font-bold text-white truncate">{concept.title}</p>
                        <div className="mt-1.5 flex gap-1">
                          {concept.colorPalette.map((color: string, i: number) => (
                            <div key={i} className="h-2 w-6 rounded-full border border-white/20" style={{ backgroundColor: color }} />
                          ))}
                        </div>
                      </div>
                    </div>
                    {selectedConceptIndex === index && (
                      <div className="absolute top-2 right-2 rounded-full bg-purple-600 p-1 text-white shadow-lg">
                        <CheckCircle className="h-4 w-4" />
                      </div>
                    )}
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-12 flex flex-col items-center justify-center text-center">
                  <div className="rounded-full bg-purple-50 p-4 mb-4">
                    <Sparkles className="h-8 w-8 text-purple-300" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">No variations generated yet</h4>
                  <p className="mt-1 text-xs text-gray-500 max-w-[240px]">Enter product details and tap generate to visualize AI design directions.</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {selectedConceptIndex !== null && designConcepts[selectedConceptIndex] && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 overflow-hidden"
              >
                <div className="rounded-2xl bg-white p-5 border border-purple-200 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-purple-900">{designConcepts[selectedConceptIndex].title}</h4>
                      <p className="mt-1 text-sm text-gray-600 leading-relaxed italic">
                        "{designConcepts[selectedConceptIndex].description}"
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, description: `${designConcepts[selectedConceptIndex].title}: ${designConcepts[selectedConceptIndex].description}`.substring(0, 197) + '...' }))}
                      className="flex-shrink-0 flex items-center gap-1.5 rounded-lg bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-purple-600 hover:bg-purple-50 transition-colors"
                    >
                      <PlusCircle className="h-3 w-3" />
                      Apply Description
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-blue-600/40 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              Hashing Blocks...
            </>
          ) : (
            <>
              <PlusCircle className="h-5 w-5" />
              Notarize to Blockchain
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}
