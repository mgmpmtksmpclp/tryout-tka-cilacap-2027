/**
 * Backend Upload Perbaikan Data Peserta TKA
 * MGMP Matematika dan Bahasa Indonesia SMP Kabupaten Cilacap
 *
 * Menerima POST JSON dari aplikasi Try Out TKA
 * (https://mgmpmtksmpclp.github.io/tryout-tka-cilacap-2027/ menu Upload Peserta),
 * menyimpan file ke folder pengumpulan Drive dengan pola nama
 * Data-Murid-Kelas9-<NPSN>-<NAMA-SEKOLAH>-<YYYYMMDD-HHMM>.<ext>
 * dan mencatat log ke spreadsheet "Log Upload Perbaikan Data Peserta TKA".
 *
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: Me (mumtaz@smpn04majenang.sch.id)
 *   Who has access: Anyone
 * Lalu salin URL web app (.../exec) ke data.json aplikasi pada kunci "uploadUrl".
 */

var FOLDER_PENGUMPULAN_ID = '1xAYBfuDA1saxPcHAL8x1H5G_P38v9oHb';
var SPREADSHEET_LOG_ID = '151m7BiFebJNtaXP2X6hFMR_i-js8KZ3q29yLLYj-6Hw';
var MAKS_BYTE = 10 * 1024 * 1024; // 10 MB
var EKSTENSI_OK = ['xlsx', 'xls', 'csv'];

function doGet(e) {
  // Rekap keikutsertaan untuk menu Rekap Peserta di aplikasi.
  if (e && e.parameter && e.parameter.jenis === 'keikutsertaan') {
    var ss = SpreadsheetApp.openById(SPREADSHEET_LOG_ID);
    var sheet = ss.getSheetByName('Keikutsertaan');
    var baris = [];
    if (sheet && sheet.getLastRow() > 1) {
      var nilai = sheet.getRange(2, 1, sheet.getLastRow() - 1, 6).getValues();
      nilai.forEach(function (r) {
        if (!String(r[1]).trim()) return;
        baris.push({
          waktu: String(r[0]), npsn: String(r[1]).trim(), namaSekolah: String(r[2]),
          status: String(r[3]), jawaban: String(r[4]),
          jumlahPeserta: Number(r[5]) || 0
        });
      });
    }
    return json_({ ok: true, data: baris });
  }
  return json_({ ok: true, pesan: 'Backend Upload Perbaikan Data Peserta TKA aktif.' });
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);

    var npsn = String(d.npsn || '').trim();
    var namaSekolah = String(d.namaSekolah || '').trim();
    var status = String(d.status || '').trim();
    var pengirim = String(d.pengirim || '').trim();
    var wa = String(d.wa || '').trim();
    var keterangan = String(d.keterangan || '').trim();
    var namaAsli = String(d.namaFile || '').trim();
    var isiBase64 = String(d.isiBase64 || '');

    if (!/^\d{8}$/.test(npsn)) return json_({ ok: false, pesan: 'NPSN tidak valid.' });
    if (!namaSekolah) return json_({ ok: false, pesan: 'Nama sekolah kosong.' });
    // Jawaban pertanyaan keikutsertaan tryout (tanpa file):
    // dicatat ke sheet "Keikutsertaan" pada spreadsheet log yang sama.
    if (String(d.jenis || '') === 'keikutsertaan') {
      var jawaban = String(d.jawaban || '').trim();
      if (jawaban !== 'Ikut' && jawaban !== 'Tidak ikut') {
        return json_({ ok: false, pesan: 'Jawaban tidak valid.' });
      }
      var ss = SpreadsheetApp.openById(SPREADSHEET_LOG_ID);
      var sheetIkut = ss.getSheetByName('Keikutsertaan');
      if (!sheetIkut) {
        sheetIkut = ss.insertSheet('Keikutsertaan');
        sheetIkut.appendRow(['Waktu', 'NPSN', 'Nama Sekolah', 'Status Data', 'Jawaban', 'Jumlah Peserta']);
      }
      // Satu sekolah hanya bisa mengisi satu kali.
      if (sheetIkut.getLastRow() > 1) {
        var lama = sheetIkut.getRange(2, 1, sheetIkut.getLastRow() - 1, 6).getValues();
        for (var i = 0; i < lama.length; i++) {
          if (String(lama[i][1]).trim() === npsn) {
            return json_({
              ok: false, sudahMengisi: true, jawaban: String(lama[i][4]),
              pesan: 'Sekolah ini sudah mengisi dan menyatakan ' +
                (String(lama[i][4]) === 'Ikut' ? 'ikut' : 'tidak ikut') + ' Try Out TKA.'
            });
          }
        }
      }
      var waktuIkut = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
      sheetIkut.appendRow([waktuIkut, "'" + npsn, namaSekolah, status, jawaban,
        Number(d.jumlahPeserta) || 0]);
      return json_({ ok: true, pesan: 'Jawaban keikutsertaan tercatat. Terima kasih.' });
    }

    if (!pengirim) return json_({ ok: false, pesan: 'Nama pengirim wajib diisi.' });
    if (!wa) return json_({ ok: false, pesan: 'Nomor WhatsApp wajib diisi.' });
    if (!namaAsli || !isiBase64) return json_({ ok: false, pesan: 'File data peserta wajib dipilih.' });

    var titik = namaAsli.lastIndexOf('.');
    var ext = titik >= 0 ? namaAsli.slice(titik + 1).toLowerCase() : '';
    if (EKSTENSI_OK.indexOf(ext) < 0) {
      return json_({ ok: false, pesan: 'Format file harus .xlsx, .xls, atau .csv.' });
    }

    var bytes = Utilities.base64Decode(isiBase64);
    if (bytes.length > MAKS_BYTE) {
      return json_({ ok: false, pesan: 'Ukuran file melebihi 10 MB.' });
    }

    var sekarang = new Date();
    var cap = Utilities.formatDate(sekarang, 'Asia/Jakarta', 'yyyyMMdd-HHmm');
    var namaBersih = namaSekolah.toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    var namaFile = 'Data-Murid-Kelas9-' + npsn + '-' + namaBersih + '-' + cap + '.' + ext;

    var mime = ext === 'csv' ? 'text/csv'
      : ext === 'xls' ? 'application/vnd.ms-excel'
      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    var blob = Utilities.newBlob(bytes, mime, namaFile);
    var file = DriveApp.getFolderById(FOLDER_PENGUMPULAN_ID).createFile(blob);

    var waktu = Utilities.formatDate(sekarang, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
    SpreadsheetApp.openById(SPREADSHEET_LOG_ID).getSheets()[0].appendRow([
      waktu, npsn, namaSekolah, status, pengirim, "'" + wa,
      namaFile, file.getUrl(), keterangan
    ]);

    return json_({
      ok: true,
      pesan: 'File berhasil diterima. Terima kasih, data akan diperiksa dan status sekolah diperbarui.',
      namaFile: namaFile
    });
  } catch (err) {
    return json_({ ok: false, pesan: 'Gagal menerima file: ' + err.message });
  }
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
