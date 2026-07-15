import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, 
  Plus, 
  History, 
  LayoutDashboard, 
  CheckCircle2, 
  ChevronRight,
  ExternalLink,
  QrCode,
  ShieldCheck,
  BarChart3,
  Search
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { Block, UserProfile } from '../types';
import { getAllBlocks } from '../services/productService';
import ProductForm from '../components/ProductForm';
import BlockDetailsModal from '../components/BlockDetailsModal';
import ProductHistoryModal from '../components/ProductHistoryModal';
import { cn } from '../lib/utils';

interface ManufacturerDashboardProps {
  profile: UserProfile;
}

export default function ManufacturerDashboard({ profile }: ManufacturerDashboardProps) {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [historyProductId, setHistoryProductId] = useState<string | null>(null);
  const [historyProductName, setHistoryProductName] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBlocks = async () => {
      try {
        const allBlocks = await getAllBlocks();
        const myBlocks = allBlocks.filter(b => b.manufacturerId === profile.uid);
        setBlocks(myBlocks);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchBlocks();
  }, [profile.uid]);

  const monthlyData = React.useMemo(() => {
    const months: { [key: string]: number } = {};
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = d.toLocaleString('default', { month: 'short' });
      months[label] = 0;
      return label;
    }).reverse();

    blocks.forEach(block => {
      const date = new Date(block.timestamp);
      const label = date.toLocaleString('default', { month: 'short' });
      if (months[label] !== undefined) {
        months[label]++;
      }
    });

    return last6Months.map(name => ({ name, count: months[name] }));
  }, [blocks]);

  const productTypes = React.useMemo(() => {
    const types = new Set(blocks.map(b => b.data.type).filter(Boolean));
    return ['All', ...Array.from(types).sort()];
  }, [blocks]);

  const filteredBlocks = React.useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    
    return blocks.filter(block => {
      const matchesType = selectedType === 'All' || block.data.type === selectedType;
      const matchesQuery = !query || 
        block.data.name.toLowerCase().includes(query) ||
        block.data.batch.toLowerCase().includes(query) ||
        block.data.productId.toLowerCase().includes(query);
      
      return matchesType && matchesQuery;
    });
  }, [blocks, searchQuery, selectedType]);

  const stats = [
    { label: 'Total Notarized', value: blocks.length, icon: Package, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Monthly Peak', value: Math.max(...monthlyData.map(d => d.count), 0), icon: BarChart3, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Blockchain Status', value: 'Live', icon: ShieldCheck, color: 'text-green-600', bg: 'bg-green-100' },
  ];

  return (
    <div className="container mx-auto p-4 sm:p-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manufacturer Dashboard</h1>
          <p className="text-gray-500">Notarize and manage your product ledger</p>
        </div>
        <Link
          to="register"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 w-fit"
        >
          <Plus className="h-4 w-4" />
          Register Product
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${stat.bg} ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-gray-500">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart Section */}
                <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-6">
                  <h3 className="font-semibold text-gray-900 mb-6">Registration Activity (Last 6 Months)</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                          cursor={{ fill: 'transparent' }}
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Recent Notarizations List (Partial) */}
                <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden flex flex-col">
                  <div className="border-b border-gray-50 bg-gray-50/50 px-6 py-4 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">Recent Ledger Activity</h3>
                    <History className="h-4 w-4 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    {loading ? (
                      <div className="p-8 text-center text-gray-500">Loading blocks...</div>
                    ) : blocks.length === 0 ? (
                      <div className="p-12 text-center">
                        <History className="mx-auto h-12 w-12 text-gray-300" />
                        <h3 className="mt-4 text-sm font-semibold text-gray-900">No blocks yet</h3>
                        <p className="mt-1 text-sm text-gray-500">Get started by registering your first product.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-50">
                        {blocks.slice(0, 5).map((block) => (
                          <div key={block.hash} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                              <Package className="h-5 w-5 text-gray-400" />
                              <div className="max-w-[120px] sm:max-w-none">
                                <h4 className="font-medium text-sm text-gray-900 truncate">{block.data.name}</h4>
                                <span className="text-[10px] font-mono text-gray-400 truncate block">{block.hash.substring(0, 16)}...</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setHistoryProductId(block.data.productId);
                                  setHistoryProductName(block.data.name);
                                }}
                                className="text-gray-400 hover:text-purple-600 transition-colors"
                                title="View History"
                              >
                                <History className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => window.open(`/verify/${block.hash}`, '_blank')}
                                className="text-blue-600 hover:text-blue-700"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Full List (Original) */}
              <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
                <div className="border-b border-gray-50 bg-gray-50/50 px-6 py-4 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h3 className="font-semibold text-gray-900">All Blocks</h3>
                    <div className="relative w-full md:w-64">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search by name, batch, or ID..."
                        className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Type Filter */}
                  <div className="flex flex-wrap gap-2">
                    {productTypes.map((type) => (
                      <button
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-medium transition-all border",
                          selectedType === type
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "bg-white border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600"
                        )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                {loading ? (
                   <div className="p-8 text-center text-gray-500">Loading blocks...</div>
                ) : filteredBlocks.length === 0 ? (
                  <div className="p-12 text-center">
                    <Search className="mx-auto h-12 w-12 text-gray-200" />
                    <h3 className="mt-4 text-sm font-semibold text-gray-900">No matching blocks</h3>
                    <p className="mt-1 text-sm text-gray-500">Try adjusting your search terms.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {filteredBlocks.map((block) => (
                      <div 
                        key={block.hash} 
                        onClick={() => setSelectedBlock(block)}
                        className="flex items-center justify-between p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-4 text-left">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                            <Package className="h-6 w-6" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{block.data.name}</h4>
                            <div className="flex gap-2 text-xs text-gray-500">
                              <span>Batch: {block.data.batch}</span>
                              <span>•</span>
                              <span className="font-mono">{block.hash.substring(0, 10)}...</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => {
                              setHistoryProductId(block.data.productId);
                              setHistoryProductName(block.data.name);
                            }}
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-purple-600 hover:border-purple-200 transition-colors"
                            title="View Transaction History"
                          >
                            <History className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => window.open(`/verify/${block.hash}`, '_blank')}
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-blue-600 hover:border-blue-200 transition-colors"
                            title="Verify"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </button>
                          <div className="flex flex-col items-end">
                            <span className="text-xs text-gray-400">Block #{block.index}</span>
                            <span className="text-xs text-gray-500">{new Date(block.timestamp).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <BlockDetailsModal 
                block={selectedBlock} 
                onClose={() => setSelectedBlock(null)} 
              />

              <ProductHistoryModal
                productId={historyProductId}
                productName={historyProductName}
                onClose={() => {
                  setHistoryProductId(null);
                  setHistoryProductName(null);
                }}
              />
            </motion.div>
          } />
          <Route path="register" element={<ProductForm manufacturerId={profile.uid} onComplete={() => navigate('/manufacturer')} />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}
