import React, { useState } from 'react';
import {
  FolderKanban,
  Building2,
  Calendar,
  MapPin,
  Users,
  Store,
  Check,
} from 'lucide-react';
import { SurveyProject, Vendor } from '../types';

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (projectData: Partial<SurveyProject>) => void;
  initialProject?: SurveyProject | null;
  allVendors: Vendor[];
}

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialProject,
  allVendors,
}) => {
  if (!isOpen) return null;

  const [namaPaket, setNamaPaket] = useState(
    initialProject?.namaPaket || ''
  );
  const [nomorBerkas, setNomorBerkas] = useState(
    initialProject?.nomorBerkas || `027/SHP/DKP-HS/TA-${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`
  );
  const [sumberDana, setSumberDana] = useState(
    initialProject?.sumberDana || 'DAK Fisik Kelautan & Perikanan'
  );
  const [tahunAnggaran, setTahunAnggaran] = useState<number>(
    initialProject?.tahunAnggaran || 2026
  );
  const [lokasiSurvey, setLokasiSurvey] = useState(
    initialProject?.lokasiSurvey || 'Labuha, Babang, & Ternate'
  );
  const [tanggalSurveyMulai, setTanggalSurveyMulai] = useState(
    initialProject?.tanggalSurveyMulai || new Date().toISOString().split('T')[0]
  );
  const [tanggalSurveySelesai, setTanggalSurveySelesai] = useState(
    initialProject?.tanggalSurveySelesai ||
      new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );
  const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>(
    initialProject?.selectedVendorIds || allVendors.slice(0, 3).map((v) => v.id)
  );

  // PPK details
  const [ppkNama, setPpkNama] = useState(
    initialProject?.ppk.nama || 'Muhammad Ridwan, S.St.Pi, M.Si'
  );
  const [ppkNip, setPpkNip] = useState(
    initialProject?.ppk.nip || '19840512 200801 1 007'
  );
  const [ppkJabatan, setPpkJabatan] = useState(
    initialProject?.ppk.jabatan || 'Pejabat Pembuat Komitmen (PPK) Bidang Perikanan Tangkap'
  );

  const toggleVendor = (vId: string) => {
    if (selectedVendorIds.includes(vId)) {
      if (selectedVendorIds.length <= 1) {
        alert('Minimal pilih 1 vendor.');
        return;
      }
      setSelectedVendorIds(selectedVendorIds.filter((id) => id !== vId));
    } else {
      setSelectedVendorIds([...selectedVendorIds, vId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPaket.trim()) {
      alert('Nama paket wajib diisi.');
      return;
    }

    onSave({
      namaPaket,
      nomorBerkas,
      sumberDana,
      tahunAnggaran,
      lokasiSurvey,
      tanggalSurveyMulai,
      tanggalSurveySelesai,
      selectedVendorIds,
      ppk: {
        nama: ppkNama,
        nip: ppkNip,
        jabatan: ppkJabatan,
        pangkatGol: 'Pembina (IV/a)',
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#0D1117] rounded-xl max-w-2xl w-full p-6 shadow-2xl border border-[#1F242C] space-y-4 max-h-[90vh] overflow-y-auto text-[#E0E2E6]">
        <div className="flex items-center justify-between pb-3 border-b border-[#1F242C]">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-[#161B22] border border-[#30363D] text-amber-400 flex items-center justify-center">
              <FolderKanban className="w-5 h-5" />
            </div>
            <h3 className="text-base font-serif font-bold text-[#F0F6FC]">
              {initialProject ? 'Edit Informasi Paket Survey' : 'Buat Paket Survey & HPS Baru'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-[#8B949E] hover:text-white text-lg font-bold p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-[#C9D1D9] block mb-1">
              Nama Paket Pengadaan Barang/Jasa *
            </label>
            <input
              type="text"
              required
              value={namaPaket}
              onChange={(e) => setNamaPaket(e.target.value)}
              placeholder="Contoh: Pengadaan Mesin Tempel 15 PK & Jaring Insang Nelayan Kepulauan Bacan"
              className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2.5 text-xs focus:outline-none focus:border-amber-500 font-semibold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-[#C9D1D9] block mb-1">Nomor Berkas / Register</label>
              <input
                type="text"
                required
                value={nomorBerkas}
                onChange={(e) => setNomorBerkas(e.target.value)}
                className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs font-mono focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="font-semibold text-[#C9D1D9] block mb-1">Sumber Dana</label>
              <select
                value={sumberDana}
                onChange={(e) => setSumberDana(e.target.value)}
                className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
              >
                <option value="DAK Fisik Kelautan & Perikanan">DAK Fisik Kelautan & Perikanan</option>
                <option value="DAU / APBD Kab. Halmahera Selatan">DAU / APBD Kab. Halmahera Selatan</option>
                <option value="DBH Perikanan">DBH Perikanan</option>
                <option value="Bantuan KKP Pusat">Bantuan KKP Pusat</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-[#C9D1D9] block mb-1">Tahun Anggaran</label>
              <input
                type="number"
                value={tahunAnggaran}
                onChange={(e) => setTahunAnggaran(parseInt(e.target.value) || 2026)}
                className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-[#C9D1D9] block mb-1">Lokasi Target Survey</label>
              <input
                type="text"
                value={lokasiSurvey}
                onChange={(e) => setLokasiSurvey(e.target.value)}
                placeholder="Labuha, Babang, Ternate"
                className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="font-semibold text-[#C9D1D9] block mb-1">Tanggal Mulai Survey</label>
              <input
                type="date"
                value={tanggalSurveyMulai}
                onChange={(e) => setTanggalSurveyMulai(e.target.value)}
                className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="font-semibold text-[#C9D1D9] block mb-1">Tanggal Selesai Survey</label>
              <input
                type="date"
                value={tanggalSurveySelesai}
                onChange={(e) => setTanggalSurveySelesai(e.target.value)}
                className="w-full rounded-lg bg-[#161B22] border border-[#30363D] text-[#F0F6FC] p-2 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Toko / Vendor Selection */}
          <div className="p-3 bg-[#080B10] rounded-xl border border-[#1F242C] space-y-2">
            <label className="font-bold text-[#F0F6FC] flex items-center justify-between">
              <span>Pilih Minimal 3 Toko / Penyedia Survey:</span>
              <span className="text-[11px] text-amber-400 font-normal">
                {selectedVendorIds.length} toko dipilih
              </span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {allVendors.map((v) => {
                const isChecked = selectedVendorIds.includes(v.id);
                return (
                  <div
                    key={v.id}
                    onClick={() => toggleVendor(v.id)}
                    className={`p-2 rounded-lg border cursor-pointer flex items-center justify-between transition ${
                      isChecked
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-semibold'
                        : 'bg-[#161B22] border-[#30363D] text-[#C9D1D9] hover:bg-[#21262D]'
                    }`}
                  >
                    <div className="truncate pr-2">
                      <p className="text-xs">{v.namaToko}</p>
                      <p className="text-[10px] text-[#8B949E]">{v.kotaKab}</p>
                    </div>
                    {isChecked && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pejabat Pembuat Komitmen */}
          <div className="p-3 bg-[#080B10] rounded-xl border border-[#1F242C] space-y-2">
            <span className="font-bold text-[#F0F6FC] block">Pejabat Pembuat Komitmen (PPK):</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-[#8B949E] block mb-0.5">Nama & Gelar PPK</label>
                <input
                  type="text"
                  value={ppkNama}
                  onChange={(e) => setPpkNama(e.target.value)}
                  className="w-full rounded border border-[#30363D] p-1.5 text-xs bg-[#161B22] text-[#F0F6FC] focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#8B949E] block mb-0.5">NIP PPK</label>
                <input
                  type="text"
                  value={ppkNip}
                  onChange={(e) => setPpkNip(e.target.value)}
                  className="w-full rounded border border-[#30363D] p-1.5 text-xs bg-[#161B22] text-[#F0F6FC] font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-[#1F242C]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] font-medium cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-500 text-[#05070A] font-bold cursor-pointer shadow transition"
            >
              {initialProject ? 'Simpan Perubahan' : 'Buat Paket Sekarang'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
