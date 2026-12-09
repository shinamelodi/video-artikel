import io
import json
import os
import re
import subprocess
import tempfile
import time
from pathlib import Path
import streamlit as st
from PIL import Image

st.set_page_config(
    page_title="Studio Kerangka, Suara & Ilustrasi Video — Sobat Pengadaan",
    page_icon="🎬",
    layout="wide",
)

PATH_ARTIKEL_JSON = Path("src/artikel.json")
FOLDER_GAMBAR_PUBLIC = Path("public/images")
FOLDER_AUDIO_PUBLIC = Path("public/audio")

PILIHAN_TATA_LETAK = ["checklist", "baris", "alur", "siklus", "jembatan", "peta_konsep"]
PILIHAN_TIPE_CERITA = ["pencarian", "urgensi", "perbandingan", "definisi", "alur_pbj"]
PILIHAN_IKON = [
    "dokumen",
    "timbangan",
    "koin",
    "orang_diskusi",
    "kaca_pembesar",
    "palu_lelang",
    "kontrak",
    "jalan_bercabang",
    "perisai_aturan",
]

PILIHAN_MESIN_SUARA = [
    "Gemini TTS Ekspresif (AI Studio)",
    "Edge-TTS Standar (Offline)",
]

PILIHAN_SUARA_GEMINI = {
    "Aoede (Wanita — Hangat & Ekspresif)": "Aoede",
    "Kore (Wanita — Tegas & Informatif)": "Kore",
    "Puck (Pria — Santai & Antusias)": "Puck",
    "Charon (Pria — Berwibawa & Tenang)": "Charon",
}

PILIHAN_SUARA_EDGE = ["id-ID-GadisNeural", "id-ID-ArdiNeural"]

GAYA_BICARA_PRESET = {
    "Host Edukasi Santai & Ekspresif (Ala Notebook)": (
        "Bacakan naskah berikut dalam Bahasa Indonesia dengan gaya host video edukasi yang hangat, "
        "ekspresif, komunikatif, artikulatif, tempo dinamis, dan berikan penekanan intonasi alami "
        "pada kalimat tanya, poin penting, maupun peringatan."
    ),
    "Presenter Formal & Berwibawa": (
        "Bacakan naskah berikut dalam Bahasa Indonesia dengan gaya presenter edukasi kebijakan publik "
        "yang jelas, tenang, berwibawa, terstruktur, dan mudah dipahami."
    ),
}

GAYA_VISUAL_PRESET = {
    "Sobat Pengadaan (Minimalist Flat Vector)": (
        "Minimalist modern flat-vector editorial illustration, color palette strictly deep navy blue (#1B2A4A), "
        "muted teal (#3D8B8B), and champagne gold (#C9A961) on a clean off-white (#F8F8F6) background, "
        "clean geometric vector shapes, professional Indonesian procurement and public policy theme, "
        "NO text, NO letters, NO numbers inside image, NO 3D, NO gradients, NO cartoons, NO mascots, NO Garuda emblem."
    ),
    "Edukasi Umum / Anak (Ceria & Ramah)": (
        "Clean flat 2D educational vector illustration, warm bright colors, clear simple shapes, "
        "friendly instructional diagram style, NO text or letters inside the image."
    ),
}


# ==========================================
# BANTUAN RETRY GEMINI API (TAHAN ERROR 503)
# ==========================================
def panggil_gemini_tahan_503(client, contents, config=None, daftar_model=None):
    if daftar_model is None:
        daftar_model = ["gemini-3.5-flash-lite", "gemini-3-flash", "gemini-2.5-flash-lite"]
    error_terakhir = None

    for nama_model in daftar_model:
        for _ in range(2):
            try:
                return client.models.generate_content(
                    model=nama_model,
                    contents=contents,
                    config=config,
                )
            except Exception as err:
                error_terakhir = err
                pesan = str(err)
                if "503" in pesan or "UNAVAILABLE" in pesan or "overloaded" in pesan.lower():
                    time.sleep(2)
                    continue
                break
    raise error_terakhir


# ==========================================
# FUNGSI EKSTRAKSI & BANTUAN DASAR
# ==========================================
def ekstrak_teks_dari_file(uploaded_file) -> str:
    nama = uploaded_file.name.lower()
    if nama.endswith((".txt", ".md")):
        return uploaded_file.getvalue().decode("utf-8", errors="ignore")

    if nama.endswith(".docx"):
        from docx import Document

        doc = Document(uploaded_file)
        baris = []
        for p in doc.paragraphs:
            teks = p.text.strip()
            if not teks:
                continue
            if p.style and p.style.name.startswith("Heading"):
                baris.append(f"\n## {teks}")
            else:
                baris.append(teks)
        return "\n".join(baris)

    if nama.endswith(".pdf"):
        import pdfplumber

        halaman_teks = []
        with pdfplumber.open(uploaded_file) as pdf:
            for page in pdf.pages:
                t = page.extract_text()
                if t:
                    halaman_teks.append(t)
        return "\n\n".join(halaman_teks)

    return ""


def pilih_ikon_otomatis(teks: str) -> str:
    t = teks.lower()
    if any(k in t for k in ["perpres", "peraturan", "pasal", "hukum", "undang", "lkpp"]):
        return "timbangan"
    if any(k in t for k in ["anggaran", "rupiah", "rp", "juta", "miliar", "harga", "biaya", "jaminan"]):
        return "koin"
    if any(k in t for k in ["tender", "lelang", "pokja", "sanggah", "pemilihan", "e-purchasing"]):
        return "palu_lelang"
    if any(k in t for k in ["kontrak", "perjanjian", "spesifikasi", "kak"]):
        return "kontrak"
    if any(k in t for k in ["larangan", "sanksi", "pengawas", "inspektorat", "waspada"]):
        return "perisai_aturan"
    if any(k in t for k in ["ppk", "kpa", "pa", "tim", "swakelola", "pelaku", "agen"]):
        return "orang_diskusi"
    if any(k in t for k in ["metode", "pilihan", "cabang", "alternatif"]):
        return "jalan_bercabang"
    if any(k in t for k in ["perencanaan", "evaluasi", "analisis", "cek"]):
        return "kaca_pembesar"
    return "dokumen"


def deteksi_tata_letak(judul: str, poin: list[str]) -> str:
    gabungan = f"{judul} {' '.join(poin)}".lower()
    if any(k in gabungan for k in ["siklus", "daur", "berkelanjutan"]):
        return "siklus"
    if any(k in gabungan for k in ["tahap", "langkah", "alur", "proses", "mulai dari"]):
        return "alur"
    if any(k in gabungan for k in ["batas nilai", "kategori", "jenis", "≤", "rp"]):
        return "baris"
    if any(k in gabungan for k in ["perbandingan", "perbedaan", "vs", "jembatan"]):
        return "jembatan"
    return "checklist"


def estimasi_durasi(narasi: str) -> float:
    jumlah_kata = len(narasi.split())
    return round(max(6.0, (jumlah_kata * 0.44) + 1.8), 1)


