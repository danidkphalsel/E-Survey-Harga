import React, { useState } from 'react';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  FileSpreadsheet,
  Printer,
  Sparkles,
  Calculator,
  Store,
  FileCheck2,
  Boxes,
  HelpCircle,
  TrendingDown,
  AlertCircle,
  Building2,
  Users,
  CheckCircle,
  ShieldAlert,
  Download,
  Info,
} from 'lucide-react';
import {
  SurveyProject,
  SurveyItem,
  Vendor,
  StandardCatalogItem,
  FisheriesCategory,
} from '../types';
import {
  formatRupiah,
  formatNumber,
  formatDateIndo,
  calculateNormalizedPrice,
  calculateItemPriceStats,
  terbilangRupiah,
} from '../utils/formatters';
import { exportSurveyToExcel } from '../utils/exportExcel';

interface ProjectDetailViewProps {
  project: SurveyProject;
  allVendors: Vendor[];
  catalog: StandardCatalogItem[];
  onBack: () => void;
  onUpdateProject: (updatedProject: SurveyProject) => void;
  onPrintPreview: (project: SurveyProject, docType?: string) => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  allVendors,
  catalog,
  onBack,
  onUpdateProject,
  onPrintPreview,
}) => {
  const [currentTab, setCurrentTab] = useState<'matrix' | 'hps' | 'info' | 'ai'>('matrix');
  const [items, setItems] = useState<SurveyItem[]>(project.items);
  const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>(project.selectedVendorIds);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string>(project.aiAnalysisText || '');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  // Add Item Modal / Catalog picker state
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<string>('all');

  // Selected vendor objects
  const activeVendors = selectedVendorIds
    .map((vid) => allVendors.find((v) => v.id === vid))
    .filter(Boolean) as Vendor[];

  // Recalculate HPS for an item based on its method
  const calculateItemHps = (item: SurveyItem, currentVendors: string[]): SurveyItem => {
    const stats = calculateItemPriceStats(item.vendorQuotes, currentVendors);
    let chosenBasePrice = 0;

    if (item.metodeHps === 'lowest') {
      chosenBasePrice = stats.min;
    } else if (item.metodeHps === 'average') {
      chosenBasePrice = stats.avg;
    } else if (item.metodeHps === 'median') {
      chosenBasePrice = stats.median;
    } else if (item.metodeHps === 'custom' && item.hpsCustomPrice) {
      chosenBasePrice = item.hpsCustomPrice;
    } else {
      chosenBasePrice = stats.min || 0;
    }

    const finalSatuan = Math.round(chosenBasePrice);
    const finalTotal = finalSatuan * (item.volume || 1);

    return {
      ...item,
      hargaSatuanHpsFinal: finalSatuan,
      totalHpsFinal: finalTotal,
    };
  };

  // Update item quote for a specific vendor
  const handleQuoteChange = (
    itemId: string,
    vendorId: string,
    field: string,
    value: any
  ) => {
    setItems((prevItems) => {
      return prevItems.map((item) => {
        if (item.id !== itemId) return item;

        const currentQuote = item.vendorQuotes[vendorId] || {
          vendorId,
          hargaSatuan: 0,
          termasukPPN: true,
          ongkosKirimPerUnit: 0,
          ketersediaan: 'Tersedia Ready',
          tanggalSurvey: new Date().toISOString().split('T')[0],
        };

        const updatedQuote = {
          ...currentQuote,
          [field]: value,
        };

        const updatedQuotes = {
          ...item.vendorQuotes,
          [vendorId]: updatedQuote,
        };

        const updatedItem = {
          ...item,
          vendorQuotes: updatedQuotes,
        };

        return calculateItemHps(updatedItem, selectedVendorIds);
      });
    });
  };

  // Update Item property (volume, spesifikasi, metodeHps, etc.)
  const handleItemPropertyChange = (
    itemId: string,
    field: keyof SurveyItem,
    value: any
  ) => {
    setItems((prevItems) => {
      return prevItems.map((item) => {
        if (item.id !== itemId) return item;
        const updatedItem = {
          ...item,
          [field]: value,
        };
        return calculateItemHps(updatedItem, selectedVendorIds);
      });
    });
  };

  // Apply a single HPS method to ALL items
  const handleApplyGlobalHpsMethod = (method: 'lowest' | 'average' | 'median') => {
    setItems((prevItems) => {
      return prevItems.map((item) => {
        const updated = { ...item, metodeHps: method };
        return calculateItemHps(updated, selectedVendorIds);
      });
    });
  };

  // Add Item from Catalog
  const handleAddFromCatalog = (catalogItem: StandardCatalogItem) => {
    const newItem: SurveyItem = {
      id: `item-${Date.now()}`,
      kodeBarang: catalogItem.kodeBarang,
      namaBarang: catalogItem.namaBarang,
      kategori: catalogItem.kategori,
      spesifikasiTeknis: catalogItem.spesifikasiStandar,
      satuan: catalogItem.satuanStandar,
      volume: 1,
      vendorQuotes: {},
      metodeHps: 'lowest',
      biayaOngkirHps: 0,
      overheadPercent: 5,
      ppnPercent: 11,
      hargaSatuanHpsFinal: catalogItem.estimasiHargaPasar,
      totalHpsFinal: catalogItem.estimasiHargaPasar,
      catatanItem: `Diimpor dari Katalog Standar (${catalogItem.referensiSumber})`,
    };

    // Pre-populate estimates for selected vendors
    selectedVendorIds.forEach((vid, idx) => {
      const deltaPercent = (idx - 1) * 0.03; // slight variation
      const estPrice = Math.round(catalogItem.estimasiHargaPasar * (1 + deltaPercent));
      newItem.vendorQuotes[vid] = {
        vendorId: vid,
        hargaSatuan: estPrice,
        termasukPPN: true,
        ongkosKirimPerUnit: 0,
        ketersediaan: 'Tersedia Ready',
        tanggalSurvey: new Date().toISOString().split('T')[0],
      };
    });

    const calculated = calculateItemHps(newItem, selectedVendorIds);
    setItems([...items, calculated]);
    setIsCatalogModalOpen(false);
  };

  // Add Blank Custom Item
  const handleAddBlankItem = () => {
    const newItem: SurveyItem = {
      id: `item-${Date.now()}`,
      kodeBarang: `PRK-CUST-${items.length + 1}`,
      namaBarang: 'Item Barang Perikanan Baru',
      kategori: 'penangkapan',
      spesifikasiTeknis: 'Spesifikasi teknis standar pengadaan...',
      satuan: 'Unit',
      volume: 1,
      vendorQuotes: {},
      metodeHps: 'lowest',
      biayaOngkirHps: 0,
      overheadPercent: 5,
      ppnPercent: 11,
      hargaSatuanHpsFinal: 0,
      totalHpsFinal: 0,
    };
    setItems([...items, newItem]);
  };

  // Delete Item
  const handleDeleteItem = (itemId: string) => {
    setItems(items.filter((it) => it.id !== itemId));
  };

  // Toggle Vendor selection for this package
  const handleToggleVendor = (vendorId: string) => {
    let newVendors: string[];
    if (selectedVendorIds.includes(vendorId)) {
      if (selectedVendorIds.length <= 1) {
        alert('Minimal pilih 1 vendor (Disarankan minimal 3 vendor untuk kepatuhan PBJ).');
        return;
      }
      newVendors = selectedVendorIds.filter((id) => id !== vendorId);
    } else {
      newVendors = [...selectedVendorIds, vendorId];
    }
    setSelectedVendorIds(newVendors);
    // Recalculate all items with new vendor set
    setItems(items.map((item) => calculateItemHps(item, newVendors)));
  };

  // Save changes to project
  const handleSaveProject = () => {
    const updated: SurveyProject = {
      ...project,
      items,
      selectedVendorIds,
      aiAnalysisText: aiAnalysis,
      status: items.length > 0 && items.every((it) => it.hargaSatuanHpsFinal > 0) ? 'hps_ditetapkan' : 'survey_berjalan',
      updatedAt: new Date().toISOString(),
    };
    onUpdateProject(updated);
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 3000);
  };

  // Call Server-side Gemini AI for survey review
  const handleRunAiAnalysis = async () => {
    setIsAiLoading(true);
    try {
      const response = await fetch('/api/ai/analyze-survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paketName: project.namaPaket,
          tahunAnggaran: project.tahunAnggaran,
          lokasiSurvey: project.lokasiSurvey,
          vendors: activeVendors.map((v) => ({
            nama: v.namaToko,
            lokasi: v.kotaKab,
            spesialisasi: v.kategoriSpesialisasi,
          })),
          items: items.map((it) => ({
            nama: it.namaBarang,
            satuan: it.satuan,
            volume: it.volume,
            hpsSatuan: it.hargaSatuanHpsFinal,
            hpsTotal: it.totalHpsFinal,
            quotes: Object.entries(it.vendorQuotes).map(([vid, q]) => {
              const quote = q as { hargaSatuan?: number; termasukPPN?: boolean; ongkosKirimPerUnit?: number };
              return {
                vendor: allVendors.find((v) => v.id === vid)?.namaToko || vid,
                hargaSatuan: quote?.hargaSatuan || 0,
                termasukPPN: quote?.termasukPPN || false,
                ongkir: quote?.ongkosKirimPerUnit || 0,
              };
            }),
          })),
        }),
      });

      const data = await response.json();
      if (data.analysis) {
        setAiAnalysis(data.analysis);
        setCurrentTab('ai');
      } else {
        alert(data.error || 'Gagal memproses analisis AI');
      }
    } catch (err: any) {
      console.error(err);
      alert('Terjadi kesalahan saat memanggil AI: ' + err.message);
    } finally {
      setIsAiLoading(false);
    }
  };

  const grandTotalHPS = items.reduce((sum, it) => sum + (it.totalHpsFinal || 0), 0);

  return (
    <div className="space-y-6 pb-16 text-[#E0E2E6]">
      {/* Top Header Navigation */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#0D1117] border border-[#1F242C] rounded-xl p-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <button
            id="btn-back-to-list"
            onClick={onBack}
            className="p-2 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] hover:text-white border border-[#30363D] transition cursor-pointer"
            title="Kembali ke Daftar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 bg-[#161B22] text-amber-400 rounded border border-[#30363D]">
                {project.nomorBerkas}
              </span>
              <span className="text-xs font-medium px-2 py-0.5 bg-[#161B22] text-[#C9D1D9] rounded border border-[#30363D]">
                {project.sumberDana}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded uppercase tracking-wider ${
                  project.status === 'hps_ditetapkan' || project.status === 'selesai'
                    ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}
              >
                {project.status === 'hps_ditetapkan' ? 'HPS Ditetapkan' : 'Survey Berjalan'}
              </span>
            </div>
            <h2 className="text-lg font-serif font-bold text-[#F0F6FC] mt-1 leading-snug">
              {project.namaPaket}
            </h2>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {saveSuccessMsg && (
            <span className="text-xs text-green-400 font-semibold flex items-center gap-1 bg-green-500/10 px-2.5 py-1 rounded border border-green-500/30">
              <CheckCircle className="w-4 h-4" />
              Tersimpan!
            </span>
          )}

          <button
            id="btn-export-excel-detail"
            onClick={() => exportSurveyToExcel({ ...project, items, selectedVendorIds }, allVendors)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] text-xs font-medium transition cursor-pointer"
            title="Download Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-green-500" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>

          <button
            id="btn-print-studio-detail"
            onClick={() => onPrintPreview({ ...project, items, selectedVendorIds, aiAnalysisText: aiAnalysis })}
            className="flex items-center space-x-1.5 px-3 py-2 rounded bg-[#161B22] hover:bg-[#21262D] text-amber-400 border border-[#30363D] text-xs font-medium transition cursor-pointer"
            title="Cetak Berita Acara & HPS"
          >
            <Printer className="w-4 h-4" />
            <span>Studio Cetak</span>
          </button>

          <button
            id="btn-save-project-detail"
            onClick={handleSaveProject}
            className="flex items-center space-x-1.5 px-4 py-2 rounded bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs sm:text-sm font-bold shadow transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="border-b border-[#1F242C]">
        <div className="flex space-x-2 sm:space-x-4 overflow-x-auto">
          <button
            id="tab-btn-matrix"
            onClick={() => setCurrentTab('matrix')}
            className={`py-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer transition flex items-center gap-1.5 ${
              currentTab === 'matrix'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-[#8B949E] hover:text-[#C9D1D9]'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Matriks Survey 3 Toko / Vendor ({items.length} Item)</span>
          </button>

          <button
            id="tab-btn-hps"
            onClick={() => setCurrentTab('hps')}
            className={`py-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer transition flex items-center gap-1.5 ${
              currentTab === 'hps'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-[#8B949E] hover:text-[#C9D1D9]'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Penetapan HPS ({formatRupiah(grandTotalHPS)})</span>
          </button>

          <button
            id="tab-btn-ai"
            onClick={() => setCurrentTab('ai')}
            className={`py-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer transition flex items-center gap-1.5 ${
              currentTab === 'ai'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-[#8B949E] hover:text-[#C9D1D9]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Asisten AI Analisis Pasar PBJ</span>
          </button>

          <button
            id="tab-btn-info"
            onClick={() => setCurrentTab('info')}
            className={`py-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer transition flex items-center gap-1.5 ${
              currentTab === 'info'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-[#8B949E] hover:text-[#C9D1D9]'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Informasi Paket & Pejabat</span>
          </button>
        </div>
      </div>

      {/* Vendor Selector Bar */}
      <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#8B949E]">
            Toko / Vendor Survey Terpilih:
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {allVendors.map((v) => {
            const isSelected = selectedVendorIds.includes(v.id);
            return (
              <button
                key={v.id}
                id={`btn-toggle-vendor-${v.id}`}
                onClick={() => handleToggleVendor(v.id)}
                className={`text-xs px-3 py-1.5 rounded border transition font-medium cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-amber-600 text-[#05070A] border-amber-500 font-bold shadow'
                    : 'bg-[#161B22] text-[#C9D1D9] border-[#30363D] hover:bg-[#21262D]'
                }`}
              >
                <span>{v.namaToko}</span>
                <span className="text-[10px] opacity-80">({v.kotaKab.split(',')[0]})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: MATRIKS SURVEY HARGA */}
      {currentTab === 'matrix' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-serif font-bold text-[#F0F6FC]">
                Matriks Komparasi Harga Lapangan Antar Vendor
              </h3>
              <p className="text-xs text-[#8B949E]">
                Input penawaran harga per unit dari toko/distributor di Labuha, Babang, Ternate, maupun Surabaya.
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                id="btn-open-catalog-modal"
                onClick={() => setIsCatalogModalOpen(true)}
                className="bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs font-bold px-3 py-2 rounded shadow transition flex items-center gap-1 cursor-pointer"
              >
                <Boxes className="w-4 h-4" />
                <span>Pilih dari Katalog Standar</span>
              </button>
              <button
                id="btn-add-blank-item"
                onClick={handleAddBlankItem}
                className="bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] text-xs font-semibold px-3 py-2 rounded transition flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Item Manual</span>
              </button>
            </div>
          </div>

          {/* Matrix Items Cards */}
          {items.length === 0 ? (
            <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-12 text-center">
              <Boxes className="w-12 h-12 text-[#6E7681] mx-auto mb-3" />
              <h4 className="text-base font-semibold text-[#F0F6FC]">Belum ada item barang dalam survey ini</h4>
              <p className="text-xs text-[#8B949E] mt-1 max-w-sm mx-auto">
                Silakan pilih dari katalog standar barang perikanan atau tambahkan item baru.
              </p>
              <button
                onClick={() => setIsCatalogModalOpen(true)}
                className="mt-3 bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs font-bold px-3.5 py-2 rounded cursor-pointer inline-flex items-center gap-1 shadow"
              >
                <Boxes className="w-4 h-4" />
                <span>Buka Katalog Standar</span>
              </button>
            </div>
          ) : (
            items.map((item, itemIdx) => {
              const stats = calculateItemPriceStats(item.vendorQuotes, selectedVendorIds);

              return (
                <div
                  key={item.id}
                  id={`item-survey-card-${item.id}`}
                  className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-4 sm:p-5 shadow-sm space-y-4"
                >
                  {/* Item Header */}
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 pb-3 border-b border-[#1F242C]">
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="w-6 h-6 rounded bg-amber-500 text-[#05070A] text-xs font-bold flex items-center justify-center">
                          {itemIdx + 1}
                        </span>
                        <input
                          type="text"
                          value={item.kodeBarang}
                          onChange={(e) => handleItemPropertyChange(item.id, 'kodeBarang', e.target.value)}
                          placeholder="Kode Barang"
                          className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#161B22] border border-[#30363D] text-[#F0F6FC] w-32 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                        />
                        <select
                          value={item.kategori}
                          onChange={(e) => handleItemPropertyChange(item.id, 'kategori', e.target.value as FisheriesCategory)}
                          className="text-xs rounded bg-[#161B22] border border-[#30363D] py-0.5 px-2 text-[#C9D1D9] focus:outline-none focus:border-amber-500"
                        >
                          <option value="penangkapan">Perikanan Tangkap</option>
                          <option value="budidaya">Perikanan Budidaya</option>
                          <option value="pengolahan_pemasaran">Pengolahan & Pemasaran</option>
                          <option value="pengawasan_sarpras">Pengawasan & Sarpras</option>
                        </select>
                      </div>

                      <input
                        type="text"
                        value={item.namaBarang}
                        onChange={(e) => handleItemPropertyChange(item.id, 'namaBarang', e.target.value)}
                        placeholder="Nama Barang & Merek / Tipe..."
                        className="text-sm font-bold text-[#F0F6FC] w-full rounded bg-[#161B22] border border-[#30363D] px-2.5 py-1.5 focus:ring-1 focus:ring-amber-500 focus:outline-none mt-1"
                      />
                    </div>

                    {/* Volume & Satuan */}
                    <div className="flex items-center space-x-3">
                      <div>
                        <label className="text-[10px] uppercase font-bold text-[#8B949E] block">Volume</label>
                        <input
                          type="number"
                          min="1"
                          value={item.volume}
                          onChange={(e) => handleItemPropertyChange(item.id, 'volume', parseFloat(e.target.value) || 1)}
                          className="w-20 text-xs font-bold text-[#F0F6FC] bg-[#161B22] border border-[#30363D] rounded px-2 py-1 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase font-bold text-[#8B949E] block">Satuan</label>
                        <input
                          type="text"
                          value={item.satuan}
                          onChange={(e) => handleItemPropertyChange(item.id, 'satuan', e.target.value)}
                          placeholder="Unit/Set/Kg"
                          className="w-24 text-xs font-semibold text-[#F0F6FC] bg-[#161B22] border border-[#30363D] rounded px-2 py-1 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                        />
                      </div>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-2 text-[#6E7681] hover:text-red-400 rounded bg-[#161B22] hover:bg-red-950/50 border border-[#30363D] transition cursor-pointer mt-4"
                        title="Hapus Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Spesifikasi Teknis Field */}
                  <div>
                    <label className="text-[11px] font-semibold text-[#8B949E] block mb-1">
                      Spesifikasi Teknis Lengkap Standar PBJ:
                    </label>
                    <textarea
                      rows={2}
                      value={item.spesifikasiTeknis}
                      onChange={(e) => handleItemPropertyChange(item.id, 'spesifikasiTeknis', e.target.value)}
                      placeholder="Uraikan dimensi, material, daya mesin, kapasitas, standar SNI..."
                      className="w-full text-xs text-[#E0E2E6] bg-[#161B22] border border-[#30363D] rounded-lg p-2 focus:ring-1 focus:ring-amber-500 focus:outline-none leading-relaxed"
                    />
                  </div>

                  {/* Multi-Vendor Comparison Grid for this Item */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#080B10] p-3 rounded-xl border border-[#1F242C]">
                    {activeVendors.map((vendor, vIdx) => {
                      const quote = item.vendorQuotes[vendor.id] || {
                        vendorId: vendor.id,
                        hargaSatuan: 0,
                        termasukPPN: true,
                        ongkosKirimPerUnit: 0,
                        ketersediaan: 'Tersedia Ready',
                        tanggalSurvey: new Date().toISOString().split('T')[0],
                      };

                      const normPrice = calculateNormalizedPrice(quote);
                      const isLowest = normPrice > 0 && normPrice === stats.min;

                      return (
                        <div
                          key={vendor.id}
                          className={`p-3 rounded-lg border transition ${
                            isLowest
                              ? 'bg-[#121720] border-amber-500/50 shadow-sm'
                              : 'bg-[#161B22] border-[#1F242C]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-bold text-[#F0F6FC] truncate" title={vendor.namaToko}>
                              {vIdx + 1}. {vendor.namaToko}
                            </span>
                            {isLowest && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-500 text-[#05070A] rounded">
                                Terendah
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-[#8B949E] mb-2">
                            {vendor.kotaKab}
                          </p>

                          <div className="space-y-2">
                            <div>
                              <label className="text-[10px] font-semibold text-[#8B949E] block">
                                Harga Survey Satuan (Rp)
                              </label>
                              <input
                                type="number"
                                step="1000"
                                value={quote.hargaSatuan || ''}
                                onChange={(e) =>
                                  handleQuoteChange(
                                    item.id,
                                    vendor.id,
                                    'hargaSatuan',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                placeholder="0"
                                className="w-full text-xs font-mono font-bold text-[#F0F6FC] bg-[#0D1117] border border-[#30363D] rounded px-2 py-1 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                              />
                            </div>

                            <div className="flex items-center justify-between text-[11px]">
                              <label className="flex items-center space-x-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={quote.termasukPPN}
                                  onChange={(e) =>
                                    handleQuoteChange(
                                      item.id,
                                      vendor.id,
                                      'termasukPPN',
                                      e.target.checked
                                    )
                                  }
                                  className="rounded text-amber-500 focus:ring-amber-500 h-3.5 w-3.5 bg-[#0D1117] border-[#30363D]"
                                />
                                <span className="text-[#C9D1D9]">Sudah PPN 11%</span>
                              </label>

                              <span className="text-[10px] text-[#8B949E]">
                                Total +PPN: <strong className="text-amber-400 font-mono">{formatRupiah(normPrice)}</strong>
                              </span>
                            </div>

                            <div>
                              <label className="text-[10px] text-[#8B949E] block">
                                Ongkos Kirim ke Labuha / Unit
                              </label>
                              <input
                                type="number"
                                step="5000"
                                value={quote.ongkosKirimPerUnit || ''}
                                onChange={(e) =>
                                  handleQuoteChange(
                                    item.id,
                                    vendor.id,
                                    'ongkosKirimPerUnit',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                placeholder="0"
                                className="w-full text-xs font-mono text-[#E0E2E6] bg-[#0D1117] border border-[#30363D] rounded px-2 py-0.5 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Summary Bar per Item */}
                  <div className="bg-[#161B22] border border-[#1F242C] rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span>
                        Harga Terendah: <strong className="text-amber-400 font-mono">{formatRupiah(stats.min)}</strong>
                      </span>
                      <span className="text-[#30363D]">|</span>
                      <span>
                        Rata-Rata: <strong className="text-[#C9D1D9] font-mono">{formatRupiah(stats.avg)}</strong>
                      </span>
                      <span className="text-[#30363D]">|</span>
                      <span>
                        Deviasi: <strong className="text-amber-500">{stats.deviationPercent}%</strong>
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-semibold text-[#8B949E]">Metode HPS:</span>
                        <select
                          value={item.metodeHps}
                          onChange={(e) =>
                            handleItemPropertyChange(
                              item.id,
                              'metodeHps',
                              e.target.value as any
                            )
                          }
                          className="text-xs bg-[#0D1117] border border-[#30363D] rounded px-2 py-1 font-medium text-[#F0F6FC] focus:outline-none focus:border-amber-500"
                        >
                          <option value="lowest">Harga Terendah</option>
                          <option value="average">Harga Rata-Rata</option>
                          <option value="median">Harga Median</option>
                          <option value="custom">Manual / Kustom</option>
                        </select>
                      </div>

                      {item.metodeHps === 'custom' && (
                        <input
                          type="number"
                          value={item.hpsCustomPrice || ''}
                          onChange={(e) =>
                            handleItemPropertyChange(
                              item.id,
                              'hpsCustomPrice',
                              parseFloat(e.target.value) || 0
                            )
                          }
                          placeholder="Harga Custom"
                          className="w-28 text-xs font-mono font-bold border border-[#30363D] rounded px-2 py-1 bg-[#0D1117] text-[#F0F6FC]"
                        />
                      )}

                      <div className="text-right">
                        <span className="text-[10px] text-[#8B949E] block">Total HPS Item</span>
                        <span className="text-xs font-bold font-mono text-amber-400">
                          {formatRupiah(item.totalHpsFinal)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: PENETAPAN HPS & REKAPITULASI */}
      {currentTab === 'hps' && (
        <div className="space-y-6">
          <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[#1F242C]">
              <div>
                <h3 className="text-base font-serif font-bold text-[#F0F6FC] flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-amber-500" />
                  <span>Kalkulasi & Penetapan Harga Perkiraan Sendiri (HPS)</span>
                </h3>
                <p className="text-xs text-[#8B949E]">
                  Perhitungan resmi oleh PPK Dinas Kelautan dan Perikanan Kab. Halmahera Selatan
                </p>
              </div>

              {/* Global Method Setter */}
              <div className="flex items-center space-x-2">
                <span className="text-xs text-[#8B949E]">Set Semua Item ke:</span>
                <button
                  onClick={() => handleApplyGlobalHpsMethod('lowest')}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 transition cursor-pointer"
                >
                  Harga Terendah
                </button>
                <button
                  onClick={() => handleApplyGlobalHpsMethod('average')}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-[#161B22] text-[#C9D1D9] border border-[#30363D] hover:bg-[#21262D] transition cursor-pointer"
                >
                  Harga Rata-Rata
                </button>
              </div>
            </div>

            {/* HPS Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#080B10] text-[#E0E2E6] font-bold border border-[#1F242C]">
                    <th className="py-2.5 px-3 border border-[#1F242C] text-center w-10">No</th>
                    <th className="py-2.5 px-3 border border-[#1F242C]">Kode & Nama Barang</th>
                    <th className="py-2.5 px-3 border border-[#1F242C] text-center">Vol</th>
                    <th className="py-2.5 px-3 border border-[#1F242C] text-center">Satuan</th>
                    <th className="py-2.5 px-3 border border-[#1F242C] text-right">Harga Terendah</th>
                    <th className="py-2.5 px-3 border border-[#1F242C] text-right">Harga Rata-Rata</th>
                    <th className="py-2.5 px-3 border border-[#1F242C] text-center">Metode Terpilih</th>
                    <th className="py-2.5 px-3 border border-[#1F242C] text-right">HPS Satuan (Rp)</th>
                    <th className="py-2.5 px-3 border border-[#1F242C] text-right">Total HPS (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F242C]">
                  {items.map((item, idx) => {
                    const stats = calculateItemPriceStats(item.vendorQuotes, selectedVendorIds);
                    return (
                      <tr key={item.id} className="hover:bg-[#161B22]/70">
                        <td className="py-2.5 px-3 border border-[#1F242C] text-center font-bold text-[#8B949E]">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3 border border-[#1F242C]">
                          <p className="font-bold text-[#F0F6FC]">{item.namaBarang}</p>
                          <p className="text-[11px] text-[#8B949E] font-mono">{item.kodeBarang}</p>
                        </td>
                        <td className="py-2.5 px-3 border border-[#1F242C] text-center font-bold text-[#F0F6FC]">
                          {item.volume}
                        </td>
                        <td className="py-2.5 px-3 border border-[#1F242C] text-center text-[#8B949E]">
                          {item.satuan}
                        </td>
                        <td className="py-2.5 px-3 border border-[#1F242C] text-right font-mono text-amber-400">
                          {formatRupiah(stats.min)}
                        </td>
                        <td className="py-2.5 px-3 border border-[#1F242C] text-right font-mono text-[#8B949E]">
                          {formatRupiah(stats.avg)}
                        </td>
                        <td className="py-2.5 px-3 border border-[#1F242C] text-center">
                          <span className="text-[11px] px-2 py-0.5 bg-[#161B22] text-[#C9D1D9] border border-[#30363D] rounded font-medium">
                            {item.metodeHps === 'lowest' ? 'Harga Terendah' : item.metodeHps === 'average' ? 'Rata-Rata' : 'Manual'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 border border-[#1F242C] text-right font-mono font-bold text-[#F0F6FC]">
                          {formatRupiah(item.hargaSatuanHpsFinal)}
                        </td>
                        <td className="py-2.5 px-3 border border-[#1F242C] text-right font-mono font-bold text-amber-400">
                          {formatRupiah(item.totalHpsFinal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-[#161B22] text-[#F0F6FC] font-bold border border-[#1F242C]">
                    <td colSpan={8} className="py-3 px-4 border border-[#1F242C] text-right uppercase text-xs">
                      TOTAL HARGA PERKIRAAN SENDIRI (HPS) + PPN 11%:
                    </td>
                    <td className="py-3 px-4 border border-[#1F242C] text-right font-mono text-base text-amber-400">
                      {formatRupiah(grandTotalHPS)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Terbilang Banner */}
            <div className="bg-[#080B10] text-[#E0E2E6] rounded-xl p-4 border border-[#1F242C]">
              <p className="text-xs text-[#8B949E] uppercase tracking-wider font-semibold">
                Terbilang Dokumen Keuangan:
              </p>
              <p className="text-sm sm:text-base font-serif font-bold text-amber-400 mt-1 italic">
                "{terbilangRupiah(grandTotalHPS)}"
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ASISTEN AI ANALISIS PASAR & JUSTIFIKASI PBJ */}
      {currentTab === 'ai' && (
        <div className="space-y-4">
          <div className="bg-[#080B10] text-[#E0E2E6] rounded-xl p-5 border border-[#1F242C] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-serif font-bold flex items-center gap-2 text-amber-400">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>Analisis AI Kewajaran Harga & Dokumen Justifikasi PPK</span>
              </h3>
              <p className="text-xs text-[#8B949E] mt-1 max-w-2xl">
                Didukung model Gemini 2.5: Memeriksa deviasi harga antar toko, faktor logistik kepulauan Halmahera Selatan, dan menyusun catatan justifikasi untuk Berita Acara serta mitigasi audit BPK.
              </p>
            </div>
            <button
              id="btn-run-ai-analysis"
              onClick={handleRunAiAnalysis}
              disabled={isAiLoading}
              className="bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-[#05070A] text-xs sm:text-sm font-bold px-4 py-2.5 rounded shadow transition cursor-pointer flex items-center gap-2 shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAiLoading ? 'Menganalisis...' : 'Jalankan Analisis AI'}</span>
            </button>
          </div>

          <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-serif font-bold text-[#F0F6FC] flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-amber-500" />
              <span>Hasil Analisis & Catatan Rekomendasi PPK:</span>
            </h4>

            {aiAnalysis ? (
              <div className="p-4 bg-[#161B22] rounded-xl border border-[#1F242C] text-xs sm:text-sm text-[#E0E2E6] whitespace-pre-wrap leading-relaxed">
                {aiAnalysis}
              </div>
            ) : (
              <div className="p-8 text-center bg-[#161B22]/50 rounded-xl border border-dashed border-[#30363D]">
                <Sparkles className="w-8 h-8 text-[#6E7681] mx-auto mb-2" />
                <p className="text-xs font-semibold text-[#C9D1D9]">
                  Belum ada analisis yang dijalankan untuk paket ini.
                </p>
                <p className="text-[11px] text-[#8B949E] mt-1">
                  Klik tombol "Jalankan Analisis AI" di atas untuk mendapatkan telaah kepatuhan dan kewajaran harga.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: INFORMASI PAKET & PEJABAT */}
      {currentTab === 'info' && (
        <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B949E] flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-amber-500" />
                <span>Identitas Paket Pengadaan</span>
              </h4>

              <div>
                <label className="text-xs font-semibold text-[#C9D1D9] block mb-1">Nama Paket</label>
                <input
                  type="text"
                  value={project.namaPaket}
                  onChange={(e) => onUpdateProject({ ...project, namaPaket: e.target.value })}
                  className="w-full text-xs rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#C9D1D9] block mb-1">Nomor Berkas</label>
                  <input
                    type="text"
                    value={project.nomorBerkas}
                    onChange={(e) => onUpdateProject({ ...project, nomorBerkas: e.target.value })}
                    className="w-full text-xs rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2.5 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#C9D1D9] block mb-1">Tahun Anggaran</label>
                  <input
                    type="number"
                    value={project.tahunAnggaran}
                    onChange={(e) => onUpdateProject({ ...project, tahunAnggaran: parseInt(e.target.value) || 2026 })}
                    className="w-full text-xs rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2.5 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#C9D1D9] block mb-1">Lokasi Survey</label>
                <input
                  type="text"
                  value={project.lokasiSurvey}
                  onChange={(e) => onUpdateProject({ ...project, lokasiSurvey: e.target.value })}
                  className="w-full text-xs rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Pejabat Pengadaan & PPK */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B949E] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-amber-500" />
                <span>Pejabat Terkait PBJ DKP Halsel</span>
              </h4>

              <div className="p-3 bg-[#161B22] rounded-lg border border-[#1F242C] space-y-2">
                <p className="text-xs font-bold text-[#F0F6FC]">Pejabat Pembuat Komitmen (PPK):</p>
                <input
                  type="text"
                  value={project.ppk.nama}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      ppk: { ...project.ppk, nama: e.target.value },
                    })
                  }
                  placeholder="Nama Lengkap & Gelar PPK"
                  className="w-full text-xs bg-[#0D1117] text-[#F0F6FC] rounded border border-[#30363D] px-2 py-1.5 focus:outline-none focus:border-amber-500"
                />
                <input
                  type="text"
                  value={project.ppk.nip}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      ppk: { ...project.ppk, nip: e.target.value },
                    })
                  }
                  placeholder="NIP PPK"
                  className="w-full text-xs bg-[#0D1117] text-[#F0F6FC] rounded border border-[#30363D] px-2 py-1.5 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="p-3 bg-[#161B22] rounded-lg border border-[#1F242C] space-y-2">
                <p className="text-xs font-bold text-[#F0F6FC]">Pejabat Pengadaan (PP/Barang Jasa):</p>
                <input
                  type="text"
                  value={project.pejabatPengadaan.nama}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      pejabatPengadaan: {
                        ...project.pejabatPengadaan,
                        nama: e.target.value,
                      },
                    })
                  }
                  placeholder="Nama Pejabat Pengadaan"
                  className="w-full text-xs bg-[#0D1117] text-[#F0F6FC] rounded border border-[#30363D] px-2 py-1.5 focus:outline-none focus:border-amber-500"
                />
                <input
                  type="text"
                  value={project.pejabatPengadaan.nip}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      pejabatPengadaan: {
                        ...project.pejabatPengadaan,
                        nip: e.target.value,
                      },
                    })
                  }
                  placeholder="NIP Pejabat Pengadaan"
                  className="w-full text-xs bg-[#0D1117] text-[#F0F6FC] rounded border border-[#30363D] px-2 py-1.5 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Pick from Standard Catalog */}
      {isCatalogModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0D1117] rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-[#1F242C] text-[#E0E2E6]">
            <div className="p-4 sm:p-5 border-b border-[#1F242C] flex items-center justify-between">
              <div>
                <h3 className="text-base font-serif font-bold text-[#F0F6FC] flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-amber-500" />
                  <span>Katalog Standar Barang Perikanan (SSH DKP Halsel)</span>
                </h3>
                <p className="text-xs text-[#8B949E]">
                  Pilih item barang standar yang telah dilengkapi spesifikasi teknis dan estimasi harga pasar.
                </p>
              </div>
              <button
                onClick={() => setIsCatalogModalOpen(false)}
                className="text-[#8B949E] hover:text-white text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Search and Filters */}
            <div className="p-4 border-b border-[#1F242C] grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Cari mesin, jaring, coolbox, bibit..."
                className="sm:col-span-2 text-xs bg-[#161B22] border border-[#30363D] text-[#F0F6FC] rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500"
              />
              <select
                value={catalogCategory}
                onChange={(e) => setCatalogCategory(e.target.value)}
                className="text-xs bg-[#161B22] border border-[#30363D] text-[#C9D1D9] rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500"
              >
                <option value="all">Semua Kategori</option>
                <option value="penangkapan">Perikanan Tangkap</option>
                <option value="budidaya">Perikanan Budidaya</option>
                <option value="pengolahan_pemasaran">Pengolahan & Pemasaran</option>
                <option value="pengawasan_sarpras">Pengawasan & Sarpras</option>
              </select>
            </div>

            {/* Catalog List */}
            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              {catalog
                .filter((catItem) => {
                  const matchSearch =
                    catItem.namaBarang.toLowerCase().includes(catalogSearch.toLowerCase()) ||
                    catItem.spesifikasiStandar.toLowerCase().includes(catalogSearch.toLowerCase()) ||
                    catItem.kodeBarang.toLowerCase().includes(catalogSearch.toLowerCase());
                  const matchCat = catalogCategory === 'all' || catItem.kategori === catalogCategory;
                  return matchSearch && matchCat;
                })
                .map((catItem) => (
                  <div
                    key={catItem.id}
                    className="p-3.5 rounded-lg border border-[#1F242C] hover:border-amber-500/50 bg-[#161B22] hover:bg-[#21262D] transition flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-[#0D1117] text-amber-400 rounded border border-[#30363D]">
                          {catItem.kodeBarang}
                        </span>
                        <span className="text-[10px] uppercase font-semibold px-2 py-0.5 bg-[#0D1117] text-[#C9D1D9] rounded border border-[#30363D]">
                          {catItem.kategori.replace('_', ' ')}
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-[#F0F6FC]">
                        {catItem.namaBarang}
                      </h4>
                      <p className="text-[11px] text-[#8B949E] line-clamp-2 leading-relaxed">
                        {catItem.spesifikasiStandar}
                      </p>
                      <p className="text-[10px] text-[#6E7681] pt-0.5">
                        Ref: {catItem.referensiSumber}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-[#8B949E] block">Est. Pasar Satuan</span>
                      <span className="text-xs font-bold font-mono text-amber-400 block">
                        {formatRupiah(catItem.estimasiHargaPasar)}
                      </span>
                      <button
                        onClick={() => handleAddFromCatalog(catItem)}
                        className="mt-2 px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs font-bold cursor-pointer shadow transition"
                      >
                        + Tambahkan
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
