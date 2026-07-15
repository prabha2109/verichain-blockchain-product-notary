import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, History, Package, ArrowDown, ExternalLink } from 'lucide-react';
import { Block } from '../types';
import { getBlocksByProductId } from '../services/productService';

interface ProductHistoryModalProps {
  productId: string | null;
  productName: string | null;
  onClose: () => void;
}

export default function ProductHistoryModal({ productId, productName, onClose }: ProductHistoryModalProps) {
  const [history, setHistory] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (productId) {
      setLoading(true);
      getBlocksByProductId(productId).then(blocks => {
        setHistory(blocks);
        setLoading(false);
      });
    }
  }, [productId]);

  if (!productId) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                <History className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Transaction History</h3>
                <p className="text-xs text-gray-500 font-medium">Product ID: {productId}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-900 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                <p className="text-sm text-gray-500 font-medium font-mono">Tracing blockchain history...</p>
              </div>
            ) : history.length === 0 ? (
              <div className="py-12 text-center">
                <Package className="mx-auto h-12 w-12 text-gray-200" />
                <p className="mt-4 text-gray-500">No history found for this product.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {history.map((block, index) => (
                  <React.Fragment key={block.hash}>
                    <div className="relative group">
                      <div className="flex items-start gap-4 p-4 rounded-2xl border border-gray-100 bg-white hover:border-blue-200 transition-all">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                          <Package className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-bold text-gray-900 truncate">
                              Batch {block.data.batch}
                            </h4>
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                              Block #{block.index}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <p className="text-gray-400 mb-0.5">Manufacturing Date</p>
                              <p className="text-gray-900 font-semibold">{new Date(block.data.manufacturingDate).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-gray-400 mb-0.5">Notarized On</p>
                              <p className="text-gray-900 font-semibold">{new Date(block.timestamp).toLocaleString()}</p>
                            </div>
                          </div>
                          <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
                            <span className="text-[10px] font-mono text-gray-400 truncate">
                              SHA-256: {block.hash.substring(0, 32)}...
                            </span>
                            <button
                              onClick={() => window.open(`/verify/${block.hash}`, '_blank')}
                              className="text-blue-600 hover:text-blue-700 p-1"
                              title="View Certificate"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    {index < history.length - 1 && (
                      <div className="flex justify-center -my-3 relative z-10">
                        <div className="bg-gray-50 p-1 rounded-full border border-gray-200">
                          <ArrowDown className="h-4 w-4 text-gray-400" />
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>

          <div className="bg-gray-900 p-6 text-white">
            <p className="text-center text-xs font-medium text-gray-400">
              VeriChain Immutability Guarantee: All historical states are cryptographic linked and verifiable.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