def buat_timings_awal(poin_list: list[str], total_durasi_target: float | None = None) -> list[dict]:
    timings = []
    waktu = 0.0
    for p in poin_list:
        kalimat = p.strip()
        if not kalimat.endswith((".", "!", "?")):
            kalimat += "."
        dur = max(2.0, len(kalimat.split()) * 0.44)
        timings.append({
            "teks": kalimat,
            "mulai": round(waktu, 2),
            "selesai": round(waktu + dur, 2),
        })
        waktu += dur

    if total_durasi_target and waktu > 0 and timings:
        rasio = total_durasi_target / waktu
        for t in timings:
            t["mulai"] = round(t["mulai"] * rasio, 2)
            t["selesai"] = round(t["selesai"] * rasio, 2)
        timings[-1]["selesai"] = round(total_durasi_target, 2)

    return timings


# ==========================================
# KONVERTER MODE MANUAL (TANPA API KEY)
# ==========================================
def konversi_teks_ke_kerangka(
    teks_mentah: str,
    brand: str,
    tagline: str,
    suara: str,
    tampilkan_logo: bool,
    tampilkan_subtitle: bool,
) -> dict:
    baris_list = [b.strip() for b in teks_mentah.splitlines() if b.strip()]
    if not baris_list:
        return {}

    judul_utama = baris_list[0].lstrip("#").strip().upper()
    sisa_baris = baris_list[1:]

    blok_adegan = []
    judul_saat_ini = ""
    poin_saat_ini = []

    for b in sisa_baris:
        is_heading = (
            b.startswith("#")
            or (b.isupper() and len(b) > 4 and not b.startswith(("-", "•", "*")))
            or re.match(r"^(\d+[\.\)]\s+[A-Z]|BAGIAN\s+\d+|BAB\s+\d+)", b)
        )
        if is_heading:
            if judul_saat_ini or poin_saat_ini:
                blok_adegan.append((judul_saat_ini or "PEMBAHASAN", poin_saat_ini))
            judul_saat_ini = re.sub(r"^[#\d\.\)\s]+", "", b).strip().upper()
            poin_saat_ini = []
        else:
            bersih = re.sub(r"^[-•*\d\.\)]+\s*", "", b).strip()
            if len(bersih) > 190 and ". " in bersih:
                pecahan = [k.strip() for k in bersih.split(". ") if k.strip()]
                poin_saat_ini.extend(pecahan)
            else:
                poin_saat_ini.append(bersih)

    if judul_saat_ini or poin_saat_ini:
        blok_adegan.append((judul_saat_ini or "PEMBAHASAN", poin_saat_ini))

    if len(blok_adegan) == 1 and len(blok_adegan[0][1]) > 5:
        semua_poin = blok_adegan[0][1]
        blok_adegan = []
        for i in range(0, len(semua_poin), 4):
            potongan = semua_poin[i : i + 4]
            blok_adegan.append((f"BAGIAN {len(blok_adegan) + 1}: {potongan[0][:36].upper()}", potongan))

    narasi_cover = f"Halo {brand}! Kali ini kita akan membahas {judul_utama}. Yuk simak penjelasan ringkasnya!"
    scenes = []
    urutan_cerita = ["pencarian", "urgensi", "definisi", "alur_pbj", "perbandingan"]

    for idx, (j_scene, p_list) in enumerate(blok_adegan, start=1):
        poin_bersih = p_list[:5] if p_list else [j_scene.capitalize()]
        timings = buat_timings_awal(poin_bersih)
        narasi = " ".join([t["teks"] for t in timings])
        durasi = round((timings[-1]["selesai"] if timings else 8.0) + 0.6, 1)

        elemen = []
        for p_idx, p_teks in enumerate(poin_bersih[:4]):
            kata_awal = " ".join(p_teks.split()[:3]).upper()
            detik_muncul = timings[p_idx]["mulai"] if p_idx < len(timings) else round(p_idx * 3.0, 1)
            elemen.append({
                "ikon": pilih_ikon_otomatis(p_teks),
                "label": kata_awal,
                "detik": round(max(0.1, detik_muncul), 1),
            })

        scenes.append({
            "id": f"scene-{idx}",
            "judul": j_scene,
            "tataLetak": deteksi_tata_letak(j_scene, poin_bersih),
            "tipeCerita": urutan_cerita[(idx - 1) % len(urutan_cerita)],
            "kutipan": poin_bersih[0],
            "promptIlustrasi": f"Conceptual flat vector illustration about {j_scene.lower()}, clean business scene",
            "elemen": elemen,
            "poin": poin_bersih,
            "narasi": narasi,
            "durasiDetik": durasi,
            "timings": timings,
        })

    narasi_outro = f"Terima kasih telah menyimak bersama {brand}. {tagline}. Sampai jumpa di pembahasan berikutnya!"
    return {
        "fps": 30,
        "brand": brand,
        "tagline": tagline,
        "tampilkanLogo": tampilkan_logo,
        "tampilkanSubtitle": tampilkan_subtitle,
        "suara": suara,
        "cover": {
            "judul": judul_utama,
            "subjudul": tagline,
            "promptIlustrasi": f"Editorial cover flat vector illustration representing {judul_utama.lower()}",
            "narasi": narasi_cover,
            "durasiDetik": estimasi_durasi(narasi_cover),
            "timings": buat_timings_awal([
                f"Halo {brand}!",
                f"Kali ini kita akan membahas {judul_utama}.",
                "Yuk simak penjelasan ringkasnya!",
            ]),
        },
        "scenes": scenes,
        "outro": {
            "judul": f"TERIMA KASIH — {brand.upper()}",
            "pesan": f"{tagline}. Simpan & bagikan panduan ringkas ini!",
            "narasi": narasi_outro,
            "durasiDetik": estimasi_durasi(narasi_outro),
            "timings": buat_timings_awal([
                f"Terima kasih telah menyimak bersama {brand}.",
                tagline,
                "Sampai jumpa di pembahasan berikutnya!",
            ]),
        },
    }


