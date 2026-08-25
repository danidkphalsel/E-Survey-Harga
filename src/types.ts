export type FisheriesCategory = 
  | 'penangkapan' 
  | 'budidaya' 
  | 'pengolahan_pemasaran' 
  | 'pengawasan_sarpras';

export interface Vendor {
  id: string;
  namaToko: string;
  penanggungJawab: string;
  alamat: string;
  kotaKab: string; // e.g., 'Labuha - Bacan', 'Babang', 'Ternate', 'Surabaya'
  telepon: string;
  email?: string;
  npwp?: string;
  nib?: string;
  kategoriSpesialisasi: string[];
  catatan?: string;
}

export interface VendorPriceQuote {
  vendorId: string;
  hargaSatuan: number;
  termasukPPN: boolean;
  ongkosKirimPerUnit: number;
  ketersediaan: 'Tersedia Ready' | 'Inden / Pre-Order' | 'Stok Terbatas' | 'Tidak Tersedia';
  catatan?: string;
  tanggalSurvey: string;
  buktiSurveyUrl?: string;
}

export interface SurveyItem {
  id: string;
  kodeBarang: string;
  namaBarang: string;
  kategori: FisheriesCategory;
  spesifikasiTeknis: string;
  satuan: string; // e.g. 'Unit', 'Set', 'Rol', 'Buah', 'Kg', 'Paket'
  volume: number;
  vendorQuotes: Record<string, VendorPriceQuote>; // key is vendorId
  metodeHps: 'lowest' | 'average' | 'median' | 'custom';
  hpsCustomPrice?: number;
  biayaOngkirHps: number; // Ongkos angkut rata-rata per unit ke Labuha
  overheadPercent: number; // Max 15% sesuai LKPP
  ppnPercent: number; // Default 11%
  hargaSatuanHpsFinal: number; // Harga satuan HPS sebelum atau sesudah PPN tergantung setup
  totalHpsFinal: number; // volume * hargaSatuanHpsFinal
  catatanItem?: string;
}

export interface OfficialPersonnel {
  nama: string;
  nip: string;
  jabatan: string;
  pangkatGol?: string;
}

export interface SurveyProject {
  id: string;
  nomorBerkas: string;
  namaPaket: string;
  tahunAnggaran: number;
  sumberDana: 'DAK Fisik Kelautan & Perikanan' | 'DAU / APBD Kab. Halmahera Selatan' | 'DBH Perikanan' | 'Bantuan KKP Pusat' | 'Lainnya';
  nomorDPA_RKA: string;
  tanggalSurveyMulai: string;
  tanggalSurveySelesai: string;
  lokasiSurvey: string;
  status: 'draft' | 'survey_berjalan' | 'hps_ditetapkan' | 'selesai';
  
  // Pejabat Terkait PBJ Dinas Perikanan Halsel
  kepalaDinas: OfficialPersonnel;
  ppk: OfficialPersonnel;
  pejabatPengadaan: OfficialPersonnel;
  timSurvey: Array<OfficialPersonnel & { peran: 'Ketua Tim' | 'Sekretaris' | 'Anggota' }>;

  // Vendors terpilih untuk paket ini (minimal 3)
  selectedVendorIds: string[];

  // Items barang dalam survey
  items: SurveyItem[];

  // Berita Acara Detail
  nomorSuratBA?: string;
  tanggalBA?: string;
  tempatPenetapan?: string; // Default: 'Labuha'
  catatanKesimpulanBA?: string;
  catatanJustifikasiPPK?: string;
  aiAnalysisText?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StandardCatalogItem {
  id: string;
  kodeBarang: string;
  namaBarang: string;
  kategori: FisheriesCategory;
  spesifikasiStandar: string;
  satuanStandar: string;
  estimasiHargaPasar: number;
  referensiSumber: string;
  populer?: boolean;
}
