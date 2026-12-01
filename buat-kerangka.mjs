import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const argFile = process.argv[2];

// Cari file .docx jika diberikan lewat argumen atau jika ada file artikel-*.docx di folder proyek
let fileDocx = null;
if (argFile && argFile.toLowerCase().endsWith('.docx') && fs.existsSync(argFile)) {
  fileDocx = path.resolve(argFile);
} else if (!argFile) {
  const kandidatDocx = fs.readdirSync('.').filter((f) => f.toLowerCase().endsWith('.docx'));
  if (kandidatDocx.length > 0) {
    fileDocx = path.resolve(kandidatDocx[0]);
  }
}

function ekstrakTeksDariDocx(docxPath) {
  const psScript = `
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [System.IO.Compression.ZipFile]::OpenRead('${docxPath.replace(/'/g, "''")}')
    $entry = $zip.GetEntry('word/document.xml')
    $reader = New-Object System.IO.StreamReader($entry.Open(), [System.Text.Encoding]::UTF8)
    $xml = $reader.ReadToEnd()
    $reader.Close()
    $zip.Dispose()
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    Write-Output $xml
  `;
  const rawXml = execFileSync('powershell', ['-NoProfile', '-Command', psScript], {
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024,
  });

  // Pecah per paragraf <w:p> dan bersihkan tag XML
  const paragrafList = rawXml
    .split(/<\/w:p>/)
    .map((p) =>
      p
        .replace(/<w:tab\/>/g, ' ')
        .replace(/<w:br\/>/g, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((line) => line.length > 0 && !/^={3,}$/.test(line) && !/^Nama file:/i.test(line));

  // Kelompokkan menjadi blok adegan berdasarkan heading huruf kapital / judul bagian
  const blokTerstruktur = [];
  let blokSaatIni = [];

  for (let i = 0; i < paragrafList.length; i++) {
    const baris = paragrafList[i];
    if (/^(ARTIKEL #|SUMBER REFERENSI|Disclaimer:)/i.test(baris)) continue;

    // Baris pertama (judul utama) & subjudul
    if (blokTerstruktur.length === 0 && blokSaatIni.length < 2) {
      blokSaatIni.push(baris);
      if (blokSaatIni.length === 2) {
        blokTerstruktur.push(blokSaatIni.join('\n'));
        blokSaatIni = [];
      }
      continue;
    }

    // Deteksi judul bagian baru (huruf kapital semua atau diawali TAHAP / MASALAH / DASAR / KESIMPULAN)
    const adalahHeading =
      (baris.length <= 75 && baris === baris.toUpperCase() && /[A-Z]{4,}/.test(baris)) ||
      /^(MASALAH|DASAR ATURAN|PENJELASAN|TAHAP \d|E-PURCHASING|BATAS NILAI|APA ITU|CONTOH|KESALAHAN UMUM|CARA MENERAPKAN|CHECKLIST|KESIMPULAN)\b/i.test(
        baris
      );

    if (adalahHeading && blokSaatIni.length > 0) {
      blokTerstruktur.push(blokSaatIni.join('\n'));
      blokSaatIni = [baris];
    } else {
      blokSaatIni.push(baris);
    }
  }

  if (blokSaatIni.length > 0) {
    blokTerstruktur.push(blokSaatIni.join('\n'));
  }

  return blokTerstruktur.join('\n\n');
}

// Jika file .docx ditemukan, konversi dulu ke naskah.txt
if (fileDocx) {
  console.log(`📄 Membaca file Word: ${path.basename(fileDocx)}...`);
  const hasilTeks = ekstrakTeksDariDocx(fileDocx);
  fs.writeFileSync('./naskah.txt', hasilTeks, 'utf-8');
  console.log('✅ Berhasil mengonversi file Word menjadi naskah.txt!');
}

if (!fs.existsSync('./naskah.txt')) {
  console.error('❌ File naskah.txt maupun file .docx tidak ditemukan di folder proyek.');
  process.exit(1);
}

const isiTeks = fs.readFileSync('./naskah.txt', 'utf-8').trim();
const blokList = isiTeks
  .split(/\r?\n\s*\r?\n/)
  .map((b) => b.trim())
  .filter(Boolean);

if (blokList.length < 2) {
  console.error('❌ Isi naskah.txt minimal memiliki 1 blok judul cover dan 1 blok materi.');
  process.exit(1);
}

const teksLowerAll = isiTeks.toLowerCase();
const isMateriAnak =
  !/\b(pbj|perpres|lkpp|pengadaan|tender|katalog elektronik)\b/.test(teksLowerAll) &&
  /\b(sd|kelas|adik-adik|sampah|organik|sekolah)\b/.test(teksLowerAll);

function pilihIkonOtomatis(kalimat) {
  const k = kalimat.toLowerCase();
  if (k.includes('organik') || k.includes('daun') || k.includes('pisang') || k.includes('sayur')) return 'daun_organik';
  if (k.includes('plastik') || k.includes('botol') || k.includes('kaleng')) return 'botol_plastik';
  if (k.includes('b3') || k.includes('baterai') || k.includes('beracun') || k.includes('bahaya')) return 'baterai_b3';
  if (k.includes('cair') || k.includes('air') || k.includes('minyak')) return 'tetes_air';
  if (k.includes('padat') || k.includes('kardus') || k.includes('kertas')) return 'kotak_kardus';
  if (k.includes('kompos') || k.includes('pupuk')) return 'kompos';
  if (k.includes('banjir') || k.includes('selokan') || k.includes('sumbat')) return 'banjir';
  if (k.includes('bumi') || k.includes('lingkungan')) return 'bumi';
  if (/\b(tender|lelang|seleksi|kompetisi|pemilihan penyedia)\b/.test(k)) return 'palu_lelang';
  if (/\b(hukum|peraturan|perpres|perlem|pasal|undang|sanksi|keputusan)\b/.test(k)) return 'timbangan';
  if (/\b(wajib|larangan|pengawasan|pengendalian|aman|lindung|aturan)\b/.test(k)) return 'perisai_aturan';
  if (/\b(efisiensi|meningkat|target|hasil|output|kinerja|evaluasi)\b/.test(k)) return 'grafik_naik';
  if (/\b(diskusi|rapat|tim|pokja|ppk|asn|pa\/kpa|konsultasi|negosiasi)\b/.test(k)) return 'orang_diskusi';
  if (/\b(metode|pilihan|jalur|bercabang|atau|alternatif)\b/.test(k)) return 'jalan_bercabang';
  if (k.includes('dokumen') || k.includes('bast') || k.includes('kak') || k.includes('laporan')) return 'dokumen';
  if (k.includes('kontrak') || k.includes('jaminan') || k.includes('pesanan')) return 'kontrak';
  if (k.includes('uang') || k.includes('harga') || k.includes('hps') || k.includes('juta') || k.includes('anggaran')) return 'koin';
  if (k.includes('jadwal') || k.includes('waktu') || k.includes('persiapan')) return 'kalender';
  if (k.includes('katalog') || k.includes('e-purchasing') || k.includes('mini kompetisi')) return 'katalog';
  if (k.includes('spse') || k.includes('elektronik') || k.includes('rup')) return 'laptop';
  if (k.includes('konstruksi') || k.includes('penyedia') || k.includes('gedung')) return 'gedung';
  if (k.includes('swakelola') || k.includes('masyarakat')) return 'sekolah';
  if (k.includes('spesifikasi') || k.includes('tkdn') || k.includes('pdn')) return 'penggaris';
  if (k.includes('identifikasi') || k.includes('perencanaan') || k.includes('periksa')) return 'kaca_pembesar';
  if (k.includes('bingung') || k.includes('masalah')) return 'orang_bingung';
  return isMateriAnak ? 'tong_sampah' : 'dokumen';
}

function pilihTataLetakOtomatis(judul, jumlahElemen) {
  const j = judul.toLowerCase();
  if (jumlahElemen >= 5 && /\b(siklus|berulang|evaluasi|pengendalian)\b/.test(j)) {
    return 'siklus';
  }
  if (jumlahElemen >= 2 && jumlahElemen <= 3 && /\b(masalah|solusi|perubahan|sebelum|perbedaan|perbandingan)\b/.test(j)) {
    return 'jembatan';
  }
  if (jumlahElemen >= 2 && jumlahElemen <= 4 && /\b(tahap|proses|prosedur|alur|langkah|cara|serah terima)\b/.test(j)) {
    return 'alur';
  }
  if (jumlahElemen === 4 || /\b(checklist|syarat|output|kesalahan|kunci)\b/.test(j)) {
    return 'checklist';
  }
  if (jumlahElemen >= 3 && /\b(dasar aturan|jenis|tipe|metode|kategori)\b/.test(j)) {
    return 'peta_konsep';
  }
  return 'baris';
}

const STOPWORDS_AKHIR = new Set([
  'yang', 'dan', 'atau', 'di', 'ke', 'dari', 'untuk', 'dengan', 'pada',
  'adalah', 'sedang', 'akan', 'tidak', 'telah', 'sudah', 'harus', 'bisa',
  'dapat', 'oleh', 'dalam', 'secara', 'terlebih', 'lebih', 'no', 'tahun',
]);

function pecahKalimatBersih(barisList) {
  const gabungIsi =
    barisList
      .map((b) => b.trim())
      .filter(Boolean)
      .reduce((acc, cur) => {
        if (!acc) return cur;
        return /[.!?:;]$/.test(acc) ? `${acc} ${cur}` : `${acc}. ${cur}`;
      }, '') || '';

  const penandaTitik = '\u0000';
  const teksAman = gabungIsi
    .replace(/\b(No|Th|Thn|Rp|dll|dsb|dkk|Prof|Dr|Ir|H|Hj|a\.n|u\.p|s\.d)\./gi, `$1${penandaTitik}`)
    .replace(/(\d)\.(\d)/g, `$1${penandaTitik}$2`);

  return teksAman
    .split(/[.!?]+/)
    .map((s) => s.replaceAll(penandaTitik, '.').replace(/\s+/g, ' ').trim())
    .filter((s) => s.length > 5);
}

function ekstrakLabelRingkas(kalimat, fallbackIdx) {
  const bagianJudul = kalimat.split(/\s*[—–:]\s*/)[0].trim();
  const sumber = bagianJudul.length >= 6 && bagianJudul.length <= 45 ? bagianJudul : kalimat;

  const bersih = sumber
    .replace(/^(pertama|kedua|ketiga|keempat|contohnya|tetapi|sedangkan|sebaliknya|catatan penting|penting)[,:\s]*/i, '')
    .replace(/[.,;:!?]+$/g, '');

  const kata = bersih.split(/\s+/).filter(Boolean).slice(0, 3);
  while (kata.length > 1 && STOPWORDS_AKHIR.has(kata[kata.length - 1].toLowerCase())) {
    kata.pop();
  }

  return (kata.join(' ') || `POIN ${fallbackIdx + 1}`).toUpperCase();
}

function pastikanTitikAkhir(teks) {
  const rapi = teks.trim();
  if (!rapi) return '';
  return /[.!?]$/.test(rapi) ? rapi : `${rapi}.`;
}

const barisCover = blokList[0].split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const judulCover = barisCover[0] || 'JUDUL MATERI';
const subjudulCover = (barisCover[1] || 'Ringkasan Materi Edukasi').replace(/[.]+$/, '');

// Batasi maksimal 12 adegan agar durasi video tetap padat dan enak ditonton
const scenes = blokList.slice(1, 13).map((blok, idx) => {
  const baris = blok.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const judul = baris[0].toUpperCase();
  const kalimatList = pecahKalimatBersih(baris.length > 1 ? baris.slice(1) : [baris[0]]);

  // Ambil maksimal 5 kalimat jika cocok untuk tata letak siklus, selain itu maksimal 4 kalimat inti
  const adalahSiklus = kalimatList.length >= 5 && /\b(siklus|berulang|evaluasi|pengendalian)\b/i.test(judul);
  const kalimatInti = kalimatList.slice(0, adalahSiklus ? 5 : 4);
  const narasi = kalimatInti.map((k) => pastikanTitikAkhir(k.replace(/:$/, ''))).join(' ');
  const jumlahKata = narasi.split(/\s+/).length;
  const estimasiDurasi = Math.max(8, Math.round((jumlahKata / 2.2) * 10) / 10);
  const intervalDetik = estimasiDurasi / Math.max(1, kalimatInti.length);

  const elemen = kalimatInti.map((kal, kIdx) => {
    const kataKunci = ekstrakLabelRingkas(kal, kIdx);

    const isSalah = /\b(tidak boleh|jangan|salah|kotor|banjir|berbahaya|melanggar|mengabaikan|mengira|bingung)\b/i.test(kal);
    const isBenar = /\b(wajib|bisa dimanfaatkan|bersih|kompos|daur ulang|benar|tepat|prioritas|kunci)\b/i.test(kal);

    return {
      ikon: pilihIkonOtomatis(kal),
      label: kataKunci,
      ...(isSalah ? { status: 'salah' } : isBenar ? { status: 'benar' } : {}),
      detik: Math.round((1.0 + kIdx * intervalDetik) * 10) / 10,
    };
  });

  return {
    id: `scene-${idx + 1}`,
    judul,
    tataLetak: pilihTataLetakOtomatis(judul, elemen.length),
    elemen,
    poin: kalimatInti,
    narasi,
    durasiDetik: estimasiDurasi,
  };
});

const hasilJson = {
  fps: 30,
  brand: isMateriAnak ? 'Materi Edukasi Anak' : 'Sobat Pengadaan',
  tagline: isMateriAnak ? 'Belajar Ceria & Menjaga Lingkungan' : 'Memahami Aturan, Memudahkan Pengadaan',
  tampilkanLogo: !isMateriAnak,
  tampilkanSubtitle: true,
  suara: isMateriAnak ? 'id-ID-GadisNeural' : 'id-ID-ArdiNeural',
  cover: {
    judul: judulCover.toUpperCase(),
    subjudul: subjudulCover,
    narasi: `Selamat datang di ${isMateriAnak ? 'pembelajaran hari ini' : 'Sobat Pengadaan'}. Kali ini kita akan membahas ${judulCover}. ${subjudulCover}.`,
    durasiDetik: 8.5,
  },
  scenes,
  outro: {
    judul: isMateriAnak ? 'TERIMA KASIH! TERUS SEMANGAT BELAJAR' : 'TERIMA KASIH — SOBAT PENGADAAN',
    pesan: isMateriAnak
      ? 'Mari terapkan ilmu hari ini di rumah dan sekolah!'
      : 'Memahami Aturan, Memudahkan Pengadaan. Simpan & bagikan panduan ringkas ini!',
    narasi: isMateriAnak
      ? 'Terima kasih sudah belajar bersama hari ini. Sampai jumpa di materi berikutnya!'
      : 'Terima kasih telah menyimak bersama Sobat Pengadaan. Memahami aturan, memudahkan pengadaan. Sampai jumpa di pembahasan berikutnya!',
    durasiDetik: 8.5,
  },
};

fs.writeFileSync('./src/artikel.json', JSON.stringify(hasilJson, null, 2), 'utf-8');
console.log(`✅ Berhasil menyusun src/artikel.json (${scenes.length} adegan, mode: ${isMateriAnak ? 'Anak/Sekolah' : 'Sobat Pengadaan'}).`);
