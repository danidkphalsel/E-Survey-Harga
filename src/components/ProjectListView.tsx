import React, { useState } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  FileSpreadsheet,
  Printer,
  Trash2,
  Copy,
  Edit,
  ArrowRight,
  Ship,
  Calendar,
  Building2,
  Coins,
} from 'lucide-react';
import { SurveyProject, Vendor } from '../types';
import { formatRupiah, formatDateIndo } from '../utils/formatters';
import { exportSurveyToExcel } from '../utils/exportExcel';

interface ProjectListViewProps {
  projects: SurveyProject[];
  vendors: Vendor[];
  onSelectProject: (projectId: string) => void;
  onNewProject: () => void;
  onEditProjectMetadata: (project: SurveyProject) => void;
  onDeleteProject: (projectId: string) => void;
  onDuplicateProject: (project: SurveyProject) => void;
}

export const ProjectListView: React.FC<ProjectListViewProps> = ({
  projects,
  vendors,
  onSelectProject,
  onNewProject,
  onEditProjectMetadata,
  onDeleteProject,
  onDuplicateProject,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSumberDana, setFilterSumberDana] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.namaPaket.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.nomorBerkas.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.lokasiSurvey.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.ppk.nama.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSumberDana =
      filterSumberDana === 'all' || p.sumberDana === filterSumberDana;

    const matchesStatus =
      filterStatus === 'all' || p.status === filterStatus;

    return matchesSearch && matchesSumberDana && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-12 text-[#E0E2E6]">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-serif font-bold text-[#F0F6FC] flex items-center gap-2.5">
            <FolderKanban className="w-6 h-6 text-amber-500" />
            <span>Daftar Paket Survey Harga & Penyusunan HPS</span>
          </h2>
          <p className="text-xs text-[#8B949E] mt-1">
            Dinas Kelautan dan Perikanan Kabupaten Halmahera Selatan • Maluku Utara
          </p>
        </div>
        <button
          id="btn-create-project-top"
          onClick={onNewProject}
          className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs sm:text-sm font-bold px-4 py-2.5 rounded shadow-lg transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Paket Survey Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-[#6E7681] absolute left-3 top-3" />
          <input
            id="input-search-project"
            type="text"
            placeholder="Cari nama paket, no berkas, PPK, atau lokasi survey..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] placeholder-[#6E7681] focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          />
        </div>

        {/* Filter Sumber Dana */}
        <div>
          <select
            id="select-filter-sumber-dana"
            value={filterSumberDana}
            onChange={(e) => setFilterSumberDana(e.target.value)}
            className="w-full py-2 px-3 text-xs sm:text-sm rounded-lg bg-[#161B22] border border-[#30363D] text-[#C9D1D9] focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          >
            <option value="all">Semua Sumber Dana</option>
            <option value="DAK Fisik Kelautan & Perikanan">DAK Fisik Kelautan & Perikanan</option>
            <option value="DAU / APBD Kab. Halmahera Selatan">DAU / APBD Kab. Halmahera Selatan</option>
            <option value="DBH Perikanan">DBH Perikanan</option>
            <option value="Bantuan KKP Pusat">Bantuan KKP Pusat</option>
          </select>
        </div>

        {/* Filter Status */}
        <div>
          <select
            id="select-filter-status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full py-2 px-3 text-xs sm:text-sm rounded-lg bg-[#161B22] border border-[#30363D] text-[#C9D1D9] focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          >
            <option value="all">Semua Status</option>
            <option value="draft">Draft</option>
            <option value="survey_berjalan">Survey Berjalan</option>
            <option value="hps_ditetapkan">HPS Ditetapkan</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>
      </div>

      {/* Projects List */}
      <div className="space-y-4">
        {filteredProjects.length === 0 ? (
          <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-12 text-center">
            <FolderKanban className="w-12 h-12 text-[#6E7681] mx-auto mb-3" />
            <h3 className="text-base font-semibold text-[#F0F6FC]">Tidak ada paket survey yang cocok</h3>
            <p className="text-xs text-[#8B949E] mt-1 max-w-md mx-auto">
              Cobalah mengubah kata kunci pencarian atau buat paket pengadaan baru.
            </p>
          </div>
        ) : (
          filteredProjects.map((project) => {
            const totalHps = project.items.reduce(
              (sum, it) => sum + (it.totalHpsFinal || 0),
              0
            );

            return (
              <div
                key={project.id}
                id={`project-card-${project.id}`}
                className="bg-[#0D1117] border border-[#1F242C] hover:border-amber-500/40 rounded-xl p-5 shadow-sm transition hover:bg-[#121720]"
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  {/* Left Column: Details */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2.5 py-0.5 bg-[#161B22] text-amber-400 rounded border border-[#30363D]">
                        {project.nomorBerkas}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded uppercase tracking-wider ${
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
                      <span className="text-xs font-medium px-2 py-0.5 bg-[#161B22] text-[#C9D1D9] rounded border border-[#30363D]">
                        {project.sumberDana} (TA {project.tahunAnggaran})
                      </span>
                    </div>

                    <h3
                      onClick={() => onSelectProject(project.id)}
                      className="text-base font-serif font-bold text-[#F0F6FC] hover:text-amber-400 cursor-pointer transition-colors"
                    >
                      {project.namaPaket}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs text-[#8B949E] pt-1">
                      <div>
                        <span className="text-[#6E7681]">PPK:</span>{' '}
                        <strong className="text-[#C9D1D9]">{project.ppk.nama.split(',')[0]}</strong>
                      </div>
                      <div>
                        <span className="text-[#6E7681]">Lokasi:</span>{' '}
                        <strong className="text-[#C9D1D9]">{project.lokasiSurvey}</strong>
                      </div>
                      <div>
                        <span className="text-[#6E7681]">Periode:</span>{' '}
                        <span className="text-[#C9D1D9]">{formatDateIndo(project.tanggalSurveyMulai)} s/d {formatDateIndo(project.tanggalSurveySelesai)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Values & Actions */}
                  <div className="lg:text-right border-t border-[#1F242C] lg:border-t-0 pt-3 lg:pt-0 w-full lg:w-auto flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#8B949E]">Total HPS Terhitung</p>
                      <p className="text-lg font-bold font-mono text-amber-400">
                        {formatRupiah(totalHps)}
                      </p>
                      <p className="text-[11px] text-[#6E7681]">
                        {project.items.length} Item disurvey • {project.selectedVendorIds.length} Vendor
                      </p>
                    </div>

                    <div className="flex items-center space-x-1.5 pt-2">
                      <button
                        id={`btn-excel-${project.id}`}
                        onClick={() => exportSurveyToExcel(project, vendors)}
                        title="Download Format Excel Resmi"
                        className="p-2 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] text-xs font-medium flex items-center gap-1 cursor-pointer transition"
                      >
                        <FileSpreadsheet className="w-4 h-4 text-green-500" />
                        <span className="hidden sm:inline">Excel</span>
                      </button>

                      <button
                        id={`btn-edit-meta-${project.id}`}
                        onClick={() => onEditProjectMetadata(project)}
                        title="Edit Info Paket"
                        className="p-2 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] hover:text-white border border-[#30363D] text-xs font-medium cursor-pointer transition"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        id={`btn-duplicate-${project.id}`}
                        onClick={() => onDuplicateProject(project)}
                        title="Duplikat Paket"
                        className="p-2 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] hover:text-white border border-[#30363D] text-xs font-medium cursor-pointer transition"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      <button
                        id={`btn-delete-${project.id}`}
                        onClick={() => onDeleteProject(project.id)}
                        title="Hapus Paket"
                        className="p-2 rounded bg-[#161B22] hover:bg-red-950/60 text-[#8B949E] hover:text-red-400 border border-[#30363D] text-xs font-medium cursor-pointer transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <button
                        id={`btn-open-detail-${project.id}`}
                        onClick={() => onSelectProject(project.id)}
                        className="px-3.5 py-2 rounded bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs font-bold flex items-center gap-1 cursor-pointer shadow transition"
                      >
                        <span>Kelola Survey</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
