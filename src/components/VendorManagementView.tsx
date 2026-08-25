import React, { useState } from 'react';
import {
  Store,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  FileCheck,
  Edit,
  Trash2,
  Building,
  CheckCircle,
  ExternalLink,
} from 'lucide-react';
import { Vendor } from '../types';

interface VendorManagementViewProps {
  vendors: Vendor[];
  onAddVendor: (vendor: Vendor) => void;
  onUpdateVendor: (vendor: Vendor) => void;
  onDeleteVendor: (vendorId: string) => void;
}

export const VendorManagementView: React.FC<VendorManagementViewProps> = ({
  vendors,
  onAddVendor,
  onUpdateVendor,
  onDeleteVendor,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);

  // Form State
  const [namaToko, setNamaToko] = useState('');
  const [penanggungJawab, setPenanggungJawab] = useState('');
  const [alamat, setAlamat] = useState('');
  const [kotaKab, setKotaKab] = useState('Labuha, Halmahera Selatan');
  const [telepon, setTelepon] = useState('');
  const [email, setEmail] = useState('');
  const [npwp, setNpwp] = useState('');
  const [nib, setNib] = useState('');
  const [spesialisasiInput, setSpesialisasiInput] = useState('');
  const [catatan, setCatatan] = useState('');

  const openCreateModal = () => {
    setEditingVendor(null);
    setNamaToko('');
    setPenanggungJawab('');
    setAlamat('');
    setKotaKab('Labuha, Halmahera Selatan');
    setTelepon('');
    setEmail('');
    setNpwp('');
    setNib('');
    setSpesialisasiInput('Mesin Tempel, Alat Tangkap Jaring');
    setCatatan('');
    setIsModalOpen(true);
  };

  const openEditModal = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setNamaToko(vendor.namaToko);
    setPenanggungJawab(vendor.penanggungJawab);
    setAlamat(vendor.alamat);
    setKotaKab(vendor.kotaKab);
    setTelepon(vendor.telepon);
    setEmail(vendor.email || '');
    setNpwp(vendor.npwp || '');
    setNib(vendor.nib || '');
    setSpesialisasiInput(vendor.kategoriSpesialisasi.join(', '));
    setCatatan(vendor.catatan || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaToko.trim()) return;

    const spesialisasiList = spesialisasiInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingVendor) {
      onUpdateVendor({
        ...editingVendor,
        namaToko,
        penanggungJawab,
        alamat,
        kotaKab,
        telepon,
        email,
        npwp,
        nib,
        kategoriSpesialisasi: spesialisasiList,
        catatan,
      });
    } else {
      const newVendor: Vendor = {
        id: `v-${Date.now()}`,
        namaToko,
        penanggungJawab,
        alamat,
        kotaKab,
        telepon,
        email,
        npwp,
        nib,
        kategoriSpesialisasi: spesialisasiList,
        catatan,
      };
      onAddVendor(newVendor);
    }
    setIsModalOpen(false);
  };

  const filteredVendors = vendors.filter((v) => {
    const term = searchTerm.toLowerCase();
    return (
      v.namaToko.toLowerCase().includes(term) ||
      v.kotaKab.toLowerCase().includes(term) ||
      v.penanggungJawab.toLowerCase().includes(term) ||
      v.kategoriSpesialisasi.some((k) => k.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6 pb-16 text-[#E0E2E6]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#F0F6FC] flex items-center gap-2">
            <Store className="w-6 h-6 text-amber-500" />
            <span>Database Toko & Penyedia Sarana Perikanan</span>
          </h2>
          <p className="text-xs text-[#8B949E] mt-0.5">
            Daftar toko alat tangkap, distributor mesin kapal, bibit & pakan di Halmahera Selatan & Maluku Utara
          </p>
        </div>
        <button
          id="btn-add-vendor-top"
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs sm:text-sm font-bold px-4 py-2.5 rounded shadow transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Toko / Vendor</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-4 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8B949E] absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari nama toko, lokasi (Labuha, Babang, Ternate), penanggung jawab, atau produk..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] placeholder-[#8B949E] focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Vendors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVendors.map((vendor) => (
          <div
            key={vendor.id}
            id={`vendor-card-${vendor.id}`}
            className="bg-[#0D1117] border border-[#1F242C] hover:border-amber-500/50 rounded-xl p-5 shadow-sm transition flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#F0F6FC] leading-snug">
                    {vendor.namaToko}
                  </h3>
                  <p className="text-xs text-amber-400 font-semibold flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{vendor.kotaKab}</span>
                  </p>
                </div>
                <div className="w-8 h-8 rounded bg-[#161B22] border border-[#30363D] flex items-center justify-center text-amber-400 shrink-0">
                  <Store className="w-4 h-4" />
                </div>
              </div>

              <div className="text-xs space-y-1 text-[#C9D1D9] border-t border-[#1F242C] pt-2">
                <p>
                  <span className="text-[#8B949E]">Pimpinan/Kontak:</span>{' '}
                  <strong className="text-[#F0F6FC]">{vendor.penanggungJawab}</strong>
                </p>
                <p className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#8B949E]" />
                  <a href={`tel:${vendor.telepon}`} className="text-amber-400 hover:underline">
                    {vendor.telepon}
                  </a>
                </p>
                {vendor.alamat && (
                  <p className="text-[11px] text-[#8B949E] line-clamp-2">
                    {vendor.alamat}
                  </p>
                )}
                {vendor.npwp && (
                  <p className="text-[10px] font-mono text-[#8B949E]">
                    NPWP: {vendor.npwp}
                  </p>
                )}
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-1 pt-1">
                {vendor.kategoriSpesialisasi.map((tag, i) => (
                  <span
                    key={i}
                    className="text-[10px] px-2 py-0.5 rounded bg-[#161B22] text-[#C9D1D9] border border-[#30363D]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer actions */}
            <div className="mt-4 pt-3 border-t border-[#1F242C] flex items-center justify-between">
              <span className="text-[10px] text-[#8B949E]">
                {vendor.catatan ? 'Rekanan Terverifikasi' : 'Penyedia'}
              </span>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => openEditModal(vendor)}
                  className="p-1.5 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] transition cursor-pointer"
                  title="Edit Vendor"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Yakin ingin menghapus vendor ${vendor.namaToko}?`)) {
                      onDeleteVendor(vendor.id);
                    }
                  }}
                  className="p-1.5 rounded bg-[#161B22] hover:bg-red-950/50 text-[#8B949E] hover:text-red-400 border border-[#30363D] transition cursor-pointer"
                  title="Hapus Vendor"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Add / Edit Vendor */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0D1117] rounded-xl max-w-lg w-full p-6 shadow-2xl border border-[#1F242C] space-y-4 text-[#E0E2E6]">
            <div className="flex items-center justify-between pb-2 border-b border-[#1F242C]">
              <h3 className="text-base font-serif font-bold text-[#F0F6FC] flex items-center gap-2">
                <Store className="w-5 h-5 text-amber-500" />
                <span>{editingVendor ? 'Edit Toko / Vendor' : 'Tambah Toko / Vendor Baru'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#8B949E] hover:text-white text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#C9D1D9] block mb-1">Nama Toko / Perusahaan *</label>
                <input
                  type="text"
                  required
                  value={namaToko}
                  onChange={(e) => setNamaToko(e.target.value)}
                  placeholder="Contoh: TB. Bahari Jaya Labuha"
                  className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">Pimpinan / Penanggung Jawab</label>
                  <input
                    type="text"
                    value={penanggungJawab}
                    onChange={(e) => setPenanggungJawab(e.target.value)}
                    placeholder="Nama pemilik / kasir"
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">Kota / Wilayah Toko</label>
                  <input
                    type="text"
                    value={kotaKab}
                    onChange={(e) => setKotaKab(e.target.value)}
                    placeholder="Labuha / Babang / Ternate"
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#C9D1D9] block mb-1">Alamat Lengkap Toko</label>
                <input
                  type="text"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Jl. Pelabuhan Babang No. 12, Bacan Timur"
                  className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">No. Telepon / WhatsApp</label>
                  <input
                    type="text"
                    value={telepon}
                    onChange={(e) => setTelepon(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">Email (Opsional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="toko@gmail.com"
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">NPWP Toko</label>
                  <input
                    type="text"
                    value={npwp}
                    onChange={(e) => setNpwp(e.target.value)}
                    placeholder="xx.xxx.xxx.x-xxx.xxx"
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#C9D1D9] block mb-1">NIB</label>
                  <input
                    type="text"
                    value={nib}
                    onChange={(e) => setNib(e.target.value)}
                    placeholder="Nomor Induk Berusaha"
                    className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#C9D1D9] block mb-1">Spesialisasi Produk (Pisahkan koma)</label>
                <input
                  type="text"
                  value={spesialisasiInput}
                  onChange={(e) => setSpesialisasiInput(e.target.value)}
                  placeholder="Mesin Tempel, Alat Tangkap Jaring, Coolbox"
                  className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-semibold text-[#C9D1D9] block mb-1">Catatan Kualifikasi / Legalitas</label>
                <textarea
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Keterangan kelengkapan izin usaha, ketersediaan gudang..."
                  className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[#1F242C]">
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
                  Simpan Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