# ==========================================
# KONVERTER & PERANGKUM OTOMATIS GEMINI AI
# ==========================================
def rangkum_dengan_gemini(
    api_key: str,
    teks_mentah: str,
    jumlah_adegan: int,
    brand: str,
    tagline: str,
    suara: str,
    tampilkan_logo: bool,
    tampilkan_subtitle: bool,
) -> dict:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key.strip())

    prompt_sistem = f"""
Anda adalah penulis naskah video edukasi profesional untuk kanal "{brand}" dengan tagline "{tagline}".
Tugas Anda adalah merangkum artikel atau dokumen regulasi berikut menjadi kerangka video terstruktur dalam format JSON valid.

ATURAN PENYUSUNAN:
1. Buat tepat sekitar {jumlah_adegan} adegan inti (`scenes`) yang padat, jelas, dan runtut (mulai dari pancingan masalah -> dasar aturan -> penjelasan inti -> perbandingan/contoh -> kesimpulan).
2. Gaya Bahasa `narasi` (Voice-Over Ekspresif ala Host Edukasi):
   - Tulis `narasi` dengan gaya host video edukasi Indonesia yang hidup, komunikatif, dan mengalir alami (gunakan kalimat pancingan, pertanyaan retoris singkat seperti "Pernah bingung nggak sih...?", kata transisi alami seperti "Nah,", "Tapi tunggu dulu,", "Penting dicatat nih,", serta tanda baca `,`, `—`, `!`, `?` untuk mengatur intonasi).
   - EJAAN FONETIK KHUSUS DI KOLOM `narasi`: Agar mesin Text-to-Speech tidak salah melafalkan singkatan/kode teknis, tuliskan pelafalannya secara jelas di `narasi` (contoh: "K/L/PD" tulis "K-L-P-D", "SPPBJ" tulis "S-P-P-B-J", "BAST" tulis "B-A-S-T", "V6" tulis "versi enam", "Rp200 juta" tulis "dua ratus juta rupiah"). Sementara pada kolom `poin` dan `judul` di layar, tetap gunakan penulisan resmi yang ringkas.
3. Untuk setiap adegan:
   - `judul`: huruf kapital singkat & tegas (maksimal 65 karakter).
   - `tataLetak`: pilih salah satu dari {PILIHAN_TATA_LETAK} (untuk Template 4 Explainer).
   - `tipeCerita`: pilih salah satu dari {PILIHAN_TIPE_CERITA} (untuk Template 6 Storytelling).
   - `kutipan`: kalimat highlight inti 1 baris untuk kotak kutipan di Template 6.
   - `poin`: array berisi 3 sampai 4 poin ringkas di layar (masing-masing maksimal 125 karakter).
   - `elemen`: array berisi 3 sampai 4 objek `{{"ikon": "...", "label": "2-3 KATA KAPITAL"}}` dengan `ikon` dipilih dari {PILIHAN_IKON}.
   - `promptIlustrasi`: deskripsi visual dalam Bahasa Inggris (15-25 kata) untuk membuat ilustrasi adegan tersebut (untuk Template T3, T5, dan T6). Jangan masukkan perintah teks/tulisan di dalam gambar.
4. Pada `cover`, buat `judul` utama (kapital), `subjudul` (ringkasan topik 1 kalimat, jangan sama persis dengan tagline), `narasi` pembuka yang antusias, dan `promptIlustrasi` sampul dalam Bahasa Inggris.
5. Pada `outro`, buat `judul`, `pesan` ajakan simpan/bagikan, dan `narasi` penutup yang hangat.

KELUARKAN HANYA JSON MURNI DENGAN STRUKTUR PERSIS SEPERTI INI:
{{
  "cover": {{
    "judul": "...",
    "subjudul": "...",
    "narasi": "...",
    "promptIlustrasi": "..."
  }},
  "scenes": [
    {{
      "judul": "...",
      "tataLetak": "checklist",
      "tipeCerita": "pencarian",
      "kutipan": "...",
      "poin": ["...", "..."],
      "narasi": "...",
      "promptIlustrasi": "...",
      "elemen": [
        {{"ikon": "dokumen", "label": "..."}}
      ]
    }}
  ],
  "outro": {{
    "judul": "...",
    "pesan": "...",
    "narasi": "..."
  }}
}}
"""

    respons = panggil_gemini_tahan_503(
        client,
        contents=[prompt_sistem, f"NASKAH ARTIKEL SUMBER:\n\n{teks_mentah[:45000]}"],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.45,
        ),
    )

    hasil_ai = json.loads(respons.text)

    cover_ai = hasil_ai.get("cover", {})
    narasi_cov = cover_ai.get("narasi") or f"Halo {brand}! {tagline}."
    cov_kalimat = [k.strip() for k in re.split(r"(?<=[.!?])\s+", narasi_cov) if k.strip()]
    timings_cov = buat_timings_awal(cov_kalimat or [narasi_cov])

    scenes_final = []
    urutan_cerita = ["pencarian", "urgensi", "definisi", "alur_pbj", "perbandingan"]

    for idx, sc in enumerate(hasil_ai.get("scenes", []), start=1):
        poin_list = [str(p).strip() for p in sc.get("poin", []) if str(p).strip()][:5]
        if not poin_list:
            poin_list = [sc.get("judul", f"Bagian {idx}")]

        narasi_sc = sc.get("narasi") or ". ".join(poin_list) + "."
        kalimat_narasi = [k.strip() for k in re.split(r"(?<=[.!?])\s+", narasi_sc) if k.strip()]
        timings_sc = buat_timings_awal(kalimat_narasi or poin_list)
        durasi_sc = round((timings_sc[-1]["selesai"] if timings_sc else 10.0) + 0.6, 1)

        elemen_raw = sc.get("elemen", [])[:4]
        elemen_final = []
        for e_idx, el in enumerate(elemen_raw):
            ikon_valid = el.get("ikon") if el.get("ikon") in PILIHAN_IKON else pilih_ikon_otomatis(str(el.get("label", "")))
            detik_m = timings_sc[e_idx]["mulai"] if e_idx < len(timings_sc) else round(e_idx * 2.8, 1)
            elemen_final.append({
                "ikon": ikon_valid,
                "label": str(el.get("label", f"POIN {e_idx + 1}")).upper()[:28],
                "detik": round(max(0.1, detik_m), 1),
            })

        tl = sc.get("tataLetak") if sc.get("tataLetak") in PILIHAN_TATA_LETAK else deteksi_tata_letak(sc.get("judul", ""), poin_list)
        tc = sc.get("tipeCerita") if sc.get("tipeCerita") in PILIHAN_TIPE_CERITA else urutan_cerita[(idx - 1) % len(urutan_cerita)]

        scene_obj = {
            "id": f"scene-{idx}",
            "judul": str(sc.get("judul", f"BAGIAN {idx}")).upper(),
            "tataLetak": tl,
            "tipeCerita": tc,
            "promptIlustrasi": sc.get("promptIlustrasi", f"Flat vector illustration about {sc.get('judul', '')}"),
            "elemen": elemen_final,
            "poin": poin_list,
            "narasi": narasi_sc,
            "durasiDetik": durasi_sc,
            "timings": timings_sc,
        }
        if sc.get("kutipan"):
            scene_obj["kutipan"] = str(sc["kutipan"]).strip()

        scenes_final.append(scene_obj)

    outro_ai = hasil_ai.get("outro", {})
    narasi_out = outro_ai.get("narasi") or f"Terima kasih telah menyimak bersama {brand}. {tagline}."
    out_kalimat = [k.strip() for k in re.split(r"(?<=[.!?])\s+", narasi_out) if k.strip()]
    timings_out = buat_timings_awal(out_kalimat or [narasi_out])

    return {
        "fps": 30,
        "brand": brand,
        "tagline": tagline,
        "tampilkanLogo": tampilkan_logo,
        "tampilkanSubtitle": tampilkan_subtitle,
        "suara": suara,
        "cover": {
            "judul": str(cover_ai.get("judul", "MATERI EDUKASI")).upper(),
            "subjudul": str(cover_ai.get("subjudul", "Panduan Ringkas & Praktis")),
            "promptIlustrasi": cover_ai.get("promptIlustrasi", "Clean editorial flat vector cover illustration"),
            "narasi": narasi_cov,
            "durasiDetik": round((timings_cov[-1]["selesai"] if timings_cov else 8.0) + 0.6, 1),
            "timings": timings_cov,
        },
        "scenes": scenes_final,
        "outro": {
            "judul": str(outro_ai.get("judul", f"TERIMA KASIH — {brand.upper()}")).upper(),
            "pesan": str(outro_ai.get("pesan", f"{tagline}. Simpan & bagikan panduan ringkas ini!")),
            "narasi": narasi_out,
            "durasiDetik": round((timings_out[-1]["selesai"] if timings_out else 8.0) + 0.6, 1),
            "timings": timings_out,
        },
    }


