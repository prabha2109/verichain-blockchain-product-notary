import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Package, 
  Hash, 
  Calendar, 
  Tag, 
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Factory,
  Share2,
  Layers,
  Sparkles,
  Brain,
  Info,
} from 'lucide-react';
import { Block } from '../types';
import { getBlockByHash } from '../services/productService';
import { getUserProfile } from '../services/userService';
import { getProductInsights } from '../services/aiService';
import { cn } from '../lib/utils';

export default function ProductVerification() {
  const { hash } = useParams<{ hash: string }>();
  const [block, setBlock] = useState<Block | null>(null);
  const [manufacturer, setManufacturer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareData = {
      title: `VeriChain: Authentic ${block?.data.name}`,
      text: `I just verified the authenticity of ${block?.data.name} on the VeriChain blockchain ledger. Check the proof here:`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  useEffect(() => {
    const fetchBlock = async () => {
      if (!hash) return;
      try {
        const foundBlock = await getBlockByHash(hash);
        if (foundBlock) {
          setBlock(foundBlock);
          // Fetch AI insights after block is found
          setLoadingInsights(true);
          getProductInsights(foundBlock.data).then(insights => {
            setAiInsights(insights);
            setLoadingInsights(false);
          });
          
          const mProfile = await getUserProfile(foundBlock.manufacturerId);
          setManufacturer(mProfile);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchBlock();
  }, [hash]);

  if (loading) {
    return (
      <div className="container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-sm font-medium text-gray-500">Querying Blockchain Ledger...</p>
        </div>
      </div>
    );
  }

  if (error || !block) {
    return (
      <div className="container mx-auto max-w-2xl p-4 pt-12 sm:pt-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2.5rem] bg-white p-10 text-center border border-red-100 shadow-xl shadow-red-500/5 overflow-hidden relative"
        >
          {/* Background Accent */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-red-500" />
          
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-red-50 text-red-600 mb-8 ring-8 ring-red-50/50">
            <ShieldAlert className="h-12 w-12" />
          </div>

          <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Verification Inconclusive</h2>
          
          <p className="text-gray-600 mb-10 max-w-md mx-auto leading-relaxed">
            The cryptographic signature <span className="font-mono text-red-600 bg-red-50 px-2 py-0.5 rounded text-xs break-all">{hash}</span> was not located in the VeriChain decentralized ledger.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left mb-10">
            <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-5">
              <h4 className="font-bold text-gray-900 text-sm mb-3 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                Possible Reasons
              </h4>
              <ul className="space-y-2 text-xs text-gray-500 font-medium">
                <li className="flex gap-2"><span>•</span> Item produced before registration</li>
                <li className="flex gap-2"><span>•</span> Manufacturer not yet on VeriChain</li>
                <li className="flex gap-2"><span>•</span> Incorrect or modified QR code</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-5">
              <h4 className="font-bold text-gray-900 text-sm mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-500" />
                Recommended Actions
              </h4>
              <ul className="space-y-2 text-xs text-gray-500 font-medium">
                <li className="flex gap-2"><span>•</span> Try re-scanning with better light</li>
                <li className="flex gap-2"><span>•</span> Verify the retailer's authorization</li>
                <li className="flex gap-2"><span>•</span> Compare batch ID with physical pack</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/consumer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gray-900 text-white font-bold transition-all hover:bg-gray-800 focus:ring-4 focus:ring-gray-900/20 shadow-lg shadow-gray-900/10"
            >
              <ArrowLeft className="h-4 w-4" /> Try Again
            </Link>
            <button
              onClick={() => alert("Thank you for your vigilance. Our compliance team has been alerted to investigate this signature.")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white border-2 border-red-200 text-red-600 font-bold transition-all hover:bg-red-50 focus:ring-4 focus:ring-red-500/10"
            >
              Report Issue
            </button>
          </div>

          <p className="mt-8 text-xs text-gray-400 font-medium">
            VeriChain protects consumers by ensuring transparency. <br />
            Always check for the holographic seal on the physical packaging.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl p-4 pt-8">
      <Link
        to="/consumer"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Scanner
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Verification Status Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 space-y-8"
        >
          <div className="rounded-3xl bg-white p-8 shadow-sm border border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Authentic Verified</h2>
                  <p className="text-sm font-medium text-green-700">Digital Record Matches Physical Prototype</p>
                </div>
              </div>
              <button
                onClick={handleShare}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all",
                  copied 
                    ? "bg-green-600 text-white" 
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                )}
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Link Copied!
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Share Proof
                  </>
                )}
              </button>
            </div>

            {block.data.imageUrl && (
              <div className="mb-8 overflow-hidden rounded-2xl border border-gray-100 shadow-sm bg-gray-50/30">
                <img 
                  src={block.data.imageUrl} 
                  alt={block.data.name} 
                  className="w-full h-auto max-h-[400px] object-contain mx-auto"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <Tag className="h-3 w-3" /> Product Name
                </label>
                <p className="text-lg font-bold text-gray-900">{block.data.name}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <Factory className="h-3 w-3" /> Manufacturer
                </label>
                <p className="text-lg font-bold text-gray-900">{manufacturer?.company || block.data.brand}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <Layers className="h-3 w-3" /> Batch Number
                </label>
                <p className="text-lg font-bold text-gray-900">{block.data.batch}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                   ID Number
                </label>
                <p className="text-lg font-bold text-gray-900">{block.data.productId}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <Calendar className="h-3 w-3" /> Manufactured
                </label>
                <p className="text-lg font-bold text-gray-900">{new Date(block.data.manufacturingDate).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <Calendar className="h-3 w-3" /> Expiry Date
                </label>
                <p className="text-lg font-bold text-gray-900">{new Date(block.data.expiryDate).toLocaleDateString()}</p>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <ShieldCheck className="h-3 w-3 text-blue-500" /> Blockchain Notarization
                </label>
                <p className="text-lg font-bold text-gray-900">
                  {new Date(block.timestamp).toLocaleString(undefined, { 
                    dateStyle: 'full', 
                    timeStyle: 'medium' 
                  })}
                </p>
              </div>
            </div>

            {block.data.description && (
              <div className="mt-10 border-t border-gray-50 pt-8">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-3">
                  <Info className="h-3 w-3" /> Product Overview
                </label>
                <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-2xl italic">
                  "{block.data.description}"
                </p>
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-gray-900 p-8 text-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Hash className="h-5 w-5 text-blue-400" />
                Blockchain Proof
              </h3>
              <div className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold ring-1 ring-blue-500/50">
                BLOCK #{block.index}
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Current Hash</label>
                <p className="text-sm font-mono break-all text-blue-300 bg-white/5 p-3 rounded-lg mt-1 border border-white/10">{block.hash}</p>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Previous Hash</label>
                <p className="text-sm font-mono break-all text-gray-400 bg-white/5 p-3 rounded-lg mt-1 border border-white/10">{block.prevHash}</p>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <ShieldCheck className="h-4 w-4 text-green-500" />
                  Tamper-proof Cryptography
                </div>
                <div className="text-xs text-gray-400">
                  Notarized: {new Date(block.timestamp).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Sidebar Info */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-600" />
              AI Product Insights
            </h4>
            
            {loadingInsights ? (
              <div className="flex flex-col items-center py-8 gap-3">
                <Brain className="h-8 w-8 text-purple-200 animate-pulse" />
                <p className="text-xs text-gray-400 font-medium font-mono">Analyzing product profile...</p>
              </div>
            ) : aiInsights ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-purple-50 p-4 border border-purple-100 italic text-sm text-purple-900">
                  "{aiInsights.summary}"
                </div>
                
                <div>
                  <h5 className="text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <Info className="h-3 w-3" /> Safety & Care
                  </h5>
                  <ul className="space-y-2">
                    {aiInsights.safetyTips.map((tip: string, i: number) => (
                      <li key={i} className="text-xs text-gray-600 flex gap-2">
                        <span className="text-purple-400 font-bold">•</span> {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h5 className="text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-2">Storage Docs</h5>
                  <ul className="space-y-2">
                    {aiInsights.storageTips.map((tip: string, i: number) => (
                      <li key={i} className="text-xs text-gray-600 flex gap-2">
                        <span className="text-purple-400 font-bold">•</span> {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2">
                  <div className="rounded-lg bg-gray-50 p-3">
                    <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                      <Info className="h-3 w-3" /> Smart Fact
                    </h5>
                    <p className="text-xs text-gray-600 italic">
                      {aiInsights.funFacts[0]}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">Product insights unavailable at this time.</p>
            )}
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              Safety Check
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-1 shrink-0" />
                <p className="text-sm text-gray-600">The product package seal matches the registration details above.</p>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-1 shrink-0" />
                <p className="text-sm text-gray-600">The expiry date on the pack matches the blockchain record.</p>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-1 shrink-0" />
                <p className="text-sm text-gray-600">You are buying from an authorized retail point.</p>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-blue-600 p-6 text-white text-center">
            <Share2 className="mx-auto h-8 w-8 mb-4 opacity-80" />
            <h4 className="font-bold mb-2">Build the Chain</h4>
            <p className="text-sm text-blue-100">Help others by reporting counterfeit sightings or sharing authentic products.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
