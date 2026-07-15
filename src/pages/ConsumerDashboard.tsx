import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Search, Camera, QrCode } from 'lucide-react';

export default function ConsumerDashboard() {
  const navigate = useNavigate();
  const [manualHash, setManualHash] = useState('');
  const [showManual, setShowManual] = useState(false);

  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;
    
    // Only init scanner if manually requested or if it's visible
    if (!showManual) {
      scanner = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );

      scanner.render((decodedText: string) => {
        // Expected format: https://.../verify/{hash}
        try {
          const url = new URL(decodedText);
          const hash = url.pathname.split('/').pop();
          if (hash && hash.length > 50) { // SHA-256 is 64 chars
            scanner?.clear();
            navigate(`/verify/${hash}`);
          }
        } catch (e) {
          // If not URL, try if it's direct hash
          if (decodedText.length >= 60) {
             scanner?.clear();
             navigate(`/verify/${decodedText}`);
          }
        }
      }, (error) => {
        // Quietly fail scanning attempts
      });
    }

    return () => {
      if (scanner) {
        scanner.clear().catch(console.error);
      }
    };
  }, [showManual, navigate]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualHash.trim()) {
      navigate(`/verify/${manualHash.trim()}`);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl p-4 sm:p-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900">Verify Product</h1>
        <p className="text-gray-500">Scan the QR code on your product to verify its blockchain signature.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="p-1 text-center bg-gray-50 border-b border-gray-100 flex">
          <button 
            onClick={() => setShowManual(false)}
            className={`flex-1 py-3 text-sm font-medium transition-all ${!showManual ? 'bg-white text-blue-600 shadow-sm border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Camera className="inline-block mr-2 h-4 w-4" />
            Scanner
          </button>
          <button 
            onClick={() => setShowManual(true)}
            className={`flex-1 py-3 text-sm font-medium transition-all ${showManual ? 'bg-white text-blue-600 shadow-sm border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Search className="inline-block mr-2 h-4 w-4" />
            Manual Entry
          </button>
        </div>

        <div className="p-8">
          {!showManual ? (
            <div className="space-y-6">
              <div id="reader" className="overflow-hidden rounded-2xl border-2 border-dashed border-gray-200"></div>
              <div className="p-4 bg-blue-50 rounded-xl flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                <p className="text-sm text-blue-800">
                  Enable camera access to scan product QR codes instantly. The code will be checked against the VeriChain decentralized ledger.
                </p>
              </div>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Digital ID / Blockchain Hash</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter the 64-character SHA-256 hash"
                    className="w-full rounded-xl border border-gray-200 p-4 font-mono text-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    value={manualHash}
                    onChange={e => setManualHash(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white shadow-lg transition-all hover:bg-blue-700 shadow-blue-600/20"
                >
                  Verify Signature
                </button>
              </form>
            </motion.div>
          )}
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
             <QrCode className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">Scan QR</h4>
            <p className="text-sm text-gray-500 mt-1">Found on the packaging or product body. Look for the VeriChain seal.</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
             <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">Instant Proof</h4>
            <p className="text-sm text-gray-500 mt-1">Verification is cryptographic and cannot be falsified by middlemen.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
