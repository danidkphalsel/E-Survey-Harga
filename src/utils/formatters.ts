// Helper functions for Indonesian Government PBJ Formatting

export function formatRupiah(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return 'Rp 0';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '0';
  }
  return new Intl.NumberFormat('id-ID').format(amount);
}

export function formatDateIndo(dateString?: string): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatDayDateIndo(dateString?: string): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
}

// Terbilang Rupiah dalam Bahasa Indonesia baku untuk Dokumen Keuangan PBJ
export function terbilang(angka: number): string {
  const bilangan = [
    '',
    'Satu',
    'Dua',
    'Tiga',
    'Empat',
    'Lima',
    'Enam',
    'Tujuh',
    'Delapan',
    'Sembilan',
    'Sepuluh',
    'Sebelas',
  ];

  const roundAngka = Math.floor(Math.abs(angka));

  if (roundAngka < 12) {
    return bilangan[roundAngka];
  } else if (roundAngka < 20) {
    return terbilang(roundAngka - 10) + ' Belas';
  } else if (roundAngka < 100) {
    return (
      terbilang(Math.floor(roundAngka / 10)) +
      ' Puluh ' +
      terbilang(roundAngka % 10)
    ).trim();
  } else if (roundAngka < 200) {
    return 'Seratus ' + terbilang(roundAngka - 100).trim();
  } else if (roundAngka < 1000) {
    return (
      terbilang(Math.floor(roundAngka / 100)) +
      ' Ratus ' +
      terbilang(roundAngka % 100)
    ).trim();
  } else if (roundAngka < 2000) {
    return 'Seribu ' + terbilang(roundAngka - 1000).trim();
  } else if (roundAngka < 1000000) {
    return (
      terbilang(Math.floor(roundAngka / 1000)) +
      ' Ribu ' +
      terbilang(roundAngka % 1000)
    ).trim();
  } else if (roundAngka < 1000000000) {
    return (
      terbilang(Math.floor(roundAngka / 1000000)) +
      ' Juta ' +
      terbilang(roundAngka % 1000000)
    ).trim();
  } else if (roundAngka < 1000000000000) {
    return (
      terbilang(Math.floor(roundAngka / 1000000000)) +
      ' Miliar ' +
      terbilang(roundAngka % 1000000000)
    ).trim();
  } else if (roundAngka < 1000000000000000) {
    return (
      terbilang(Math.floor(roundAngka / 1000000000000)) +
      ' Triliun ' +
      terbilang(roundAngka % 1000000000000)
    ).trim();
  }
  return '';
}

export function terbilangRupiah(amount: number): string {
  if (amount === 0) return 'Nol Rupiah';
  const text = terbilang(amount).trim();
  return (text + ' Rupiah').replace(/\s+/g, ' ');
}

// Perhitungan Harga Satuan yang Dinormalisasi Termasuk PPN
export function calculateNormalizedPrice(quote?: {
  hargaSatuan: number;
  termasukPPN: boolean;
  ongkosKirimPerUnit?: number;
  ppnPercent?: number;
}): number {
  if (!quote || !quote.hargaSatuan) return 0;
  const ppnRate = (quote.ppnPercent ?? 11) / 100;
  let basePrice = quote.hargaSatuan;
  if (!quote.termasukPPN) {
    basePrice = basePrice * (1 + ppnRate);
  }
  const ongkir = quote.ongkosKirimPerUnit || 0;
  return Math.round(basePrice + ongkir);
}

// Hitung Statistik Harga Item dari Para Vendor
export function calculateItemPriceStats(
  quotesRecord: Record<string, any>,
  vendorIds: string[]
) {
  const validPrices: number[] = [];
  vendorIds.forEach((vid) => {
    const q = quotesRecord[vid];
    if (q && q.hargaSatuan > 0) {
      const norm = calculateNormalizedPrice(q);
      if (norm > 0) validPrices.push(norm);
    }
  });

  if (validPrices.length === 0) {
    return { min: 0, max: 0, avg: 0, median: 0, count: 0, deviationPercent: 0 };
  }

  const min = Math.min(...validPrices);
  const max = Math.max(...validPrices);
  const sum = validPrices.reduce((a, b) => a + b, 0);
  const avg = Math.round(sum / validPrices.length);

  const sorted = [...validPrices].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 !== 0
      ? sorted[mid]
      : Math.round((sorted[mid - 1] + sorted[mid]) / 2);

  const deviationPercent = min > 0 ? Math.round(((max - min) / min) * 100) : 0;

  return { min, max, avg, median, count: validPrices.length, deviationPercent };
}
