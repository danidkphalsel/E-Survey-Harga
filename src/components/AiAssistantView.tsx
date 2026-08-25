import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Bot,
  User,
  ShieldCheck,
  Ship,
  HelpCircle,
  FileCheck,
  Scale,
  RefreshCw,
} from 'lucide-react';

export const AiAssistantView: React.FC = () => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `Halo! Saya Asisten AI Pengadaan Barang dan Jasa (PBJ) Dinas Kelautan dan Perikanan Kabupaten Halmahera Selatan.

Saya siap membantu Anda dalam:
1. **Analisis Kewajaran Harga & Regulasi**: Memeriksa deviasi harga antar toko dan kepatuhan Perpres 12/2021 serta regulasi KKP.
2. **Penyusunan Spesifikasi Teknis Standar**: Merancang spesifikasi mesin tempel, bodi fiber, jaring gillnet, bibit rumput laut, bioflok, dan coolbox.
3. **Perhitungan Komponen Ongkir & Logistik**: Penyesuaian ongkos angkut ekspedisi kapal ke pulau-pulau di Halmahera Selatan (Bacan, Obi, Mandioli, Kayoa, Gane).
4. **Mitigasi Risiko Audit**: Panduan kelengkapan bukti survey agar aman saat pemeriksaan BPK dan Inspektorat Daerah.

Silakan ajukan pertanyaan atau permintaan di bawah ini!`,
    },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Pre-configured Quick Prompts
  const quickPrompts = [
    'Berapa minimal jumlah toko penyedia untuk survey harga pengadaan langsung perikanan?',
    'Bagaimana cara menghitung komponen ongkos kirim kapal dari Ternate/Surabaya ke Labuha dalam HPS?',
    'Buatkan spesifikasi teknis standar pengadaan perahu nelayan bodi fiber 3 GT untuk perairan Bacan',
    'Apa saja bukti dukung survey harga pasar yang wajib dilampirkan agar lolos audit BPK?',
  ];

  const handleSendMessage = async (customPrompt?: string) => {
    const promptToSend = customPrompt || inputMessage;
    if (!promptToSend.trim() || isLoading) return;

    const newMessages = [...messages, { role: 'user' as const, text: promptToSend }];
    setMessages(newMessages);
    if (!customPrompt) setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/analyze-survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paketName: 'Konsultasi Pengadaan Barang/Jasa DKP Halsel',
          tahunAnggaran: 2026,
          lokasiSurvey: 'Kabupaten Halmahera Selatan, Maluku Utara',
          items: [{ nama: promptToSend, spesifikasi: 'Pertanyaan teknis/kebijakan PBJ dinas' }],
        }),
      });

      const data = await response.json();
      if (data.analysis) {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.analysis }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data.error || 'Maaf, terjadi kendala saat menghubungi asisten AI.',
          },
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Terjadi kesalahan koneksi: ' + err.message,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-16 text-[#E0E2E6]">
      {/* Top Banner */}
      <div className="bg-[#080B10] border border-[#1F242C] rounded-xl p-6 text-[#E0E2E6] shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-[#161B22] border border-[#30363D] rounded px-3 py-1 text-xs text-amber-400 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Didukung Gemini Intelligence</span>
            </div>
            <h2 className="text-xl font-serif font-bold text-[#F0F6FC]">
              Asisten Cerdas Analisis & Regulasi PBJ Kelautan Perikanan
            </h2>
            <p className="text-xs text-[#8B949E] mt-1 max-w-2xl">
              Konsultasi regulasi pengadaan barang/jasa pemerintah, standardisasi spesifikasi teknis peralatan nelayan, dan kewajaran harga di wilayah kepulauan Halmahera Selatan.
            </p>
          </div>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="bg-[#0D1117] border border-[#1F242C] rounded-xl shadow-sm flex flex-col h-[600px] overflow-hidden">
        {/* Quick Prompts Bar */}
        <div className="p-3 bg-[#080B10] border-b border-[#1F242C] overflow-x-auto scrollbar-none flex items-center space-x-2">
          <span className="text-[11px] font-bold text-[#8B949E] uppercase tracking-wider shrink-0">
            Saran Topik:
          </span>
          {quickPrompts.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="text-xs px-3 py-1 rounded bg-[#161B22] hover:bg-[#21262D] text-[#C9D1D9] hover:text-amber-400 border border-[#30363D] whitespace-nowrap transition cursor-pointer shrink-0"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat History Messages */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-start space-x-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded bg-[#161B22] border border-[#30363D] text-amber-400 flex items-center justify-center shrink-0 shadow-sm mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`p-4 rounded-xl max-w-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-amber-600 text-[#05070A] font-medium rounded-tr-none'
                    : 'bg-[#161B22] text-[#E0E2E6] border border-[#1F242C] rounded-tl-none'
                }`}
              >
                {msg.text}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded bg-[#161B22] border border-[#30363D] text-[#C9D1D9] flex items-center justify-center shrink-0 shadow-sm mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center space-x-3 text-xs text-[#8B949E]">
              <div className="w-8 h-8 rounded bg-[#161B22] border border-[#30363D] text-amber-400 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-[#161B22] p-3.5 rounded-xl border border-[#1F242C] flex items-center space-x-2 text-[#E0E2E6]">
                <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                <span>Asisten AI sedang menyusun analisis...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 border-t border-[#1F242C] bg-[#080B10]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Tanyakan analisis harga, aturan HPS, atau spesifikasi teknis alat perikanan..."
              className="flex-1 text-xs sm:text-sm rounded-lg border border-[#30363D] p-2.5 bg-[#161B22] text-[#F0F6FC] placeholder-[#8B949E] focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="p-2.5 rounded bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-[#05070A] font-bold transition shadow cursor-pointer flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
