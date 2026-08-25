import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "Survey Harga PBJ - Dinas Perikanan Halsel" });
});

// API: AI Analisis Kewajaran Harga & Catatan PPK
app.post("/api/ai/analyze-survey", async (req, res) => {
  try {
    const { paketName, items, vendors, tahunAnggaran, lokasiSurvey } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "API Key Gemini belum terkonfigurasi. Analisis AI membutuhkan GEMINI_API_KEY.",
      });
    }

    const ai = getAI();
    const prompt = `Anda adalah Ahli Pengadaan Barang dan Jasa Pemerintah (PBJ Perpres 12/2021) dan Tenaga Teknis Dinas Kelautan dan Perikanan Kabupaten Halmahera Selatan, Provinsi Maluku Utara.

Tolong berikan Analisis Kewajaran Harga Pasar, Rekomendasi PPK, dan Justifikasi Penyusunan HPS untuk paket survey berikut:
- Nama Paket Pengadaan: ${paketName || "Pengadaan Sarana/Prasarana Perikanan"}
- Tahun Anggaran: ${tahunAnggaran || 2026}
- Lokasi Survey: ${lokasiSurvey || "Labuha / Bacan, Kab. Halmahera Selatan"}
- Daftar Toko/Vendor yang disurvey: ${JSON.stringify(vendors || [])}
- Data Item Barang dan Hasil Survey Harga:
${JSON.stringify(items || [], null, 2)}

Format Output dalam Bahasa Indonesia resmi kedinasan:
1. **Ringkasan Hasil Survey & Deviasi Harga Antar Vendor**: Evaluasi variasi harga antar penyedia di Maluku Utara/Labuha.
2. **Analisis Kewajaran Komponen Ongkos Angkut & Logistik**: Mengingat letak geografis kepulauan Halmahera Selatan (Bacan, Obi, Gane, Kayoa, Mandioli).
3. **Rekomendasi Metode Penetapan HPS**: Apakah memakai harga terendah yang wajar, rata-rata, atau e-Katalog LKPP ditambah ongkos kirim.
4. **Catatan Kepatuhan & Mitigasi Risiko Pemeriksaan (BPK / Inspektorat Daerah)**: Rekomendasi kelengkapan dokumen pendukung (Kuitansi survey, foto fisik barang, cap toko, dsb).
5. **Kesimpulan Singkat untuk Lembar Berita Acara Survey**.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        temperature: 0.3,
      },
    });

    res.json({
      success: true,
      analysis: response.text,
    });
  } catch (error: any) {
    console.error("Error in AI analysis:", error);
    res.status(500).json({
      error: error.message || "Gagal melakukan analisis AI",
    });
  }
});

// API: AI Generator Spesifikasi Teknis Standar KKP/Dinas Perikanan
app.post("/api/ai/generate-specs", async (req, res) => {
  try {
    const { itemName, category, kapasitas, targetPengguna } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "API Key Gemini belum terkonfigurasi.",
      });
    }

    const ai = getAI();
    const prompt = `Buatkan Spesifikasi Teknis Standar Pengadaan Barang Pemerintah (KKP / Dinas Perikanan Kabupaten Halmahera Selatan) untuk item berikut:
- Nama Barang: ${itemName}
- Kategori: ${category || "Alat Penangkapan Ikan / Budidaya / Pengolahan"}
- Kapasitas/Ukuran/Tipe: ${kapasitas || "Standar"}
- Target Penerima Bantuan: ${targetPengguna || "Kelompok Nelayan / Pembudidaya Ikan di Halmahera Selatan"}

Buatkan output terstruktur format standar dokumen PBJ:
1. Spesifikasi Teknis Utama (Dimensi, Material/Bahan, Merek/Tipe Rekomendasi SNI, Daya/Kekuatan).
2. Kelengkapan Aksesoris / Tool Kit / Perlengkapan Wajib.
3. Standar Uji Mutu / Garansi / Purna Jual yang disyaratkan.
4. Perkiraan Kisaran Harga Pasar Wajar di Wilayah Maluku Utara (Kab. Halmahera Selatan - Labuha) dalam Rupiah (Rp).
5. Satuan Barang yang tepat (Unit, Pcs, Rol, Kg, Paket).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        temperature: 0.2,
      },
    });

    res.json({
      success: true,
      specification: response.text,
    });
  } catch (error: any) {
    console.error("Error in generating specs:", error);
    res.status(500).json({
      error: error.message || "Gagal membuat spesifikasi teknis",
    });
  }
});

// Start Server & Vite Integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server PBJ Dinas Perikanan Halsel running on port ${PORT}`);
  });
}

startServer();
