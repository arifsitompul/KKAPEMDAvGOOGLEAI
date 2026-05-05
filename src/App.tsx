/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  ChevronRight, 
  ChevronDown, 
  Book, 
  FileText, 
  Copy, 
  LayoutDashboard,
  Filter,
  ArrowRight,
  Info,
  ExternalLink,
  ChevronLeft,
  X,
  Menu,
  Download,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useClickAway, useWindowSize } from 'react-use';
import Fuse from 'fuse.js';
import { cn } from './lib/utils';
import { archiveClassification, type ArchiveCode } from './data/classification';
import Logo from './logoku/Arif Logo.png';
import PeraturanPDF from './doc/Peraturan.pdf';

// --- Sub-components ---

const Highlight = ({ text, highlight }: { text: string; highlight: string }) => {
  if (!highlight.trim()) return <>{text}</>;
  try {
    const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <mark key={i} className="bg-amber-200 text-amber-900 rounded-sm px-0.5 font-semibold">
              {part}
            </mark>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </>
    );
  } catch (e) {
    return <>{text}</>;
  }
};

const Sidebar = ({ 
  selectedGroup, 
  onSelectGroup, 
  isOpen, 
  setIsOpen,
  currentView,
  onViewChange
}: { 
  selectedGroup: string | null; 
  onSelectGroup: (code: string | null) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  currentView: 'data' | 'peraturan';
  onViewChange: (view: 'data' | 'peraturan') => void;
}) => {
  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -320 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={cn(
          "fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-slate-200 z-50 flex flex-col transition-transform lg:translate-x-0",
          !isOpen && "lg:static"
        )}
      >
        <div className="p-6 border-b border-slate-100 shadow-sm shadow-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded overflow-hidden flex items-center justify-center shadow-sm">
                <img src={Logo} alt="Logo" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="font-bold text-sm leading-tight text-slate-900">KKA PEMDA<br /><span className="text-[10px] font-normal text-slate-500 uppercase tracking-widest">Digital Portal</span></h1>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-bold text-slate-400 uppercase px-3 py-2 mt-2 mb-1 tracking-widest">Menu Utama Items</div>
          <button
            onClick={() => { onViewChange('data'); onSelectGroup(null); setIsOpen(false); }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all text-left",
              currentView === 'data' && selectedGroup === null 
                ? "bg-blue-50 text-blue-700 shadow-sm shadow-blue-100/50" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <LayoutDashboard size={18} />
            Struktur Uraian
          </button>

          <button
            onClick={() => { onViewChange('peraturan'); setIsOpen(false); }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all text-left",
              currentView === 'peraturan'
                ? "bg-blue-50 text-blue-700 shadow-sm shadow-blue-100/50" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <BookOpen size={18} />
            Peraturan
          </button>
          
          <div className="text-[10px] font-bold text-slate-400 uppercase px-3 py-2 mt-6 mb-1 tracking-widest">Klasifikasi Induk</div>
          {archiveClassification.map((group) => (
            <button
              key={group.code}
              onClick={() => { onViewChange('data'); onSelectGroup(group.code); setIsOpen(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all group text-left",
                currentView === 'data' && selectedGroup === group.code 
                  ? "bg-blue-50 text-blue-700 shadow-sm shadow-blue-100/50" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <span className={cn(
                "w-9 text-[10px] font-bold py-0.5 rounded border transition-colors flex items-center justify-center",
                currentView === 'data' && selectedGroup === group.code
                  ? "bg-blue-100 border-blue-200 text-blue-700"
                  : "bg-slate-50 border-slate-100 text-slate-500 group-hover:bg-white"
              )}>
                {group.code}
              </span>
              <span className="truncate">{group.title}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 mt-auto border-t border-slate-100">
          <div className="bg-slate-50 p-3 rounded-lg flex items-center gap-3 border border-slate-100 group cursor-pointer hover:bg-white transition-colors">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
              <Info size={16} />
            </div>
            <div className="text-[11px] font-medium leading-tight">
              <div className="text-slate-900">Versi Sistem</div>
              <div className="text-slate-500 font-normal">Permendagri 83/2022</div>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

interface TreeItemProps {
  item: ArchiveCode;
  level?: number;
  searchTerm?: string;
  expandedDefault?: boolean;
  key?: string | number;
}

const TreeItem = ({ 
  item, 
  level = 0, 
  searchTerm = "",
  expandedDefault = false
}: TreeItemProps) => {
  const [isExpanded, setIsExpanded] = useState(expandedDefault || searchTerm.length > 0);
  const hasChildren = item.children && item.children.length > 0;

  useEffect(() => {
    if (searchTerm.length > 0) setIsExpanded(true);
  }, [searchTerm]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add toast here
  };

  return (
    <div className="flex flex-col group/item transition-all duration-300">
      <div 
        className={cn(
          "flex items-start gap-3 px-3 py-2 rounded-xl hover:bg-white hover:shadow-md hover:shadow-zinc-200/30 transition-all border border-transparent hover:border-zinc-200/50 cursor-pointer",
          isExpanded && hasChildren && "bg-zinc-50/50",
          searchTerm && (item.code.toLowerCase().includes(searchTerm.toLowerCase()) || item.title.toLowerCase().includes(searchTerm.toLowerCase())) && "border-blue-200 bg-blue-50/30"
        )}
        onClick={() => hasChildren && setIsExpanded(!isExpanded)}
      >
        <div className="flex-shrink-0 mt-1">
          {hasChildren ? (
            <div className={cn(
              "w-5 h-5 flex items-center justify-center rounded-md transition-colors",
              isExpanded ? "bg-zinc-200 text-zinc-700" : "bg-zinc-100/50 text-zinc-400 group-hover/item:text-zinc-600"
            )}>
              {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            </div>
          ) : (
            <div className="w-5 h-5 flex items-center justify-center rounded-md bg-zinc-100/30 text-zinc-300">
              <FileText size={12} />
            </div>
          )}
        </div>

        <div className="flex-grow min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <code className="px-1.5 py-0.5 bg-zinc-100 text-zinc-600 rounded text-[10px] font-mono font-bold tracking-tight">
              <Highlight text={item.code} highlight={searchTerm} />
            </code>
            <button 
              onClick={(e) => { e.stopPropagation(); copyToClipboard(item.code); }}
              className="p-1 text-zinc-300 hover:text-blue-500 transition-colors opacity-0 group-hover/item:opacity-100"
              title="Copy Code"
            >
              <Copy size={10} />
            </button>
          </div>
          <h4 className="font-semibold text-zinc-900 leading-tight text-sm">
            <Highlight text={item.title} highlight={searchTerm} />
          </h4>
          {item.description && (
            <p className="text-[11px] text-zinc-500 mt-1 leading-normal max-w-2xl line-clamp-2 group-hover/item:line-clamp-none transition-all">
              <Highlight text={item.description} highlight={searchTerm} />
            </p>
          )}
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="ml-3 pl-4 border-l border-zinc-200 mt-1 pb-1 space-y-1">
          {item.children?.map(child => (
            <TreeItem key={child.code} item={child} level={level + 1} searchTerm={searchTerm} />
          ))}
        </div>
      )}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'data' | 'peraturan'>('data');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { width } = useWindowSize();

  const flatten = (items: ArchiveCode[], path: string[] = []): (ArchiveCode & { path: string[] })[] => {
    const results: (ArchiveCode & { path: string[] })[] = [];
    items.forEach(item => {
      const currentPath = [...path, item.title];
      results.push({ ...item, path: currentPath });
      if (item.children) results.push(...flatten(item.children, currentPath));
    });
    return results;
  };

  const totalEntries = useMemo(() => {
    return flatten(archiveClassification).length;
  }, []);

  const filterTree = (items: ArchiveCode[], term: string): ArchiveCode[] => {
    if (!term.trim()) return items;
    const lowerTerm = term.toLowerCase();
    
    return items.reduce((acc: ArchiveCode[], item) => {
      const matchesSelf = item.code.toLowerCase().includes(lowerTerm) || 
                         item.title.toLowerCase().includes(lowerTerm);
      
      const filteredChildren = item.children ? filterTree(item.children, term) : [];
      const hasMatchingChildren = filteredChildren.length > 0;
      
      if (matchesSelf || hasMatchingChildren) {
        acc.push({
          ...item,
          children: filteredChildren
        });
      }
      return acc;
    }, []);
  };

  const filteredData = useMemo(() => {
    const baseData = !selectedGroup 
      ? archiveClassification 
      : archiveClassification.filter(g => g.code === selectedGroup);

    if (!searchTerm.trim()) return baseData;
    
    return filterTree(baseData, searchTerm);
  }, [selectedGroup, searchTerm]);

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900 selection:bg-blue-100">
      <Sidebar 
        selectedGroup={selectedGroup} 
        onSelectGroup={setSelectedGroup} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        currentView={view}
        onViewChange={setView}
      />

      <main className="flex-grow flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-30 sticky top-0 shadow-sm shadow-slate-100">
          <div className="flex items-center gap-4 flex-grow max-w-4xl">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-4">
              <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest hidden sm:block whitespace-nowrap">ARSIK 83/22</span>
              <span className="h-4 w-px bg-slate-200 hidden sm:block"></span>
              <h2 className="font-semibold text-slate-700 text-sm truncate">
                {view === 'peraturan' ? 'Informasi Peraturan Sumber' : 'Kertas Kerja Kode Klasifikasi Arsip'}
              </h2>
            </div>
          </div>
          
          <div className="flex gap-2">
            {view === 'peraturan' && (
              <a 
                href={PeraturanPDF} 
                download="Peraturan_KKA.pdf"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
              >
                <Download size={16} />
                Download PDF
              </a>
            )}
          </div>
        </header>

        {/* Content Body */}
        <section className="p-4 md:p-8 flex-1 overflow-hidden">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden">
            {view === 'peraturan' ? (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex flex-col items-center text-center gap-4">
                  <div className="w-24 h-24 rounded-2xl bg-white shadow-xl shadow-slate-200/50 p-4 flex items-center justify-center border border-slate-100">
                    <img src={Logo} alt="Header Logo" className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">Sumber Data terkait Kode Klasifikasi Arsip</h3>
                  </div>
                </div>
                <div className="flex-1 bg-slate-100 p-4 relative overflow-hidden flex flex-col">
                   <object 
                    data={PeraturanPDF} 
                    type="application/pdf"
                    className="w-full h-full rounded-lg border border-slate-300 shadow-inner bg-white"
                  >
                    <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white rounded-lg border border-slate-200">
                      <BookOpen size={48} className="text-slate-300 mb-4" />
                      <p className="text-slate-600 font-medium mb-4">
                        Pratinjau PDF tidak dapat dimuat langsung di browser ini.
                      </p>
                      <a 
                        href={PeraturanPDF} 
                        download="Peraturan_KKA.pdf"
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-all"
                      >
                        Download atau Buka PDF
                      </a>
                    </div>
                  </object>
                </div>
              </div>
            ) : (
              <>
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                      {selectedGroup 
                        ? `Grup Klasifikasi ${selectedGroup}`
                        : "Struktur Uraian Data Klasifikasi"}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {searchTerm.trim() 
                        ? `Ditemukan ${filteredData.length} entri pencarian`
                        : "Hierarki klasifikasi kearsipan pemerintah daerah"}
                    </p>
                  </div>
                  <div className="relative w-full md:w-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="Cari kode atau uraian..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full md:w-64 pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:bg-white transition-all outline-none"
                    />
                    {searchTerm && (
                      <button 
                        onClick={() => setSearchTerm("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Data Grid Area */}
                <div className="flex-1 overflow-auto scroll-smooth">
                  <div className="max-w-5xl mx-auto p-6">
                    <div className="space-y-1">
                      {filteredData.map(item => (
                        <TreeItem key={item.code} item={item} expandedDefault={!!selectedGroup} searchTerm={searchTerm} />
                      ))}
                      {filteredData.length === 0 && (
                        <div className="py-20 text-center flex flex-col items-center">
                          <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                            <Search size={24} />
                          </div>
                          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Tidak ada data ditemukan</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Stats */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center text-[10px] sm:text-xs font-bold text-slate-500 gap-4">
                  <div className="uppercase tracking-widest">
                    Menampilkan {filteredData.length} {searchTerm ? 'hasil' : 'entri'} 
                    {totalEntries > filteredData.length && ` dari total ${totalEntries}`}
                  </div>
                  <div className="flex gap-6 uppercase tracking-widest text-right">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-slate-200 rounded-full" />
                      Dataset: Permendagri 83/2022
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

