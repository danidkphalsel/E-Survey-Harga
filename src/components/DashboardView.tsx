import React from 'react';
import {
  FolderKanban,
  FileCheck2,
  Store,
  Boxes,
  Plus,
  ArrowUpRight,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  FileText,
  Ship,
  Sparkles,
  Award,
} from 'lucide-react';
import { SurveyProject, Vendor, StandardCatalogItem } from '../types';
import { formatRupiah, formatDateIndo } from '../utils/formatters';
import { exportSurveyToExcel } from '../utils/exportExcel';

interface DashboardViewProps {
  projects: SurveyProject[];
  vendors: Vendor[];
  catalog: StandardCatalogItem[];
  onSelectProject: (projectId: string) => void;
  onNewProject: () => void;
  onNavigateTab: (tab: 'projects' | 'vendors' | 'catalog' | 'print' | 'ai') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  vendors,
  catalog,
  onSelectProject,
  onNewProject,
  onNavigateTab,
}) => {
  // Aggregate statistics
  const totalProjects = projects.length;
  const completedHpsProjects = projects.filter((p) => p.status === 'hps_ditetapkan' || p.status === 'selesai').length;
  const inProgressProjects = projects.filter((p) => p.status === 'survey_berjalan').length;
  
  const grandTotalHPS = projects.reduce((acc, p) => {
    const projTotal = p.items.reduce((sum, item) => sum + (item.totalHpsFinal || 0), 0);
    return acc + projTotal;
  }, 0);

  const totalItemsSurveyed = projects.reduce((acc, p) => acc + p.items.length, 0);

  return (
    <div className="space-y-6 pb-12 text-[#E0E2E6]">
      {/* Welcome / Header Banner */}
      <div className="bg-[#080B10] border border-[#1F242C] rounded-xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1 text-xs text-amber-400 mb-2">
              <Ship className="w-3.5 h-3.5 text-amber-500" />
              <span>Sistem Pengadaan Barang & Jasa (PBJ) Sektor Kelautan & Perikanan</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#F0F6FC] tracking-wide">
              Monitoring Survey Harga & Standar HPS
            </h2>
            <p className="text-xs sm:text-sm text-[#8B949E] mt-1 max-w-2xl">
              Data perolehan harga pasar pengadaan perikanan Kabupaten Halmahera Selatan • Komparasi multi-vendor, normalisasi PPN & ongkos kirim ekspedisi pulau, serta penetapan HPS akurat.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              id="dash-btn-create-project"
              onClick={onNewProject}
              className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-[#05070A] text-sm font-bold px-4 py-2.5 rounded shadow-lg transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Input Survey Baru</span>
            </button>
            <button
              id="dash-btn-ai-assist"
              onClick={() => onNavigateTab('ai')}
              className="flex items-center space-x-2 bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] text-sm font-medium px-4 py-2.5 rounded transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI Analisis Harga</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Paket */}
        <div className="p-5 bg-[#0D1117] border border-[#1F242C] rounded-lg shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[#8B949E] text-xs uppercase tracking-wider font-medium">
              Total Paket Survey
            </p>
            <p className="text-2xl font-serif text-[#F0F6FC] mt-2">
              {totalProjects} <span className="text-xs font-sans text-[#8B949E]">Paket</span>
            </p>
            <p className="text-xs text-green-500 font-sans mt-1.5 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{completedHpsProjects} HPS Ditetapkan</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-lg bg-[#161B22] border border-[#30363D] text-amber-400 flex items-center justify-center">
            <FolderKanban className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Total Nilai HPS */}
        <div className="p-5 bg-[#0D1117] border border-[#1F242C] rounded-lg shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[#8B949E] text-xs uppercase tracking-wider font-medium">
              Total Pagu HPS Terhitung
            </p>
            <p className="text-xl sm:text-2xl font-mono text-[#F0F6FC] mt-2 font-bold">
              {formatRupiah(grandTotalHPS)}
            </p>
            <p className="text-xs text-[#8B949E] mt-1.5">
              Termasuk PPN 11% & Logistik Halsel
            </p>
          </div>
          <div className="w-12 h-12 rounded-lg bg-[#161B22] border border-[#30363D] text-amber-400 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Total Item Barang */}
        <div className="p-5 bg-[#0D1117] border border-[#1F242C] rounded-lg shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[#8B949E] text-xs uppercase tracking-wider font-medium">
              Item Barang Disurvey
            </p>
            <p className="text-2xl font-serif text-[#F0F6FC] mt-2">
              {totalItemsSurveyed} <span className="text-xs font-sans text-green-500 ml-1">↑ Aktif</span>
            </p>
            <p className="text-xs text-[#8B949E] mt-1.5">
              {catalog.length} Item Standar di Katalog
            </p>
          </div>
          <div className="w-12 h-12 rounded-lg bg-[#161B22] border border-[#30363D] text-amber-400 flex items-center justify-center">
            <Boxes className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4: Vendor Mitra */}
        <div className="p-5 bg-[#0D1117] border border-[#1F242C] rounded-lg shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[#8B949E] text-xs uppercase tracking-wider font-medium">
              Vendor Terverifikasi
            </p>
            <p className="text-2xl font-serif text-[#F0F6FC] mt-2">
              {vendors.length} <span className="text-xs font-sans text-green-500 ml-1">Aktif</span>
            </p>
            <p className="text-[11px] text-[#6E7681] mt-1.5">
              Labuha, Babang, Ternate, Sby
            </p>
          </div>
          <div className="w-12 h-12 rounded-lg bg-[#161B22] border border-[#30363D] text-amber-400 flex items-center justify-center">
            <Store className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Content Layout: Active Projects & Quick Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Projects */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-serif text-[#F0F6FC]">
                Daftar Paket Survey Harga Terbaru
              </h3>
              <p className="text-xs text-[#8B949E]">
                Paket Pengadaan Barang dan Jasa Dinas Perikanan Kabupaten Halmahera Selatan
              </p>
            </div>
            <button
              id="dash-btn-view-all-projects"
              onClick={() => onNavigateTab('projects')}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>Lihat Semua</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {projects.length === 0 ? (
              <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-8 text-center">
                <FolderKanban className="w-10 h-10 text-[#6E7681] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#F0F6FC]">Belum ada paket survey</p>
                <p className="text-xs text-[#8B949E] mt-1">
                  Mulai dengan membuat paket survey pengadaan barang perikanan baru.
                </p>
                <button
                  onClick={onNewProject}
                  className="mt-3 bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs font-bold px-3 py-1.5 rounded cursor-pointer inline-flex items-center gap-1 shadow-md"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Buat Paket Sekarang</span>
                </button>
              </div>
            ) : (
              projects.slice(0, 4).map((project) => {
                const totalHps = project.items.reduce(
                  (sum, it) => sum + (it.totalHpsFinal || 0),
                  0
                );

                return (
                  <div
                    key={project.id}
                    id={`dash-project-card-${project.id}`}
                    className="bg-[#0D1117] border border-[#1F242C] hover:border-amber-500/40 rounded-xl p-4 shadow-sm transition hover:bg-[#121720]"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 bg-[#161B22] text-amber-400 rounded border border-[#30363D]">
                            {project.nomorBerkas}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider ${
                              project.status === 'hps_ditetapkan' || project.status === 'selesai'
                                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                : project.status === 'survey_berjalan'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'bg-[#161B22] text-[#8B949E] border border-[#30363D]'
                            }`}
                          >
                            {project.status === 'hps_ditetapkan'
                              ? 'HPS Ditetapkan'
                              : project.status === 'survey_berjalan'
                              ? 'Survey Berjalan'
                              : 'Draft'}
                          </span>
                        </div>
                        <h4
                          className="text-sm font-semibold text-[#F0F6FC] hover:text-amber-400 cursor-pointer transition-colors"
                          onClick={() => onSelectProject(project.id)}
                        >
                          {project.namaPaket}
                        </h4>
                        <p className="text-xs text-[#8B949E]">
                          Sumber Dana: <span className="font-medium text-[#C9D1D9]">{project.sumberDana}</span> (TA {project.tahunAnggaran}) • Lokasi: {project.lokasiSurvey}
                        </p>
                      </div>

                      <div className="sm:text-right mt-2 sm:mt-0">
                        <p className="text-xs text-[#8B949E]">Total HPS</p>
                        <p className="text-sm font-bold font-mono text-amber-400">
                          {formatRupiah(totalHps)}
                        </p>
                        <p className="text-[10px] text-[#6E7681]">
                          {project.items.length} Item disurvey
                        </p>
                      </div>
                    </div>

                    {/* Quick actions per card */}
                    <div className="mt-3 pt-3 border-t border-[#1F242C] flex items-center justify-between text-xs">
                      <span className="text-[#6E7681]">
                        PPK: <strong className="text-[#C9D1D9]">{project.ppk.nama.split(',')[0]}</strong>
                      </span>
                      <div className="flex items-center space-x-2">
                        <button
                          id={`dash-btn-excel-${project.id}`}
                          onClick={() => exportSurveyToExcel(project, vendors)}
                          className="px-2.5 py-1 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] font-medium flex items-center gap-1 cursor-pointer transition"
                          title="Export ke Excel"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-green-500" />
                          <span className="hidden sm:inline">Excel</span>
                        </button>
                        <button
                          id={`dash-btn-open-${project.id}`}
                          onClick={() => onSelectProject(project.id)}
                          className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-[#05070A] font-bold flex items-center gap-1 cursor-pointer shadow transition"
                        >
                          <span>Buka Survey</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 1 Col: Standard PBJ Fisheries Guidelines & Vendor Shortcuts */}
        <div className="space-y-4">
          {/* Rules & Standards Box */}
          <div className="bg-[#0D1117] text-[#E0E2E6] rounded-xl p-5 border border-[#1F242C] shadow-sm">
            <h4 className="text-sm font-serif font-bold text-amber-400 flex items-center gap-1.5 mb-3">
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>Standar Survey PBJ Halmahera Selatan</span>
            </h4>
            <ul className="space-y-3 text-xs text-[#8B949E]">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  <strong className="text-[#F0F6FC]">Minimal 3 Toko/Vendor:</strong> Survey wajib menyertakan minimal 3 perbandingan toko penyedia untuk kelayakan HPS sesuai Perpres 12/2021.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  <strong className="text-[#F0F6FC]">Komponen Ongkir Antarpulau:</strong> Memperhitungkan biaya ekspedisi laut dari Ternate / Surabaya ke Labuha / Babang / Pulau Mandioli & Obi.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  <strong className="text-[#F0F6FC]">Ketentuan Pajak PPN 11%:</strong> Memastikan seluruh harga survey dinormalisasi mencakup PPN 11% dan overhead wajar (maks 15%).
                </span>
              </li>
            </ul>
          </div>

          {/* Quick Toko / Penyedia in Halsel */}
          <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B949E] flex items-center gap-1.5">
                <Store className="w-4 h-4 text-amber-500" />
                <span>Toko Rekanan Terdaftar</span>
              </h4>
              <button
                onClick={() => onNavigateTab('vendors')}
                className="text-xs text-amber-400 hover:text-amber-300 font-semibold cursor-pointer transition-colors"
              >
                Kelola
              </button>
            </div>
            <div className="space-y-2">
              {vendors.slice(0, 3).map((v) => (
                <div
                  key={v.id}
                  className="p-2.5 bg-[#161B22] hover:bg-[#21262D] rounded-lg border border-[#1F242C] text-xs flex items-center justify-between transition"
                >
                  <div>
                    <p className="font-semibold text-[#F0F6FC]">{v.namaToko}</p>
                    <p className="text-[#8B949E] text-[11px]">{v.kotaKab} • {v.telepon}</p>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 bg-[#0D1117] text-amber-400 rounded border border-[#30363D]">
                    {v.kategoriSpesialisasi[0] || 'Alat Nelayan'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