# ==========================================
# GENERATOR SUARA EKSPRESIF (GEMINI TTS + FFMPEG)
# ==========================================
def ukur_durasi_mp3(path_mp3: Path, teks_cadangan: str) -> float:
    try:
        hasil = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(path_mp3),
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        return round(float(hasil.stdout.strip()), 2)
    except Exception:
        return estimasi_durasi(teks_cadangan)


def sintesis_satu_audio_gemini(
    client,
    teks_narasi: str,
    arahan_gaya_suara: str,
    voice_name: str,
    path_mp3_output: Path,
) -> float:
    from google.genai import types

    FOLDER_AUDIO_PUBLIC.mkdir(parents=True, exist_ok=True)
    prompt_tts = f"{arahan_gaya_suara}\n\nNaskah:\n{teks_narasi.strip()}"

    respons = panggil_gemini_tahan_503(
        client,
        contents=prompt_tts,
        config=types.GenerateContentConfig(
            response_modalities=["AUDIO"],
            speech_config=types.SpeechConfig(
                voice_config=types.VoiceConfig(
                    prebuilt_voice_config=types.PrebuiltVoiceConfig(
                        voice_name=voice_name
                    )
                )
            ),
        ),
        daftar_model=["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"],
    )

    audio_bytes = None
    for cand in respons.candidates or []:
        for part in cand.content.parts or []:
            if part.inline_data and part.inline_data.data:
                audio_bytes = part.inline_data.data
                break
        if audio_bytes:
            break

    if not audio_bytes:
        raise RuntimeError("Model Gemini TTS tidak mengembalikan data audio.")

    is_wav = audio_bytes[:4] == b"RIFF"
    suffix_tmp = ".wav" if is_wav else ".pcm"

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix_tmp) as tmp_f:
        tmp_f.write(audio_bytes)
        path_tmp = Path(tmp_f.name)

    try:
        if is_wav:
            cmd = [
                "ffmpeg",
                "-y",
                "-i",
                str(path_tmp),
                "-ar",
                "44100",
                "-ac",
                "2",
                "-b:a",
                "192k",
                str(path_mp3_output),
            ]
        else:
            # Gemini TTS mengembalikan raw PCM 24kHz 16-bit mono
            cmd = [
                "ffmpeg",
                "-y",
                "-f",
                "s16le",
                "-ar",
                "24000",
                "-ac",
                "1",
                "-i",
                str(path_tmp),
                "-ar",
                "44100",
                "-ac",
                "2",
                "-b:a",
                "192k",
                str(path_mp3_output),
            ]
        subprocess.run(cmd, capture_output=True, text=True, check=True)
    finally:
        if path_tmp.exists():
            path_tmp.unlink()

    return ukur_durasi_mp3(path_mp3_output, teks_narasi)


def generate_semua_suara_gemini(
    api_key: str,
    kerangka: dict,
    voice_name: str,
    arahan_gaya_suara: str,
) -> dict:
    from google import genai

    client = genai.Client(api_key=api_key.strip())

    # 1. Cover
    narasi_cov = kerangka["cover"].get("narasi", "")
    if narasi_cov.strip():
        dur_cov = sintesis_satu_audio_gemini(
            client, narasi_cov, arahan_gaya_suara, voice_name, FOLDER_AUDIO_PUBLIC / "cover.mp3"
        )
        kerangka["cover"]["durasiDetik"] = round(dur_cov + 0.5, 1)
        kal_cov = [k.strip() for k in re.split(r"(?<=[.!?])\s+", narasi_cov) if k.strip()]
        kerangka["cover"]["timings"] = buat_timings_awal(kal_cov or [narasi_cov], dur_cov)

    # 2. Setiap Scene
    for sc in kerangka.get("scenes", []):
        narasi_sc = sc.get("narasi", "")
        if narasi_sc.strip():
            dur_sc = sintesis_satu_audio_gemini(
                client, narasi_sc, arahan_gaya_suara, voice_name, FOLDER_AUDIO_PUBLIC / f"{sc['id']}.mp3"
            )
            sc["durasiDetik"] = round(dur_sc + 0.5, 1)
            kal_sc = [k.strip() for k in re.split(r"(?<=[.!?])\s+", narasi_sc) if k.strip()]
            sc["timings"] = buat_timings_awal(kal_sc or sc.get("poin", [narasi_sc]), dur_sc)

    # 3. Outro
    narasi_out = kerangka["outro"].get("narasi", "")
    if narasi_out.strip():
        dur_out = sintesis_satu_audio_gemini(
            client, narasi_out, arahan_gaya_suara, voice_name, FOLDER_AUDIO_PUBLIC / "outro.mp3"
        )
        kerangka["outro"]["durasiDetik"] = round(dur_out + 0.5, 1)
        kal_out = [k.strip() for k in re.split(r"(?<=[.!?])\s+", narasi_out) if k.strip()]
        kerangka["outro"]["timings"] = buat_timings_awal(kal_out or [narasi_out], dur_out)

    simpan_ke_artikel_json(kerangka)
    return kerangka


