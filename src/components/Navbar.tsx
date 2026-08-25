import React from 'react';
import {
  Anchor,
  PlusCircle,
  RotateCcw,
  Download,
  Upload,
  LayoutDashboard,
  FolderKanban,
  Store,
  BookOpen,
  Printer,
  Sparkles,
} from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: 'dashboard' | 'projects' | 'vendors' | 'catalog' | 'print-studio' | 'ai-assistant') => void;
  onNewProject: () => void;
  onResetData?: () => void;
  onExportBackup?: () => void;
  onImportBackup?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onNewProject,
  onResetData,
  onExportBackup,
  onImportBackup,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <header className="bg-[#080B10] border-b border-[#1A1F26] text-[#E0E2E6] sticky top-0 z-40 shadow-xl">
      {/* Top Banner: Official Identity */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4 border-b border-[#1A1F26]">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded bg-amber-500 flex items-center justify-center font-bold text-[#05070A] shadow-[0_0_15px_rgba(245,158,11,0.3)]">
            <Anchor className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-500/90 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                SIPP-PERIKANAN
              </span>
              <span className="text-[11px] uppercase tracking-wider text-[#8B949E]">
                Kabupaten Halmahera Selatan
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-serif font-semibold text-[#F0F6FC] leading-tight">
              Survey Harga & Standar HPS Dinas Perikanan
            </h1>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            id="btn-new-project-header"
            onClick={onNewProject}
            className="flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs sm:text-sm font-bold px-4 py-2 rounded shadow-lg transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Input Survey Baru</span>
          </button>

          {onExportBackup && (
            <button
              id="btn-backup-data"
              onClick={onExportBackup}
              title="Download Cadangan Data (JSON)"
              className="p-2 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] hover:text-white border border-[#30363D] text-xs transition flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Backup</span>
            </button>
          )}

          {onImportBackup && (
            <>
              <input
                type="file"
                ref={fileInputRef}
                onChange={onImportBackup}
                accept=".json"
                className="hidden"
              />
              <button
                id="btn-import-data"
                onClick={() => fileInputRef.current?.click()}
                title="Restore Cadangan Data"
                className="p-2 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] hover:text-white border border-[#30363D] text-xs transition flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span className="hidden md:inline">Restore</span>
              </button>
            </>
          )}

          {onResetData && (
            <button
              id="btn-reset-data"
              onClick={onResetData}
              title="Reset ke Data Default Perikanan Halsel"
              className="p-2 rounded bg-[#161B22] hover:bg-red-950/60 text-[#8B949E] hover:text-red-400 border border-[#30363D] text-xs transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <div className="hidden lg:flex items-center px-3 py-1.5 bg-[#161B22] border border-[#30363D] rounded-full text-xs text-[#C9D1D9]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
            Pengguna: Admin PBJ
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto py-2.5 scrollbar-none">
          <button
            id="nav-tab-dashboard"
            onClick={() => onNavigate('dashboard')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
              currentView === 'dashboard'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#161B22]'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            id="nav-tab-projects"
            onClick={() => onNavigate('projects')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
              currentView === 'projects' || currentView === 'project-detail'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#161B22]'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>Paket Survey PBJ</span>
          </button>

          <button
            id="nav-tab-vendors"
            onClick={() => onNavigate('vendors')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
              currentView === 'vendors'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#161B22]'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Data Vendor & Toko</span>
          </button>

          <button
            id="nav-tab-catalog"
            onClick={() => onNavigate('catalog')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
              currentView === 'catalog'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#161B22]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Katalog Standar Harga</span>
          </button>

          <button
            id="nav-tab-print"
            onClick={() => onNavigate('print-studio')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
              currentView === 'print-studio'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#161B22]'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>Studio Cetak Dokumen</span>
          </button>

          <button
            id="nav-tab-ai"
            onClick={() => onNavigate('ai-assistant')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
              currentView === 'ai-assistant'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#161B22]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Asisten AI PBJ</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
