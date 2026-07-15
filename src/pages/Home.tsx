import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldCheck, ArrowRight, Package, Search, History } from 'lucide-react';

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-20 pb-24 sm:pt-32">
        <motion.div 
          className="text-center"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="flex justify-center mb-6">
            <div className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-600 ring-1 ring-inset ring-blue-600/20">
              Future of Supply Chain
            </div>
          </motion.div>
          
          <motion.h1 
            variants={itemVariants}
            className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl"
          >
            Blockchain-Backed <span className="text-blue-600">Product Authenticity</span>
          </motion.h1>
          
          <motion.p 
            variants={itemVariants}
            className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600"
          >
            Combating counterfeit imports and domestic fraud with a decentralized, 
            immutable ledger. VeriChain empowers manufacturers to secure their brands 
            and consumers to buy with confidence.
          </motion.p>
          
          <motion.div 
            variants={itemVariants}
            className="mt-10 flex items-center justify-center gap-x-6"
          >
            <Link
              to="/manufacturer"
              className="rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-blue-600/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Manufacturer Portal
            </Link>
            <Link
              to="/consumer"
              className="group text-sm font-semibold leading-6 text-gray-900 flex items-center gap-2 hover:text-blue-600 transition-colors"
            >
              Verify a Product <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Feature Grid */}
      <div className="container mx-auto px-4 py-24 sm:py-32">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          <div className="relative pl-16">
            <dt className="text-base font-semibold leading-7 text-gray-900">
              <div className="absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-600">
                <ShieldCheck className="h-6 w-6 text-white" />
              </div>
              Immutable Ledger
            </dt>
            <dd className="mt-2 text-base leading-7 text-gray-600">
              Every product registration creates a cryptographic block, ensuring the record 
              can never be tampered with or duplicated.
            </dd>
          </div>
          <div className="relative pl-16">
            <dt className="text-base font-semibold leading-7 text-gray-900">
              <div className="absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-600">
                <Search className="h-6 w-6 text-white" />
              </div>
              Real-time Verification
            </dt>
            <dd className="mt-2 text-base leading-7 text-gray-600">
              Consumers scan QR codes to instantly cross-reference product details 
              against the global VeriChain blockchain.
            </dd>
          </div>
          <div className="relative pl-16">
            <dt className="text-base font-semibold leading-7 text-gray-900">
              <div className="absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-600">
                <History className="h-6 w-6 text-white" />
              </div>
              Full Provenance
            </dt>
            <dd className="mt-2 text-base leading-7 text-gray-600">
              Track the journey from manufacturer to warehouse to retail, providing 
              complete transparency for high-value goods.
            </dd>
          </div>
        </div>
      </div>
    </div>
  );
}