# ==========================================
# GENERATOR ILUSTRASI AI (UNTUK T3 - T6)
# ==========================================
def buat_ilustrasi_ai(api_key: str, prompt_dasar: str, arahan_gaya: str, nama_file_output: str) -> str:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key.strip())
    FOLDER_GAMBAR_PUBLIC.mkdir(parents=True, exist_ok=True)
    prompt_lengkap = f"{prompt_dasar.strip()}. Visual style: {arahan_gaya}"

    # 1. Coba model gambar raster terlebih dahulu (berjalan jika akun billing aktif)
    try:
        path_png = FOLDER_GAMBAR_PUBLIC / nama_file_output
        hasil = client.models.generate_images(
            model="imagen-3.0-generate-002",
            prompt=prompt_lengkap,
            config=types.GenerateImagesConfig(
                number_of_images=1,
                output_mime_type="image/png",
                aspect_ratio="16:9",
            ),
        )
        if hasil.generated_images:
            image_bytes = hasil.generated_images[0].image.image_bytes
            img = Image.open(io.BytesIO(image_bytes))
            img.save(path_png, format="PNG")
            return f"images/{nama_file_output}"
    except Exception:
        pass

    # 2. Fallback Free Tier: Buat ilustrasi Flat-Vector SVG via Gemini teks
    nama_svg = Path(nama_file_output).with_suffix(".svg").name
    path_svg = FOLDER_GAMBAR_PUBLIC / nama_svg

    prompt_svg = f"""
Buatkan kode SVG ilustrasi vektor flat modern berukuran viewBox="0 0 1280 720" untuk topik berikut:
"{prompt_dasar.strip()}"

ATURAN DESAIN WAJIB:
1. Gaya visual: {arahan_gaya}
2. Gunakan latar belakang #F8F8F6 dan elemen geometris rapi dengan warna utama #1B2A4A (navy), #3D8B8B (teal), dan aksen #C9A961 (champagne gold).
3. Gambarkan objek konseptual yang jelas dan terpusat (misal: dokumen kontrak, palu lelang, timbangan hukum, diagram alur, gedung instansi, atau ilustrasi orang berdiskusi dalam bentuk vektor minimalis).
4. JANGAN masukkan elemen <text> atau tulisan huruf/angka apa pun di dalam SVG.
5. Keluarkan HANYA kode XML <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">...</svg> murni tanpa tanda ```xml atau penjelasan apa pun.
"""

    respons_svg = panggil_gemini_tahan_503(
        client,
        contents=prompt_svg,
        config=types.GenerateContentConfig(temperature=0.3),
    )

    teks_svg = respons_svg.text.strip()
    teks_svg = re.sub(r"^```[a-zA-Z]*\s*", "", teks_svg)
    teks_svg = re.sub(r"\s*```$", "", teks_svg).strip()

    match_svg = re.search(r"(<svg[\s\S]*?</svg>)", teks_svg, re.IGNORECASE)
    if not match_svg:
        raise RuntimeError("Gagal menyusun kode ilustrasi vektor SVG dari respons AI.")

    svg_bersih = match_svg.group(1)
    if "xmlns=" not in svg_bersih:
        svg_bersih = svg_bersih.replace("<svg", '<svg xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)"', 1)

    with open(path_svg, "w", encoding="utf-8") as f:
        f.write(svg_bersih)

    return f"images/{nama_svg}"


def muat_artikel_eksisting() -> dict:
    if PATH_ARTIKEL_JSON.exists():
        with open(PATH_ARTIKEL_JSON, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}


def simpan_ke_artikel_json(data_kerangka: dict):
    PATH_ARTIKEL_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(PATH_ARTIKEL_JSON, "w", encoding="utf-8") as f:
        json.dump(data_kerangka, f, indent=2, ensure_ascii=False)


# ==========================================
# ANTARMUKA PENGGUNA STREAMLIT
# ==========================================
if "kerangka" not in st.session_state:
    st.session_state.kerangka = muat_artikel_eksisting()
if "versi_kerangka" not in st.session_state:
    st.session_state.versi_kerangka = 0
if "file_terakhir" not in st.session_state:
    st.session_state.file_terakhir = ""

st.title("🎬 Studio Kerangka, Suara Ekspresif & Ilustrasi Video")
st.caption("Unggah artikel → Rangkum gaya host edukasi → Buat suara ekspresif & ilustrasi T3–T6 → Sinkron ke `src/artikel.json`.")

with st.sidebar:
    st.header("🔑 Koneksi Google AI Studio")
    api_key_input = st.text_input(
        "Gemini API Key",
        value=os.environ.get("GEMINI_API_KEY", ""),
        type="password",
        help="Ambil API Key dari aistudio.google.com",
    )
    gaya_pilihan = st.selectbox("Gaya Ilustrasi (T3–T6)", list(GAYA_VISUAL_PRESET.keys()))
    arahan_gaya_aktif = GAYA_VISUAL_PRESET[gaya_pilihan]

    st.divider()
    st.header("🎙️ Pengaturan Suara Narator")
    mesin_suara = st.radio("Mesin Suara", PILIHAN_MESIN_SUARA, index=0)

    data_awal = st.session_state.kerangka
    if mesin_suara.startswith("Gemini"):
        label_suara_gemini = st.selectbox("Karakter Suara Gemini", list(PILIHAN_SUARA_GEMINI.keys()))
        voice_gemini_aktif = PILIHAN_SUARA_GEMINI[label_suara_gemini]
        gaya_bicara_pilihan = st.selectbox("Gaya Intonasi Bicara", list(GAYA_BICARA_PRESET.keys()))
        arahan_bicara_aktif = GAYA_BICARA_PRESET[gaya_bicara_pilihan]
        suara_input = data_awal.get("suara", "id-ID-GadisNeural")
    else:
        suara_input = st.selectbox(
            "Suara Edge-TTS",
            PILIHAN_SUARA_EDGE,
            index=PILIHAN_SUARA_EDGE.index(data_awal.get("suara", "id-ID-GadisNeural"))
            if data_awal.get("suara") in PILIHAN_SUARA_EDGE
            else 0,
        )

    st.divider()
    st.header("⚙️ Identitas Kanal")
    brand_input = st.text_input("Brand / Kanal", value=data_awal.get("brand", "Sobat Pengadaan"))
    tagline_input = st.text_input("Tagline", value=data_awal.get("tagline", "Memahami Aturan, Memudahkan Pengadaan"))
    logo_input = st.checkbox("Tampilkan Logo", value=bool(data_awal.get("tampilkanLogo", True)))
    sub_input = st.checkbox("Tampilkan Subtitle Dinamis", value=bool(data_awal.get("tampilkanSubtitle", True)))

    st.divider()
    st.subheader("🚀 Pemrosesan Lanjutan")
    if st.button("🎙️ 1. Generate Suara & Timing", type="primary", use_container_width=True):
        if not st.session_state.kerangka:
            st.warning("Kerangka video masih kosong.")
        elif mesin_suara.startswith("Gemini"):
            if not api_key_input.strip():
                st.error("Masukkan **Gemini API Key** di atas, atau pilih **Edge-TTS Standar (Offline)**.")
            else:
                try:
                    with st.spinner(f"Membuat narasi ekspresif ({voice_gemini_aktif}) & menyelaraskan timing..."):
                        kerangka_updated = generate_semua_suara_gemini(
                            api_key=api_key_input,
                            kerangka=st.session_state.kerangka,
                            voice_name=voice_gemini_aktif,
                            arahan_gaya_suara=arahan_bicara_aktif,
                        )
                    st.session_state.kerangka = kerangka_updated
                    st.session_state.versi_kerangka += 1
                    st.success("✅ Audio Gemini TTS ekspresif (.mp3 44.1kHz) & timing berhasil diperbarui!")
                    st.rerun()
                except Exception as err_tts:
                    st.warning(f"Gemini TTS gagal ({err_tts}). Beralih otomatis ke cadangan `npm run suara`...")
                    hasil = subprocess.run("npm run suara", shell=True, capture_output=True, text=True)
                    if hasil.returncode == 0:
                        st.session_state.kerangka = muat_artikel_eksisting()
                        st.session_state.versi_kerangka += 1
                        st.success("✅ Berhasil menggunakan cadangan Edge-TTS!")
                        st.rerun()
                    else:
                        st.error(f"Gagal menjalankan cadangan TTS:\n{hasil.stderr or hasil.stdout}")
        else:
            with st.spinner("Menjalankan generator suara Edge-TTS..."):
                simpan_ke_artikel_json(st.session_state.kerangka)
                hasil = subprocess.run("npm run suara", shell=True, capture_output=True, text=True)
                if hasil.returncode == 0:
                    st.session_state.kerangka = muat_artikel_eksisting()
                    st.session_state.versi_kerangka += 1
                    st.success("✅ Audio Edge-TTS & timing berhasil diperbarui!")
                    st.rerun()
                else:
                    st.error(f"Gagal menjalankan `npm run suara`:\n{hasil.stderr or hasil.stdout}")

    if st.button("🖥️ 2. Buka Remotion Studio", use_container_width=True):
        subprocess.Popen("npm start", shell=True)
        st.info("Remotion Studio sedang dijalankan (port 3000/3001).")

