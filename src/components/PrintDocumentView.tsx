import React, { useState } from 'react';
import {
  Printer,
  FileSpreadsheet,
  ArrowLeft,
  FileText,
  CheckCircle,
  Building2,
  Calendar,
  Layers,
} from 'lucide-react';
import { SurveyProject, Vendor } from '../types';
import {
  formatRupiah,
  formatDateIndo,
  formatDayDateIndo,
  calculateNormalizedPrice,
  calculateItemPriceStats,
  terbilangRupiah,
} from '../utils/formatters';
import { exportSurveyToExcel } from '../utils/exportExcel';

interface PrintDocumentViewProps {
  project: SurveyProject;
  allVendors: Vendor[];
  initialDocType?: string;
  onBack: () => void;
}

export const PrintDocumentView: React.FC<PrintDocumentViewProps> = ({
  project,
  allVendors,
  initialDocType = 'berita_acara',
  onBack,
}) => {
  const [docType, setDocType] = useState<string>(initialDocType);

  const selectedVendors = project.selectedVendorIds
    .map((vid) => allVendors.find((v) => v.id === vid))
    .filter(Boolean) as Vendor[];

  const grandTotalHPS = project.items.reduce(
    (sum, it) => sum + (it.totalHpsFinal || 0),
    0
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-16 text-[#E0E2E6]">
      {/* Control Bar (Hidden on Print) */}
      <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 rounded-lg bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] transition cursor-pointer"
            title="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base font-serif font-bold text-[#F0F6FC]">
              Studio Cetak Dokumen Resmi Pengadaan Barang & Jasa (PBJ)
            </h2>
            <p className="text-xs text-[#8B949E]">
              Format Tata Naskah Dinas Kelautan dan Perikanan Kabupaten Halmahera Selatan
            </p>
          </div>
        </div>

        {/* Document Selector & Print Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            id="select-doc-type"
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="text-xs font-semibold bg-[#161B22] border border-[#30363D] rounded-lg px-3 py-2 text-[#F0F6FC] focus:outline-none focus:border-amber-500"
          >
            <option value="berita_acara">1. Berita Acara Hasil Survey Harga (BASH)</option>
            <option value="rekap_komparasi">2. Tabel Komparasi Harga 3 Toko</option>
            <option value="penetapan_hps">3. Lembar Penetapan HPS (PPK)</option>
            <option value="form_lapangan">4. Formulir Survey Lapangan (Blanko)</option>
            <option value="surat_penawaran">5. Surat Permintaan Penawaran (SPPH)</option>
          </select>

          <button
            id="btn-export-excel-print"
            onClick={() => exportSurveyToExcel(project, allVendors)}
            className="flex items-center space-x-1 px-3 py-2 rounded-lg bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] border border-[#30363D] text-xs font-medium transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>

          <button
            id="btn-trigger-print"
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-[#05070A] text-xs font-bold shadow transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Dokumen (A4)</span>
          </button>
        </div>
      </div>

      {/* PAPER CANVAS (A4 Format) */}
      <div className="bg-white border border-[#30363D] rounded-xl shadow-2xl p-8 sm:p-12 max-w-4xl mx-auto text-slate-900 font-serif print:border-none print:shadow-none print:p-0 print:m-0 print:max-w-none">
        {/* OFFICIAL KOP SURAT PEMKAB HALMAHERA SELATAN */}
        <div className="text-center border-b-4 border-double border-black pb-3 mb-6 relative">
          <div className="flex items-center justify-center gap-4">
            {/* Logo Placeholder / Emblem */}
            <div className="w-16 h-16 rounded-full border-2 border-black flex items-center justify-center p-1 font-sans text-[10px] font-bold text-center leading-tight">
              PEMKAB
              <br />
              HALSEL
            </div>

            <div className="flex-1 text-center">
              <h3 className="text-sm font-bold uppercase tracking-wider font-sans">
                PEMERINTAH KABUPATEN HALMAHERA SELATAN
              </h3>
              <h2 className="text-lg font-black uppercase tracking-wide font-sans text-black">
                DINAS KELAUTAN DAN PERIKANAN
              </h2>
              <p className="text-[11px] font-sans text-slate-700 leading-tight">
                Kompleks Kantor Bupati Halmahera Selatan, Jl. Karet Putih No. 01, Labuha 97791 - Maluku Utara
              </p>
              <p className="text-[10px] font-sans text-slate-600 italic">
                Website: dkp.halmaheraselatankab.go.id • Pos-el: dkp.halsel@gmail.com
              </p>
            </div>

            <div className="w-16 h-16 rounded-full border-2 border-black flex items-center justify-center p-1 font-sans text-[10px] font-bold text-center leading-tight">
              KKP
              <br />
              RI
            </div>
          </div>
        </div>

        {/* 1. BERITA ACARA HASIL SURVEY HARGA PASAR */}
        {docType === 'berita_acara' && (
          <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-justify">
            <div className="text-center space-y-1 mb-6">
              <h3 className="text-base font-bold uppercase underline tracking-wider font-sans">
                BERITA ACARA HASIL SURVEY HARGA PASAR
              </h3>
              <p className="text-xs font-mono font-bold font-sans">
                Nomor: {project.nomorSuratBA || '027/BA-SHP/DKP-HS/VIII/2026'}
              </p>
            </div>

            <p>
              Pada hari ini, <strong>{formatDayDateIndo(project.tanggalBA || project.tanggalSurveySelesai)}</strong>, bertempat di Kantor Dinas Kelautan dan Perikanan Kabupaten Halmahera Selatan di Labuha, kami yang bertanda tangan di bawah ini selaku <strong>Tim Survey Harga Pasar</strong> yang ditugaskan berdasarkan Surat Tugas Pengadaan Barang/Jasa:
            </p>

            <div className="pl-4 space-y-1 text-xs">
              {project.timSurvey.map((tim, i) => (
                <div key={i} className="grid grid-cols-12">
                  <span className="col-span-1">{i + 1}.</span>
                  <span className="col-span-4 font-bold">{tim.nama}</span>
                  <span className="col-span-4">NIP. {tim.nip}</span>
                  <span className="col-span-3 italic">({tim.peran})</span>
                </div>
              ))}
            </div>

            <p>
              Telah melaksanakan survey harga pasar secara langsung maupun melalui dokumen penawaran resmi untuk paket pekerjaan:
            </p>

            <div className="bg-slate-50 p-3 rounded border border-slate-300 font-sans text-xs space-y-1">
              <div className="grid grid-cols-4">
                <span className="text-slate-600">Nama Paket:</span>
                <span className="col-span-3 font-bold">{project.namaPaket}</span>
              </div>
              <div className="grid grid-cols-4">
                <span className="text-slate-600">Nomor Berkas:</span>
                <span className="col-span-3 font-mono font-bold">{project.nomorBerkas}</span>
              </div>
              <div className="grid grid-cols-4">
                <span className="text-slate-600">Sumber Dana:</span>
                <span className="col-span-3">{project.sumberDana} (T.A {project.tahunAnggaran})</span>
              </div>
              <div className="grid grid-cols-4">
                <span className="text-slate-600">Lokasi Survey:</span>
                <span className="col-span-3">{project.lokasiSurvey}</span>
              </div>
            </div>

            <p>
              Survey harga pasar dilaksanakan terhadap <strong>{selectedVendors.length} (tiga) penyedia/toko</strong> yang memiliki legalitas dan kualifikasi di bidang penyediaan sarana perikanan:
            </p>

            <div className="pl-4 space-y-1 text-xs">
              {selectedVendors.map((v, i) => (
                <div key={v.id}>
                  <strong>{i + 1}. {v.namaToko}</strong> — {v.alamat} ({v.kotaKab}) • Penanggung Jawab: {v.penanggungJawab}
                </div>
              ))}
            </div>

            <p className="font-bold font-sans text-xs uppercase pt-2">
              A. Kesimpulan & Rekomendasi Hasil Survey:
            </p>
            <p className="italic">
              "{project.catatanKesimpulanBA || 'Berdasarkan hasil survey harga pasar langsung terhadap toko-toko penyedia di Labuha, Babang, dan Ternate, harga penawaran yang diperoleh dinilai wajar dan kompetitif setelah memperhitungkan faktor biaya pengiriman ke kepulauan Halmahera Selatan serta kewajiban perpajakan PPN 11%.'}"
            </p>

            <p>
              Demikian Berita Acara Hasil Survey Harga Pasar ini dibuat dengan sebenarnya dalam rangkap secukupnya untuk dipergunakan sebagai dasar penyusunan dan penetapan Harga Perkiraan Sendiri (HPS) oleh Pejabat Pembuat Komitmen (PPK).
            </p>

            {/* Tanda Tangan */}
            <div className="pt-6 grid grid-cols-2 gap-8 text-xs font-sans">
              <div className="text-center">
                <p className="text-slate-600">Mengetahui / Menyetujui,</p>
                <p className="font-bold">Pejabat Pembuat Komitmen (PPK)</p>
                <div className="h-16"></div>
                <p className="font-bold underline">{project.ppk.nama}</p>
                <p>NIP. {project.ppk.nip}</p>
                <p className="text-[10px] text-slate-500">{project.ppk.pangkatGol}</p>
              </div>

              <div className="text-center">
                <p className="text-slate-600">{project.tempatPenetapan || 'Labuha'}, {formatDateIndo(project.tanggalBA || project.tanggalSurveySelesai)}</p>
                <p className="font-bold">Ketua Tim Survey Harga Pasar</p>
                <div className="h-16"></div>
                <p className="font-bold underline">{project.timSurvey[0]?.nama || 'Ahmad Syafiq, S.Pi'}</p>
                <p>NIP. {project.timSurvey[0]?.nip || '19890614 201403 1 002'}</p>
              </div>
            </div>
          </div>
        )}

        {/* 2. TABEL REKAPITULASI KOMPARASI HARGA 3 TOKO */}
        {docType === 'rekap_komparasi' && (
          <div className="space-y-4 text-xs">
            <div className="text-center space-y-1 mb-4">
              <h3 className="text-base font-bold uppercase underline tracking-wider font-sans">
                TABEL REKAPITULASI KOMPARASI HASIL SURVEY HARGA
              </h3>
              <p className="text-xs font-sans text-slate-700">
                Paket: <strong>{project.namaPaket}</strong>
              </p>
              <p className="text-[11px] font-mono text-slate-500">
                No: {project.nomorBerkas} • T.A {project.tahunAnggaran}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] border-collapse border border-black font-sans">
                <thead>
                  <tr className="bg-slate-200 text-black font-bold text-center">
                    <th className="p-1.5 border border-black w-8">No</th>
                    <th className="p-1.5 border border-black">Nama Barang & Spesifikasi</th>
                    <th className="p-1.5 border border-black w-10">Vol</th>
                    <th className="p-1.5 border border-black w-12">Sat</th>
                    {selectedVendors.map((v, i) => (
                      <th key={v.id} className="p-1.5 border border-black text-right">
                        Toko {i + 1}:<br />{v.namaToko.split(' ')[0]}
                      </th>
                    ))}
                    <th className="p-1.5 border border-black text-right">Harga Terendah</th>
                    <th className="p-1.5 border border-black text-right">Harga HPS</th>
                    <th className="p-1.5 border border-black text-right">Total (Rp)</th>
                  </tr>
                </thead>
                <tbody>
                  {project.items.map((item, idx) => {
                    const stats = calculateItemPriceStats(item.vendorQuotes, project.selectedVendorIds);

                    return (
                      <tr key={item.id}>
                        <td className="p-1.5 border border-black text-center">{idx + 1}</td>
                        <td className="p-1.5 border border-black">
                          <strong>{item.namaBarang}</strong>
                          <p className="text-[10px] text-slate-600">{item.spesifikasiTeknis}</p>
                        </td>
                        <td className="p-1.5 border border-black text-center font-bold">{item.volume}</td>
                        <td className="p-1.5 border border-black text-center">{item.satuan}</td>
                        {selectedVendors.map((v) => {
                          const q = item.vendorQuotes[v.id];
                          const norm = calculateNormalizedPrice(q);
                          return (
                            <td key={v.id} className="p-1.5 border border-black text-right font-mono">
                              {norm > 0 ? formatRupiah(norm) : '-'}
                            </td>
                          );
                        })}
                        <td className="p-1.5 border border-black text-right font-mono font-bold text-emerald-900">
                          {formatRupiah(stats.min)}
                        </td>
                        <td className="p-1.5 border border-black text-right font-mono font-bold">
                          {formatRupiah(item.hargaSatuanHpsFinal)}
                        </td>
                        <td className="p-1.5 border border-black text-right font-mono font-bold">
                          {formatRupiah(item.totalHpsFinal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 font-bold">
                    <td colSpan={4 + selectedVendors.length + 2} className="p-2 border border-black text-right uppercase">
                      TOTAL NILAI HPS + PPN 11%:
                    </td>
                    <td className="p-2 border border-black text-right font-mono text-xs">
                      {formatRupiah(grandTotalHPS)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Terbilang */}
            <p className="text-xs italic font-sans pt-1">
              Terbilang: <strong>{terbilangRupiah(grandTotalHPS)}</strong>
            </p>

            {/* Signatures */}
            <div className="pt-6 grid grid-cols-2 gap-8 text-xs font-sans">
              <div className="text-center">
                <p>Disahkan Oleh:</p>
                <p className="font-bold">Pejabat Pembuat Komitmen (PPK)</p>
                <div className="h-16"></div>
                <p className="font-bold underline">{project.ppk.nama}</p>
                <p>NIP. {project.ppk.nip}</p>
              </div>
              <div className="text-center">
                <p>{project.tempatPenetapan || 'Labuha'}, {formatDateIndo(project.tanggalBA || project.tanggalSurveySelesai)}</p>
                <p className="font-bold">Ketua Tim Survey Harga</p>
                <div className="h-16"></div>
                <p className="font-bold underline">{project.timSurvey[0]?.nama}</p>
                <p>NIP. {project.timSurvey[0]?.nip}</p>
              </div>
            </div>
          </div>
        )}

        {/* 3. LEMBAR PENETAPAN HPS (PPK) */}
        {docType === 'penetapan_hps' && (
          <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-justify">
            <div className="text-center space-y-1 mb-6">
              <h3 className="text-base font-bold uppercase underline tracking-wider font-sans">
                PENETAPAN HARGA PERKIRAAN SENDIRI (HPS)
              </h3>
              <p className="text-xs font-mono font-bold font-sans">
                Nomor: 027/HPS/DKP-HS/VIII/2026
              </p>
            </div>

            <p>
              Pada hari ini, <strong>{formatDayDateIndo(project.tanggalBA || project.tanggalSurveySelesai)}</strong>, saya yang bertanda tangan di bawah ini selaku Pejabat Pembuat Komitmen (PPK) Dinas Kelautan dan Perikanan Kabupaten Halmahera Selatan:
            </p>

            <div className="pl-6 space-y-1 font-sans text-xs">
              <div className="grid grid-cols-12">
                <span className="col-span-3 font-semibold">Nama</span>
                <span className="col-span-9 font-bold">: {project.ppk.nama}</span>
              </div>
              <div className="grid grid-cols-12">
                <span className="col-span-3 font-semibold">NIP</span>
                <span className="col-span-9 font-mono">: {project.ppk.nip}</span>
              </div>
              <div className="grid grid-cols-12">
                <span className="col-span-3 font-semibold">Jabatan</span>
                <span className="col-span-9">: {project.ppk.jabatan}</span>
              </div>
            </div>

            <p>
              Menyatakan dengan sesungguhnya telah menyusun dan menetapkan <strong>Harga Perkiraan Sendiri (HPS)</strong> untuk pelaksanaan paket pengadaan sebagai berikut:
            </p>

            <div className="bg-slate-50 p-4 rounded border border-slate-300 font-sans text-xs space-y-2">
              <div className="grid grid-cols-4">
                <span className="text-slate-600">Nama Paket:</span>
                <span className="col-span-3 font-bold text-slate-900">{project.namaPaket}</span>
              </div>
              <div className="grid grid-cols-4">
                <span className="text-slate-600">Total HPS:</span>
                <span className="col-span-3 font-bold text-emerald-800 text-sm font-mono">{formatRupiah(grandTotalHPS)}</span>
              </div>
              <div className="grid grid-cols-4">
                <span className="text-slate-600">Terbilang:</span>
                <span className="col-span-3 italic font-semibold text-slate-800">"{terbilangRupiah(grandTotalHPS)}"</span>
              </div>
              <div className="grid grid-cols-4">
                <span className="text-slate-600">Dasar Perhitungan:</span>
                <span className="col-span-3 text-slate-700">Hasil Survey Harga Pasar pada {selectedVendors.length} Toko Penyedia, sudah memperhitungkan Pajak Pertambahan Nilai (PPN 11%) dan biaya pengiriman ke wilayah Kabupaten Halmahera Selatan.</span>
              </div>
            </div>

            <p>
              Demikian Penetapan Harga Perkiraan Sendiri (HPS) ini dibuat untuk dipergunakan sebagai dasar pelaksanaan proses Pengadaan Barang/Jasa oleh Pejabat Pengadaan / Pokja Pemilihan sesuai ketentuan peraturan perundang-undangan.
            </p>

            {/* Signature PPK & Mengetahui Kepala Dinas */}
            <div className="pt-8 grid grid-cols-2 gap-8 text-xs font-sans">
              <div className="text-center">
                <p>Mengetahui,</p>
                <p className="font-bold">Kepala Dinas Kelautan dan Perikanan</p>
                <p className="text-[10px]">Kabupaten Halmahera Selatan</p>
                <div className="h-16"></div>
                <p className="font-bold underline">{project.kepalaDinas.nama}</p>
                <p>NIP. {project.kepalaDinas.nip}</p>
                <p className="text-[10px] text-slate-500">{project.kepalaDinas.pangkatGol}</p>
              </div>

              <div className="text-center">
                <p>{project.tempatPenetapan || 'Labuha'}, {formatDateIndo(project.tanggalBA || project.tanggalSurveySelesai)}</p>
                <p className="font-bold">Pejabat Pembuat Komitmen (PPK)</p>
                <p className="text-[10px] text-slate-400">Bidang Terkait DKP Halsel</p>
                <div className="h-16"></div>
                <p className="font-bold underline">{project.ppk.nama}</p>
                <p>NIP. {project.ppk.nip}</p>
                <p className="text-[10px] text-slate-500">{project.ppk.pangkatGol}</p>
              </div>
            </div>
          </div>
        )}

        {/* 4. FORMULIR SURVEY LAPANGAN (BLANKO) */}
        {docType === 'form_lapangan' && (
          <div className="space-y-4 text-xs">
            <div className="text-center space-y-1 mb-4">
              <h3 className="text-base font-bold uppercase underline tracking-wider font-sans">
                LEMBAR KERJA SURVEY HARGA LAPANGAN
              </h3>
              <p className="text-xs font-sans text-slate-700">
                Paket: <strong>{project.namaPaket}</strong>
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded border border-slate-300 font-sans grid grid-cols-2 gap-2 text-xs">
              <div>Nama Toko/Penyedia: ....................................................</div>
              <div>Tanggal Survey: ....................................................</div>
              <div>Alamat / Lokasi Toko: ....................................................</div>
              <div>Nama Pemilik / Kasir: ....................................................</div>
              <div>No. Telepon / HP: ....................................................</div>
              <div>Cap Toko / TTD: ....................................................</div>
            </div>

            <table className="w-full text-left text-[11px] border-collapse border border-black font-sans mt-3">
              <thead>
                <tr className="bg-slate-200 text-black font-bold text-center">
                  <th className="p-2 border border-black w-8">No</th>
                  <th className="p-2 border border-black">Nama Barang & Spesifikasi yang Diminta</th>
                  <th className="p-2 border border-black w-14">Vol</th>
                  <th className="p-2 border border-black w-14">Satuan</th>
                  <th className="p-2 border border-black w-36">Harga Satuan Toko (Rp)</th>
                  <th className="p-2 border border-black w-24">Termasuk PPN? (Y/T)</th>
                  <th className="p-2 border border-black">Ketersediaan Stok / Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {project.items.map((item, idx) => (
                  <tr key={item.id} className="h-12">
                    <td className="p-2 border border-black text-center">{idx + 1}</td>
                    <td className="p-2 border border-black">
                      <strong>{item.namaBarang}</strong>
                      <p className="text-[10px] text-slate-600">{item.spesifikasiTeknis}</p>
                    </td>
                    <td className="p-2 border border-black text-center font-bold">{item.volume}</td>
                    <td className="p-2 border border-black text-center">{item.satuan}</td>
                    <td className="p-2 border border-black text-right"></td>
                    <td className="p-2 border border-black text-center"></td>
                    <td className="p-2 border border-black"></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pt-6 grid grid-cols-2 gap-8 text-xs font-sans">
              <div className="text-center">
                <p>Petugas Tim Survey:</p>
                <div className="h-16"></div>
                <p>( ............................................................ )</p>
                <p>NIP. .....................................................</p>
              </div>
              <div className="text-center">
                <p>Pemilik Toko / Penyedia:</p>
                <div className="h-16"></div>
                <p>( ............................................................ )</p>
                <p>Cap & Tanda Tangan Toko</p>
              </div>
            </div>
          </div>
        )}

        {/* 5. SURAT PERMINTAAN PENAWARAN HARGA (SPPH) */}
        {docType === 'surat_penawaran' && (
          <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-justify">
            <div className="flex justify-between font-sans text-xs mb-4">
              <div>
                <p>Nomor: 027/SPPH/DKP-HS/VIII/2026</p>
                <p>Lampiran: 1 (satu) Berkas Rincian</p>
                <p>Perihal: <strong>Permintaan Penawaran Harga Barang</strong></p>
              </div>
              <div className="text-right">
                <p>{project.tempatPenetapan || 'Labuha'}, {formatDateIndo(project.tanggalSurveyMulai)}</p>
                <p className="mt-2 text-left">
                  Kepada Yth.<br />
                  <strong>Pimpinan / Direktur</strong><br />
                  Toko / Penyedia Rekanan Perikanan<br />
                  di - Tempat
                </p>
              </div>
            </div>

            <p>Dengan hormat,</p>
            <p>
              Sehubungan dengan rencana pelaksanaan Pengadaan Barang dan Jasa pada Dinas Kelautan dan Perikanan Kabupaten Halmahera Selatan Tahun Anggaran {project.tahunAnggaran} untuk paket pekerjaan:
            </p>

            <div className="bg-slate-50 p-3 rounded border border-slate-300 font-sans text-xs space-y-1">
              <p><strong>Nama Paket:</strong> {project.namaPaket}</p>
              <p><strong>Sumber Dana:</strong> {project.sumberDana}</p>
            </div>

            <p>
              Dengan ini kami meminta Saudara untuk dapat menyampaikan Surat Penawaran Harga beserta spesifikasi teknis dan ketersediaan stok untuk daftar barang terlampir.
            </p>
            <p>
              Surat penawaran harga mohon disampaikan paling lambat tanggal <strong>{formatDateIndo(project.tanggalSurveySelesai)}</strong> kepada Pejabat Pengadaan Dinas Kelautan dan Perikanan Kabupaten Halmahera Selatan.
            </p>
            <p>
              Demikian surat permintaan penawaran harga ini kami sampaikan. Atas perhatian dan kerja samanya, diucapkan terima kasih.
            </p>

            <div className="pt-6 grid grid-cols-2 gap-8 text-xs font-sans">
              <div></div>
              <div className="text-center">
                <p className="font-bold">Pejabat Pengadaan Barang/Jasa</p>
                <p className="text-[10px]">Dinas Kelautan dan Perikanan Kab. Halmahera Selatan</p>
                <div className="h-16"></div>
                <p className="font-bold underline">{project.pejabatPengadaan.nama}</p>
                <p>NIP. {project.pejabatPengadaan.nip}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
