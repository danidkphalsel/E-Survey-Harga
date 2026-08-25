import * as XLSX from 'xlsx';
import { SurveyProject, Vendor } from '../types';
import { formatRupiah, calculateNormalizedPrice } from './formatters';

export function exportSurveyToExcel(project: SurveyProject, allVendors: Vendor[]) {
  const wb = XLSX.utils.book_new();

  const selectedVendors = project.selectedVendorIds
    .map((vid) => allVendors.find((v) => v.id === vid))
    .filter(Boolean) as Vendor[];

  // SHEET 1: REKAPITULASI KOMPARASI HARGA
  const comparisonData: any[] = [];

  // Header Info
  comparisonData.push(['DINAS KELAUTAN DAN PERIKANAN KABUPATEN HALMAHERA SELATAN']);
  comparisonData.push(['TABEL REKAPITULASI HASIL SURVEY HARGA PASAR']);
  comparisonData.push(['Nama Paket', project.namaPaket]);
  comparisonData.push(['Nomor Berkas', project.nomorBerkas]);
  comparisonData.push(['Tahun Anggaran', project.tahunAnggaran]);
  comparisonData.push(['Sumber Dana', project.sumberDana]);
  comparisonData.push(['Lokasi Survey', project.lokasiSurvey]);
  comparisonData.push([]); // blank line

  // Dynamic Column Headers
  const tableHeader = [
    'No',
    'Kode Barang',
    'Nama Barang & Spesifikasi Teknis',
    'Satuan',
    'Volume',
  ];

  selectedVendors.forEach((v, idx) => {
    tableHeader.push(`Harga Vendor ${idx + 1}: ${v.namaToko} (${v.kotaKab})`);
  });

  tableHeader.push('Harga Terendah (Inc. PPN)', 'Harga Rata-Rata', 'Harga HPS Satuan Terpilih', 'Total HPS (Rp)');

  comparisonData.push(tableHeader);

  // Rows
  let grandTotalHPS = 0;
  project.items.forEach((item, index) => {
    const row: any[] = [
      index + 1,
      item.kodeBarang,
      `${item.namaBarang} - [Spek: ${item.spesifikasiTeknis}]`,
      item.satuan,
      item.volume,
    ];

    const prices: number[] = [];
    selectedVendors.forEach((v) => {
      const q = item.vendorQuotes[v.id];
      if (q && q.hargaSatuan > 0) {
        const norm = calculateNormalizedPrice(q);
        prices.push(norm);
        row.push(norm);
      } else {
        row.push('Tidak Ada Penawaran');
      }
    });

    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const avgPrice = prices.length > 0 ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;

    row.push(minPrice);
    row.push(avgPrice);
    row.push(item.hargaSatuanHpsFinal);
    row.push(item.totalHpsFinal);

    grandTotalHPS += item.totalHpsFinal;
    comparisonData.push(row);
  });

  // Total Summary Row
  const totalRow = new Array(tableHeader.length).fill('');
  totalRow[2] = 'TOTAL HARGA PERKIRAAN SENDIRI (HPS) + PPN 11%';
  totalRow[tableHeader.length - 1] = grandTotalHPS;
  comparisonData.push([]);
  comparisonData.push(totalRow);

  // Pejabat Signatures
  comparisonData.push([]);
  comparisonData.push(['Disahkan Oleh:', '', '', 'Dibuat Oleh:']);
  comparisonData.push([
    'Pejabat Pembuat Komitmen (PPK)',
    '',
    '',
    'Ketua Tim Survey Harga Pasar',
  ]);
  comparisonData.push([]);
  comparisonData.push([]);
  comparisonData.push([
    project.ppk.nama,
    '',
    '',
    project.timSurvey[0]?.nama || 'Tim Survey',
  ]);
  comparisonData.push([
    `NIP. ${project.ppk.nip}`,
    '',
    '',
    `NIP. ${project.timSurvey[0]?.nip || '-'}`,
  ]);

  const wsComparison = XLSX.utils.aoa_to_sheet(comparisonData);

  // Column width styling
  wsComparison['!cols'] = [
    { wch: 5 },
    { wch: 15 },
    { wch: 45 },
    { wch: 12 },
    { wch: 10 },
    { wch: 26 },
    { wch: 26 },
    { wch: 26 },
    { wch: 22 },
    { wch: 20 },
    { wch: 24 },
    { wch: 22 },
  ];

  XLSX.utils.book_append_sheet(wb, wsComparison, 'Rekap Komparasi Harga');

  // SHEET 2: DAFTAR PROFIL VENDOR SURVEY
  const vendorData: any[] = [
    ['DAFTAR PENYEDIA / TOKO SURVEY HARGA PASAR'],
    ['Nama Paket', project.namaPaket],
    [],
    ['No', 'Nama Toko / Perusahaan', 'Penanggung Jawab', 'Alamat', 'Kota/Kabupaten', 'No. Telepon', 'NPWP', 'NIB'],
  ];

  selectedVendors.forEach((v, i) => {
    vendorData.push([
      i + 1,
      v.namaToko,
      v.penanggungJawab,
      v.alamat,
      v.kotaKab,
      v.telepon,
      v.npwp || '-',
      v.nib || '-',
    ]);
  });

  const wsVendors = XLSX.utils.aoa_to_sheet(vendorData);
  wsVendors['!cols'] = [
    { wch: 5 },
    { wch: 32 },
    { wch: 24 },
    { wch: 40 },
    { wch: 24 },
    { wch: 20 },
    { wch: 25 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, wsVendors, 'Profil Penyedia');

  // Download File
  const safeFilename = `Survey_Harga_${project.nomorBerkas.replace(/[/\\?%*:|"<>]/g, '_')}.xlsx`;
  XLSX.writeFile(wb, safeFilename);
}