tab_upload, tab_editor, tab_ilustrasi, tab_json = st.tabs([
    "1️⃣ Upload & Rangkum Artikel",
    "2️⃣ Edit Kerangka Adegan",
    "3️⃣ Generate Ilustrasi (T3–T6)",
    "4️⃣ Pratinjau & Unduh JSON",
])

# ==========================================
# TAB 1: UPLOAD & RANGKUM ARTIKEL
# ==========================================
with tab_upload:
    col_file, col_teks = st.columns([1, 1.3])
    with col_file:
        file_artikel = st.file_uploader(
            "Unggah File Artikel / Regulasi (.txt, .md, .docx, .pdf)",
            type=["txt", "md", "docx", "pdf"],
        )
        if file_artikel is not None:
            identitas_file = f"{file_artikel.name}_{file_artikel.size}"
            if st.session_state.file_terakhir != identitas_file:
                teks_ekstrak = ekstrak_teks_dari_file(file_artikel)
                if teks_ekstrak:
                    st.session_state["teks_artikel_mentah"] = teks_ekstrak
                    st.session_state.file_terakhir = identitas_file
                    st.rerun()
            st.success(f"File aktif: `{file_artikel.name}` ({len(st.session_state.get('teks_artikel_mentah', '').split())} kata).")

        target_adegan = st.slider("Target Jumlah Adegan Isi (Mode AI)", min_value=3, max_value=14, value=6)

    with col_teks:
        teks_area = st.text_area(
            "Teks Artikel Mentah",
            value=st.session_state.get("teks_artikel_mentah", ""),
            height=300,
            key=f"area_mentah_{st.session_state.file_terakhir}",
            placeholder="Unggah file atau tempelkan naskah artikel / pasal peraturan di sini...",
        )

    col_btn1, col_btn2 = st.columns(2)
    with col_btn1:
        if st.button("✨ Rangkum Gaya Host Ekspresif (Gemini AI)", type="primary", use_container_width=True):
            if not teks_area.strip():
                st.warning("Silakan unggah file atau tempelkan teks terlebih dahulu.")
            elif not api_key_input.strip():
                st.error("Masukkan **Gemini API Key** di sidebar kiri untuk menggunakan fitur perangkum AI.")
            else:
                try:
                    with st.spinner("Gemini AI sedang menyusun naskah gaya host ekspresif, ikon T4, dan prompt ilustrasi T3–T6..."):
                        kerangka_ai = rangkum_dengan_gemini(
                            api_key=api_key_input,
                            teks_mentah=teks_area,
                            jumlah_adegan=target_adegan,
                            brand=brand_input,
                            tagline=tagline_input,
                            suara=suara_input,
                            tampilkan_logo=logo_input,
                            tampilkan_subtitle=sub_input,
                        )
                    st.session_state.kerangka = kerangka_ai
                    simpan_ke_artikel_json(kerangka_ai)
                    st.session_state.versi_kerangka += 1
                    st.session_state["notif_konversi"] = (
                        f"✅ Berhasil menyusun {len(kerangka_ai['scenes'])} adegan dengan narasi ekspresif! "
                        "Lanjutkan ke **Tab 2/3** atau klik **1. Generate Suara & Timing** di sidebar."
                    )
                    st.rerun()
                except Exception as e:
                    st.error(f"Gagal memproses dengan Gemini AI: {e}")

    with col_btn2:
        if st.button("📋 Konversi Langsung Tanpa AI (Mode Cepat)", use_container_width=True):
            if not teks_area.strip():
                st.warning("Silakan unggah file atau tempelkan teks terlebih dahulu.")
            else:
                kerangka_baru = konversi_teks_ke_kerangka(
                    teks_area,
                    brand=brand_input,
                    tagline=tagline_input,
                    suara=suara_input,
                    tampilkan_logo=logo_input,
                    tampilkan_subtitle=sub_input,
                )
                st.session_state.kerangka = kerangka_baru
                simpan_ke_artikel_json(kerangka_baru)
                st.session_state.versi_kerangka += 1
                st.session_state["notif_konversi"] = f"✅ Kerangka berhasil dibuat ({len(kerangka_baru['scenes'])} adegan) dan disimpan ke `src/artikel.json`!"
                st.rerun()

    if st.session_state.get("notif_konversi"):
        st.success(st.session_state["notif_konversi"])

