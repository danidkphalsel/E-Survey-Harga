import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Sparkles,
  Boxes,
  Edit,
  Trash2,
  Ship,
  Fish,
  Snowflake,
  ShieldAlert,
} from 'lucide-react';
import { StandardCatalogItem, FisheriesCategory } from '../types';
import { formatRupiah } from '../utils/formatters';

interface CatalogManagementViewProps {
  catalog: StandardCatalogItem[];
  onAddCatalogItem: (item: StandardCatalogItem) => void;
  onUpdateCatalogItem: (item: StandardCatalogItem) => void;
  onDeleteCatalogItem: (itemId: string) => void;
}

export const CatalogManagementView: React.FC<CatalogManagementViewProps> = ({
  catalog,
  onAddCatalogItem,
  onUpdateCatalogItem,
  onDeleteCatalogItem,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StandardCatalogItem | null>(null);

  // Form State
  const [kodeBarang, setKodeBarang] = useState('');
  const [namaBarang, setNamaBarang] = useState('');
  const [kategori, setKategori] = useState<FisheriesCategory>('penangkapan');
  const [spesifikasiStandar, setSpesifikasiStandar] = useState('');
  const [satuanStandar, setSatuanStandar] = useState('Unit');
  const [estimasiHargaPasar, setEstimasiHargaPasar] = useState<number>(0);
  const [referensiSumber, setReferensiSumber] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  const openCreateModal = () => {
    setEditingItem(null);
    setKodeBarang(`PRK-${Date.now().toString().slice(-4)}`);
    setNamaBarang('');
    setKategori('penangkapan');
    setSpesifikasiStandar('');
    setSatuanStandar('Unit');
    setEstimasiHargaPasar(0);
    setReferensiSumber('Survey Pasar Labuha 2026');
    setIsModalOpen(true);
  };

  const openEditModal = (item: StandardCatalogItem) => {
    setEditingItem(item);
    setKodeBarang(item.kodeBarang);
    setNamaBarang(item.namaBarang);
    setKategori(item.kategori);
    setSpesifikasiStandar(item.spesifikasiStandar);
    setSatuanStandar(item.satuanStandar);
    setEstimasiHargaPasar(item.estimasiHargaPasar);
    setReferensiSumber(item.referensiSumber);
    setIsModalOpen(true);
  };

  const handleGenerateAiSpecs = async () => {
    if (!namaBarang.trim()) {
      alert('Ketikkan nama barang terlebih dahulu untuk di-generate oleh AI.');
      return;
    }
    setIsAiGenerating(true);
    try {
      const res = await fetch('/api/ai/generate-specs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemName: namaBarang,
          category: kategori,
          kapasitas: 'Standar Kelautan & Perikanan Halmahera Selatan',
          targetPengguna: 'Nelayan Tradisional / Pembudidaya Ikan Kab. Halmahera Selatan',
        }),
      });
      const data = await res.json();
      if (data.specification) {
        setSpesifikasiStandar(data.specification);
      } else {
        alert(data.error || 'Gagal menghasilkan spesifikasi AI');
      }
    } catch (err: any) {
      alert('Kesalahan AI: ' + err.message);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaBarang.trim()) return;

    if (editingItem) {
      onUpdateCatalogItem({
        ...editingItem,
        kodeBarang,
        namaBarang,
        kategori,
        spesifikasiStandar,
        satuanStandar,
        estimasiHargaPasar,
        referensiSumber,
      });
    } else {
      const newItem: StandardCatalogItem = {
        id: `cat-${Date.now()}`,
        kodeBarang,
        namaBarang,
        kategori,
        spesifikasiStandar,
        satuanStandar,
        estimasiHargaPasar,
        referensiSumber,
      };
      onAddCatalogItem(newItem);
    }
    setIsModalOpen(false);
  };

  const filteredCatalog = catalog.filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchSearch =
      item.namaBarang.toLowerCase().includes(term) ||
      item.kodeBarang.toLowerCase().includes(term) ||
      item.spesifikasiStandar.toLowerCase().includes(term);
    const matchCat = selectedCategory === 'all' || item.kategori === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6 pb-16 text-[#E0E2E6]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#F0F6FC] flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-amber-500" />
            <span>Katalog Standar Satuan Harga (SSH) Barang Perikanan</span>
          </h2>
          <p className="text-xs text-[#8B949E] mt-0.5">
            Database referensi spesifikasi teknis dan estimasi harga barang PBJ Dinas Kelautan dan Perikanan Kab. Halmahera Selatan
          </p>
        </div>
        <button
          id="btn-add-catalog-item"
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs sm:text-sm font-bold px-4 py-2.5 rounded shadow transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Item Katalog</span>
        </button>
      </div>

      {/* Category Pills & Search */}
      <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition cursor-pointer border ${
              selectedCategory === 'all'
                ? 'bg-amber-600 text-[#05070A] border-amber-500 font-bold'
                : 'bg-[#161B22] text-[#C9D1D9] border-[#30363D] hover:bg-[#21262D]'
            }`}
          >
            Semua Kategori ({catalog.length})
          </button>
          <button
            onClick={() => setSelectedCategory('penangkapan')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1 border ${
              selectedCategory === 'penangkapan'
                ? 'bg-amber-600 text-[#05070A] border-amber-500 font-bold'
                : 'bg-[#161B22] text-[#C9D1D9] border-[#30363D] hover:bg-[#21262D]'
            }`}
          >
            <Ship className="w-3.5 h-3.5" />
            <span>Perikanan Tangkap</span>
          </button>
          <button
            onClick={() => setSelectedCategory('budidaya')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1 border ${
              selectedCategory === 'budidaya'
                ? 'bg-amber-600 text-[#05070A] border-amber-500 font-bold'
                : 'bg-[#161B22] text-[#C9D1D9] border-[#30363D] hover:bg-[#21262D]'
            }`}
          >
            <Fish className="w-3.5 h-3.5" />
            <span>Perikanan Budidaya</span>
          </button>
          <button
            onClick={() => setSelectedCategory('pengolahan_pemasaran')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1 border ${
              selectedCategory === 'pengolahan_pemasaran'
                ? 'bg-amber-600 text-[#05070A] border-amber-500 font-bold'
                : 'bg-[#161B22] text-[#C9D1D9] border-[#30363D] hover:bg-[#21262D]'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            <span>Pengolahan & Pemasaran (P2HP)</span>
          </button>
          <button
            onClick={() => setSelectedCategory('pengawasan_sarpras')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1 border ${
              selectedCategory === 'pengawasan_sarpras'
                ? 'bg-amber-600 text-[#05070A] border-amber-500 font-bold'
                : 'bg-[#161B22] text-[#C9D1D9] border-[#30363D] hover:bg-[#21262D]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Pengawasan & Sarpras</span>
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#8B949E] absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari nama barang, kode, atau kata kunci spesifikasi teknis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] placeholder-[#8B949E] focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCatalog.map((item) => (
          <div
            key={item.id}
            id={`cat-card-${item.id}`}
            className="bg-[#0D1117] border border-[#1F242C] hover:border-amber-500/50 rounded-xl p-5 shadow-sm transition flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-[#161B22] text-amber-400 rounded border border-[#30363D]">
                  {item.kodeBarang}
                </span>
                <span
                  className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-[#161B22] text-[#C9D1D9] border border-[#30363D]"
                >
                  {item.kategori.replace('_', ' ')}
                </span>
              </div>

              <h3 className="text-sm font-serif font-bold text-[#F0F6FC] leading-snug">
                {item.namaBarang}
              </h3>

              <p className="text-xs text-[#8B949E] line-clamp-3 leading-relaxed">
                {item.spesifikasiStandar}
              </p>

              <div className="pt-2 border-t border-[#1F242C] flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-[#8B949E] block">Estimasi Pasar</span>
                  <strong className="text-amber-400 font-bold font-mono text-sm">
                    {formatRupiah(item.estimasiHargaPasar)}
                  </strong>
                  <span className="text-[10px] text-[#8B949E]"> / {item.satuanStandar}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#1F242C] flex items-center justify-between text-[11px] text-[#8B949E]">
              <span className="truncate max-w-[160px]">{item.referensiSumber}</span>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => openEditModal(item)}
                  className="p-1.5 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] transition cursor-pointer"
                  title="Edit Item"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Hapus item ${item.namaBarang} dari katalog?`)) {
                      onDeleteCatalogItem(item.id);
                    }
                  }}
                  className="p-1.5 rounded bg-[#161B22] hover:bg-red-950/50 text-[#8B949E] hover:text-red-400 border border-[#30363D] transition cursor-pointer"
                  title="Hapus Item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Add / Edit Catalog Item */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0D1117] rounded-xl max-w-xl w-full p-6 shadow-2xl border border-[#1F242C] space-y-4 max-h-[90vh] overflow-y-auto text-[#E0E2E6]">
            <div className="flex items-center justify-between pb-2 border-b border-[#1F242C]">
              <h3 className="text-base font-serif font-bold text-[#F0F6FC] flex items-center gap-2">
                <Boxes className="w-5 h-5 text-amber-500" />
                <span>{editingItem ? 'Edit Item Standar' : 'Tambah Item Katalog Standar'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#8B949E] hover:text-white text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">Kode Barang</label>
                  <input
                    type="text"
                    required
                    value={kodeBarang}
                    onChange={(e) => setKodeBarang(e.target.value)}
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">Kategori</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value as FisheriesCategory)}
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 focus:outline-none focus:border-amber-500"
                  >
                    <option value="penangkapan">Perikanan Tangkap</option>
                    <option value="budidaya">Perikanan Budidaya</option>
                    <option value="pengolahan_pemasaran">Pengolahan & Pemasaran</option>
                    <option value="pengawasan_sarpras">Pengawasan & Sarpras</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#C9D1D9] block mb-1">Nama Barang & Merek Acuan *</label>
                <input
                  type="text"
                  required
                  value={namaBarang}
                  onChange={(e) => setNamaBarang(e.target.value)}
                  placeholder="Contoh: Mesin Tempel 15 PK 2 Tak Yamaha"
                  className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-[#C9D1D9]">Spesifikasi Teknis Standar</label>
                  <button
                    type="button"
                    onClick={handleGenerateAiSpecs}
                    disabled={isAiGenerating}
                    className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30"
                  >
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>{isAiGenerating ? 'Membuat Spek...' : 'Auto-Generate AI Spek KKP'}</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  required
                  value={spesifikasiStandar}
                  onChange={(e) => setSpesifikasiStandar(e.target.value)}
                  placeholder="Deskripsikan material, dimensi, daya mesin, kapasitas silinder, standar uji SNI..."
                  className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs leading-relaxed focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">Satuan Standar</label>
                  <input
                    type="text"
                    required
                    value={satuanStandar}
                    onChange={(e) => setSatuanStandar(e.target.value)}
                    placeholder="Unit / Set / Rol / Kg"
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">Estimasi Harga Pasar (Rp)</label>
                  <input
                    type="number"
                    required
                    step="1000"
                    value={estimasiHargaPasar || ''}
                    onChange={(e) => setEstimasiHargaPasar(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs font-bold font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#C9D1D9] block mb-1">Referensi Sumber / Riwayat Survey</label>
                <input
                  type="text"
                  value={referensiSumber}
                  onChange={(e) => setReferensiSumber(e.target.value)}
                  placeholder="Contoh: Survey Toko Labuha & E-Katalog LKPP 2026"
                  className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-[#1F242C]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-500 text-[#05070A] font-bold cursor-pointer shadow transition"
                >
                  Simpan Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
