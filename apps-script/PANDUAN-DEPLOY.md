# Panduan Deploy Backend Upload Peserta

Backend ini menerima file dari menu **Upload Peserta** di aplikasi Try Out TKA,
menyimpannya ke folder pengumpulan Drive, dan mencatat log ke spreadsheet
"Log Upload Perbaikan Data Peserta TKA".

Langkah ini dilakukan sekali oleh pemilik akun **mumtaz@smpn04majenang.sch.id**:

1. Buka https://script.google.com lalu login dengan akun mumtaz@smpn04majenang.sch.id.
2. Klik **New project**, beri nama `Upload Peserta TKA - Perbaikan Data`.
3. Hapus isi `Code.gs` bawaan, lalu tempel seluruh isi file `Code.gs` di folder ini.
4. Klik **Deploy** (kanan atas) → **New deployment**.
5. Pada ikon roda gigi "Select type", pilih **Web app**.
6. Isi:
   - Description: `Upload perbaikan data peserta TKA`
   - Execute as: **Me (mumtaz@smpn04majenang.sch.id)**
   - Who has access: **Anyone**
7. Klik **Deploy**. Bila diminta izin akses Drive dan Sheets, klik
   **Authorize access**, pilih akun mumtaz, lalu **Allow**
   (bila muncul peringatan "Google hasn't verified this app", klik
   **Advanced** → **Go to Upload Peserta TKA - Perbaikan Data (unsafe)** → **Allow**).
8. Salin **Web app URL** yang berakhiran `/exec`.
9. Berikan URL itu kepada mumtaz (asisten) untuk diisikan ke `data.json`
   aplikasi pada kunci `"uploadUrl"`, atau isi sendiri lalu commit + push.
   Sesudah itu menu Upload Peserta langsung aktif.

Catatan: setiap kali `Code.gs` diubah, buat deployment baru
(**Deploy → Manage deployments → Edit → Version: New version → Deploy**)
agar perubahan berlaku; URL `/exec` tidak berubah.