# ==========================================
# TAB 2: EDITOR KERANGKA INTERAKTIF
# ==========================================
with tab_editor:
    v = st.session_state.versi_kerangka
    kerangka = st.session_state.kerangka
    if not kerangka:
        st.info("Belum ada data kerangka. Unggah artikel pada Tab 1 terlebih dahulu.")
    else:
        st.info(f"📌 Artikel aktif: **{kerangka.get('cover', {}).get('judul', '')}** ({len(kerangka.get('scenes', []))} adegan)")
        kerangka["brand"] = brand_input
        kerangka["tagline"] = tagline_input
        kerangka["suara"] = suara_input
        kerangka["tampilkanLogo"] = logo_input
        kerangka["tampilkanSubtitle"] = sub_input

        with st.expander("🟦 Adegan Cover (Pembuka)", expanded=True):
            c1, c2 = st.columns([2, 1])
            with c1:
                kerangka["cover"]["judul"] = st.text_input("Judul Cover", value=kerangka["cover"].get("judul", ""), key=f"cov_j_{v}")
                kerangka["cover"]["subjudul"] = st.text_input("Subjudul Cover", value=kerangka["cover"].get("subjudul", ""), key=f"cov_sub_{v}")
            with c2:
                kerangka["cover"]["durasiDetik"] = st.number_input(
                    "Durasi Cover (detik)",
                    min_value=2.0,
                    max_value=60.0,
                    value=float(kerangka["cover"].get("durasiDetik", 10.0)),
                    step=0.5,
                    key=f"cov_dur_{v}",
                )
            kerangka["cover"]["narasi"] = st.text_area(
                "Narasi Cover (Dibaca TTS)",
                value=kerangka["cover"].get("narasi", ""),
                height=80,
                key=f"cov_nar_{v}",
            )

        st.subheader(f"🎞️ Daftar Adegan Isi ({len(kerangka.get('scenes', []))} Adegan)")

        index_hapus = None
        for i, sc in enumerate(kerangka.get("scenes", [])):
            with st.expander(f"Adegan {i + 1} (`{sc['id']}`) — {sc.get('judul', '')}", expanded=(i == 0)):
                col_a, col_b, col_c, col_d = st.columns([2.2, 1, 1, 0.8])
                with col_a:
                    sc["judul"] = st.text_input("Judul Adegan", value=sc.get("judul", ""), key=f"j_{v}_{i}")
                with col_b:
                    idx_tl = PILIHAN_TATA_LETAK.index(sc.get("tataLetak", "checklist")) if sc.get("tataLetak") in PILIHAN_TATA_LETAK else 0
                    sc["tataLetak"] = st.selectbox("Tata Letak (T4)", PILIHAN_TATA_LETAK, index=idx_tl, key=f"tl_{v}_{i}")
                with col_c:
                    idx_tc = PILIHAN_TIPE_CERITA.index(sc.get("tipeCerita", "pencarian")) if sc.get("tipeCerita") in PILIHAN_TIPE_CERITA else 0
                    sc["tipeCerita"] = st.selectbox("Tipe Adegan (T6)", PILIHAN_TIPE_CERITA, index=idx_tc, key=f"tc_{v}_{i}")
                with col_d:
                    sc["durasiDetik"] = st.number_input(
                        "Durasi (dtk)",
                        min_value=2.0,
                        max_value=120.0,
                        value=float(sc.get("durasiDetik", 12.0)),
                        step=0.5,
                        key=f"dur_{v}_{i}",
                    )

                sc["kutipan"] = st.text_input(
                    "Kutipan Inti Adegan (T6)",
                    value=sc.get("kutipan", ""),
                    key=f"kut_{v}_{i}",
                )

                poin_teks = "\n".join(sc.get("poin", []))
                poin_baru = st.text_area(
                    "Poin Visual di Layar (1 baris = 1 poin)",
                    value=poin_teks,
                    height=105,
                    key=f"poin_{v}_{i}",
                )
                sc["poin"] = [p.strip() for p in poin_baru.splitlines() if p.strip()]

                sc["narasi"] = st.text_area(
                    "Narasi Suara (TTS — gunakan ejaan fonetik untuk singkatan)",
                    value=sc.get("narasi", ""),
                    height=95,
                    key=f"nar_{v}_{i}",
                )

                col_media, col_del = st.columns([3, 1])
                with col_media:
                    media_saat_ini = sc.get("gambar") or sc.get("video") or ""
                    media_baru = st.text_input(
                        "Path Gambar / Video (relatif dari `public/`)",
                        value=media_saat_ini,
                        key=f"med_{v}_{i}",
                    )
                    if media_baru.strip():
                        if media_baru.strip().lower().endswith(".mp4"):
                            sc["video"] = media_baru.strip()
                            sc.pop("gambar", None)
                        else:
                            sc["gambar"] = media_baru.strip()
                            sc.pop("video", None)
                with col_del:
                    st.write("")
                    st.write("")
                    if st.button("🗑️ Hapus Adegan", key=f"del_{v}_{i}"):
                        index_hapus = i

        if index_hapus is not None:
            kerangka["scenes"].pop(index_hapus)
            for idx_ulang, item in enumerate(kerangka["scenes"], start=1):
                item["id"] = f"scene-{idx_ulang}"
            simpan_ke_artikel_json(kerangka)
            st.session_state.versi_kerangka += 1
            st.rerun()

        if st.button("➕ Tambah Adegan Baru", key=f"add_sc_{v}"):
            nomor_baru = len(kerangka.get("scenes", [])) + 1
            kerangka.setdefault("scenes", []).append({
                "id": f"scene-{nomor_baru}",
                "judul": f"BAGIAN {nomor_baru}: JUDUL ADEGAN BARU",
                "tataLetak": "checklist",
                "tipeCerita": "definisi",
                "kutipan": "Ringkasan inti adegan ditampilkan di sini.",
                "promptIlustrasi": "Clean minimalist flat vector business illustration",
                "elemen": [{"ikon": "dokumen", "label": "POIN UTAMA", "detik": 0.1}],
                "poin": ["Tuliskan poin pertama di sini", "Tuliskan poin kedua di sini"],
                "narasi": "Tuliskan narasi yang akan dibacakan oleh suara latar di sini.",
                "durasiDetik": 10.0,
                "timings": buat_timings_awal(["Tuliskan poin pertama di sini", "Tuliskan poin kedua di sini"]),
            })
            simpan_ke_artikel_json(kerangka)
            st.session_state.versi_kerangka += 1
            st.rerun()

        with st.expander("🟩 Adegan Outro (Penutup)", expanded=False):
            o1, o2 = st.columns([2, 1])
            with o1:
                kerangka["outro"]["judul"] = st.text_input("Judul Outro", value=kerangka["outro"].get("judul", ""), key=f"out_j_{v}")
                kerangka["outro"]["pesan"] = st.text_input("Pesan Penutup", value=kerangka["outro"].get("pesan", ""), key=f"out_psn_{v}")
            with o2:
                kerangka["outro"]["durasiDetik"] = st.number_input(
                    "Durasi Outro (detik)",
                    min_value=2.0,
                    max_value=60.0,
                    value=float(kerangka["outro"].get("durasiDetik", 10.0)),
                    step=0.5,
                    key=f"out_dur_{v}",
                )
            kerangka["outro"]["narasi"] = st.text_area(
                "Narasi Outro",
                value=kerangka["outro"].get("narasi", ""),
                height=80,
                key=f"out_nar_{v}",
            )

        st.divider()
        col_simpan, col_dl = st.columns([2, 1])
        with col_simpan:
            if st.button("💾 Simpan Perubahan ke `src/artikel.json`", type="primary", use_container_width=True, key=f"save_ed_{v}"):
                simpan_ke_artikel_json(kerangka)
                st.success("✅ Tersimpan! File `src/artikel.json` sudah terbarui.")
        with col_dl:
            st.download_button(
                label="⬇️ Unduh File `artikel.json`",
                data=json.dumps(kerangka, indent=2, ensure_ascii=False),
                file_name="artikel.json",
                mime="application/json",
                use_container_width=True,
                key=f"dl_ed_{v}",
            )

