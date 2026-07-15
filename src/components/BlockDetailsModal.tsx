import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Hash, Clock, ShieldCheck, ArrowDown, Package, Tag, Layers, Calendar, DollarSign } from 'lucide-react';
import { Block } from '../types';
import { getBlocksByProductId } from '../services/productService';
import { cn } from '../lib/utils';

interface BlockDetailsModalProps {
  block: Block | null;
  onClose: () => void;
}

export default function BlockDetailsModal({ block, onClose }: BlockDetailsModalProps) {
  const [history, setHistory] = React.useState<Block[]>([]);
  const [loadingHistory, setLoadingHistory] = React.useState(false);

  React.useEffect(() => {
    if (block) {
      setLoadingHistory(true);
      getBlocksByProductId(block.data.productId)
        .then(setHistory)
        .finally(() => setLoadingHistory(false));
    }
  }, [block]);

  if (!block) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Hash className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Block Details</h3>
                <p className="text-xs text-gray-500">Index #{block.index} in Decentralized Ledger</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 transition-colors hover:bg-gray-200"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="max-h-[80vh] overflow-y-auto p-6 space-y-8">
            {/* Blockchain Segment */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Cryptographic Proof</h4>
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-6 space-y-6">
                <div className="relative pl-6 border-l-2 border-blue-200">
                  <div className="absolute -left-1.5 top-0 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-blue-100" />
                  <label className="text-[10px] font-bold text-blue-600 uppercase">Current Hash</label>
                  <p className="mt-1 font-mono text-xs break-all text-gray-800 bg-white p-2 rounded border border-gray-200">{block.hash}</p>
                </div>

                <div className="flex justify-center py-2 opacity-30">
                  <ArrowDown className="h-4 w-4 text-gray-400" />
                </div>

                <div className="relative pl-6 border-l-2 border-gray-200">
                  <div className="absolute -left-1.5 top-0 h-3 w-3 rounded-full bg-gray-300" />
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Previous Hash</label>
                  <p className="mt-1 font-mono text-xs break-all text-gray-500">{block.prevHash}</p>
                </div>
              </div>
            </div>

            {/* Product Details Segment */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Product Metadata</h4>
              <div className="grid grid-cols-2 gap-6">
                <DetailItem icon={Package} label="Name" value={block.data.name} />
                <DetailItem icon={Tag} label="Brand" value={block.data.brand} />
                <DetailItem icon={Layers} label="Batch" value={block.data.batch} />
                <DetailItem icon={Calendar} label="Manufactured" value={new Date(block.data.manufacturingDate).toLocaleDateString()} />
                <DetailItem icon={Calendar} label="Expiry" value={new Date(block.data.expiryDate).toLocaleDateString()} />
                <DetailItem icon={DollarSign} label="Price" value={block.data.price} />
                <DetailItem icon={Hash} label="Product ID" value={block.data.productId} />
                <DetailItem icon={Clock} label="Notarized On" value={new Date(block.timestamp).toLocaleString()} />
              </div>
            </div>

            {/* History Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Transaction History</h4>
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 text-[10px] font-bold text-gray-500">
                  {history.length}
                </div>
              </div>
              
              <div className="space-y-3">
                {loadingHistory ? (
                  <div className="flex justify-center p-4">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                  </div>
                ) : history.map((h, i) => (
                  <div 
                    key={h.hash}
                    className={cn(
                      "group relative flex items-center justify-between rounded-xl border border-gray-100 p-4 transition-colors",
                      h.hash === block.hash ? "bg-blue-50 border-blue-200" : "bg-white hover:bg-gray-50"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold",
                        h.hash === block.hash ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"
                      )}>
                        #{h.index}
                      </div>
                      <div>
                        <p className={cn(
                          "text-xs font-bold",
                          h.hash === block.hash ? "text-blue-900" : "text-gray-900"
                        )}>
                          {i === 0 ? "Initial Registration" : "Subsequent Update"}
                        </p>
                        <p className="text-[10px] text-gray-500">{new Date(h.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                    {h.hash === block.hash && (
                      <div className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                        Viewing
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 p-6 flex justify-end">
            <button
              onClick={onClose}
              className="rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function DetailItem({ icon: Icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-md bg-gray-100 text-gray-400">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-sm font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
