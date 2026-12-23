# Data Peserta TKA

Aplikasi web menampilkan data peserta TKA kelas 9 SMP Kabupaten Cilacap: ringkasan peserta dan sekolah, tautan tryout per Komda, daftar sekolah per Komda beserta status datanya, dan cek NISN per murid.

- `index.html` — halaman aplikasi
- `data.json` — data sekolah dan murid; perbarui file ini bila rekap peserta berubah, lalu ubah tanggal `diperbarui` di dalamnya.

## Tautan tryout per Komda

Alamat tryout diatur di `data.json` pada objek `tautanTryout`, tanpa mengubah kode:

```json
"tautanTryout": {
  "kabupaten": "https://tryout-tka.mgmpcilacap.web.id",
  "komda": {
    "Majenang": "",
    "Kotip": "",
    "Kroya": "",
    "Jeruklegi": "",
    "Sidareja": "",
    "Gandrungmangu": "",
    "Maos": ""
  }
}
```

- `kabupaten` — tautan utama yang tampil di atas daftar Komda.
- `komda` — isi alamat tryout masing-masing Komda di antara tanda kutip, misalnya `"Majenang": "https://tryout-majenang.mgmpcilacap.web.id"`. Komda yang masih kosong (`""`) tampil "Belum tersedia" dengan tombol nonaktif.
- Nama Komda harus sama persis dengan nilai `komda` pada data sekolah di `data.json`. Komda baru yang muncul di data sekolah tetapi belum ada di konfigurasi tetap tampil otomatis dengan status "Belum tersedia".

Sesudah mengisi, commit dan push — tampilan aplikasi terbarui otomatis.

## Upload Peserta (perbaikan data)

Menu **Upload Peserta** menerima file data peserta dari sekolah yang datanya
perlu perbaikan / belum mengumpulkan. File masuk ke folder pengumpulan Drive
dengan pola nama `Data-Murid-Kelas9-<NPSN>-<NAMA-SEKOLAH>-<YYYYMMDD-HHMM>.xlsx`
dan tercatat di spreadsheet "Log Upload Perbaikan Data Peserta TKA"
(folder TKA 2026).

Backend-nya Apps Script di folder `apps-script/` — lihat
`apps-script/PANDUAN-DEPLOY.md` untuk deploy sekali oleh pemilik akun mumtaz.
Sesudah deploy, isi URL web app (`.../exec`) ke `data.json` pada kunci
`"uploadUrl"`, commit, push — menu Upload Peserta langsung aktif.
Selama `uploadUrl` kosong, form menampilkan pesan sedang disiapkan.