# ==========================================
# TAB 3: GENERATE ILUSTRASI AI (T3 - T6)
# ==========================================
with tab_ilustrasi:
    v = st.session_state.versi_kerangka
    kerangka = st.session_state.kerangka
    if not kerangka:
        st.info("Belum ada data kerangka. Silakan buat kerangka di Tab 1 terlebih dahulu.")
    else:
        st.markdown(
            "Ilustrasi otomatis disimpan ke **`public/images/`** dan langsung ditautkan ke field `gambar` pada **`src/artikel.json`** "
            "untuk digunakan oleh **Template 3 (Visual)**, **Template 5 (Motion Graphic)**, dan **Template 6 (Storytelling)**."
        )

        if st.button("🎨 Generate Semua Ilustrasi (Cover + Seluruh Adegan)", type="primary"):
            if not api_key_input.strip():
                st.error("Masukkan **Gemini API Key** di sidebar kiri terlebih dahulu.")
            else:
                total_item = 1 + len(kerangka.get("scenes", []))
                progres = st.progress(0, text="Memulai pembuatan ilustrasi...")
                try:
                    prompt_cov = kerangka["cover"].get("promptIlustrasi") or f"Editorial cover illustration about {kerangka['cover'].get('judul', '')}"
                    path_cov = buat_ilustrasi_ai(api_key_input, prompt_cov, arahan_gaya_aktif, "cover.png")
                    kerangka["cover"]["gambar"] = path_cov
                    progres.progress(1 / total_item, text="Cover selesai dibuat...")

                    for idx, sc in enumerate(kerangka.get("scenes", []), start=1):
                        prompt_sc = sc.get("promptIlustrasi") or f"Flat vector illustration about {sc.get('judul', '')}"
                        nama_png = f"{sc['id']}.png"
                        path_sc = buat_ilustrasi_ai(api_key_input, prompt_sc, arahan_gaya_aktif, nama_png)
                        sc["gambar"] = path_sc
                        sc.pop("video", None)
                        progres.progress((idx + 1) / total_item, text=f"Ilustrasi {sc['id']} selesai...")

                    simpan_ke_artikel_json(kerangka)
                    st.session_state.versi_kerangka += 1
                    st.success("✅ Seluruh ilustrasi selesai dibuat dan tersimpan ke `src/artikel.json`!")
                    st.rerun()
                except Exception as err:
                    st.error(f"Terjadi kesalahan saat membuat ilustrasi: {err}")

        st.divider()

        st.subheader("🟦 Ilustrasi Cover")
        col_c1, col_c2 = st.columns([1.4, 1])
        with col_c1:
            kerangka["cover"]["promptIlustrasi"] = st.text_area(
                "Prompt Ilustrasi Cover (Bahasa Inggris)",
                value=kerangka["cover"].get("promptIlustrasi", f"Editorial flat vector illustration about {kerangka['cover'].get('judul', '')}"),
                height=85,
                key=f"pr_cov_{v}",
            )
            if st.button("🖼️ Buat / Ulangi Ilustrasi Cover", key=f"btn_img_cov_{v}"):
                if not api_key_input.strip():
                    st.error("Masukkan Gemini API Key di sidebar kiri.")
                else:
                    try:
                        with st.spinner("Membuat ilustrasi cover..."):
                            path_rel = buat_ilustrasi_ai(api_key_input, kerangka["cover"]["promptIlustrasi"], arahan_gaya_aktif, "cover.png")
                            kerangka["cover"]["gambar"] = path_rel
                            simpan_ke_artikel_json(kerangka)
                            st.session_state.versi_kerangka += 1
                            st.rerun()
                    except Exception as err:
                        st.error(f"Gagal membuat gambar cover: {err}")
        with col_c2:
            gbr_cov = kerangka["cover"].get("gambar", "")
            path_lokal_cov = Path("public") / gbr_cov if gbr_cov else None
            if path_lokal_cov and path_lokal_cov.exists():
                st.image(str(path_lokal_cov), caption=gbr_cov, use_container_width=True)
            else:
                st.info("Belum ada gambar cover.")

        st.divider()
        st.subheader("🎞️ Ilustrasi Per Adegan")

        for i, sc in enumerate(kerangka.get("scenes", [])):
            with st.container(border=True):
                col_s1, col_s2 = st.columns([1.4, 1])
                with col_s1:
                    st.markdown(f"**{sc['id'].upper()} — {sc.get('judul', '')}**")
                    sc["promptIlustrasi"] = st.text_area(
                        "Prompt Ilustrasi (Bahasa Inggris)",
                        value=sc.get("promptIlustrasi", f"Clean flat vector illustration about {sc.get('judul', '')}"),
                        height=80,
                        key=f"pr_sc_{v}_{i}",
                    )
                    if st.button(f"🖼️ Buat / Ulangi Gambar {sc['id']}", key=f"btn_img_sc_{v}_{i}"):
                        if not api_key_input.strip():
                            st.error("Masukkan Gemini API Key di sidebar kiri.")
                        else:
                            try:
                                with st.spinner(f"Membuat ilustrasi {sc['id']}..."):
                                    path_rel = buat_ilustrasi_ai(
                                        api_key_input,
                                        sc["promptIlustrasi"],
                                        arahan_gaya_aktif,
                                        f"{sc['id']}.png",
                                    )
                                    sc["gambar"] = path_rel
                                    sc.pop("video", None)
                                    simpan_ke_artikel_json(kerangka)
                                    st.session_state.versi_kerangka += 1
                                    st.rerun()
                            except Exception as err:
                                st.error(f"Gagal membuat gambar {sc['id']}: {err}")

                with col_s2:
                    gbr_sc = sc.get("gambar", "")
                    path_lokal_sc = Path("public") / gbr_sc if gbr_sc else None
                    if path_lokal_sc and path_lokal_sc.exists():
                        st.image(str(path_lokal_sc), caption=gbr_sc, use_container_width=True)
                    else:
                        st.info("Belum ada ilustrasi untuk adegan ini.")

# ==========================================
# TAB 4: RAW JSON
# ==========================================
with tab_json:
    v = st.session_state.versi_kerangka
    st.caption("Struktur lengkap `src/artikel.json` yang terhubung langsung ke Remotion.")
    if st.session_state.kerangka:
        teks_json_raw = st.text_area(
            "Isi `src/artikel.json`",
            value=json.dumps(st.session_state.kerangka, indent=2, ensure_ascii=False),
            height=500,
            key=f"raw_json_{v}",
        )
        if st.button("💾 Simpan JSON Mentah ke `src/artikel.json`", key=f"save_raw_{v}"):
            try:
                parsed = json.loads(teks_json_raw)
                st.session_state.kerangka = parsed
                simpan_ke_artikel_json(parsed)
                st.session_state.versi_kerangka += 1
                st.success("JSON valid dan berhasil disimpan!")
                st.rerun()
            except json.JSONDecodeError as err:
                st.error(f"Format JSON tidak valid: {err}")