/* ============================================================
   jq.js — jQuery: selector, .text() .html() .val(), .append() .remove(),
   efek (.fadeIn .slideToggle .hide .show), event (.click .keyup .focus
   .blur .on), dan AJAX ($.ajax) untuk memuat data/beasiswa.json
   ============================================================ */
$(function () {

  /* ---------- Menu mobile ---------- */
  $('#menu-toggle').click(function () { $('#nav').toggleClass('buka'); });
  $('#nav a').click(function () { $('#nav').removeClass('buka'); });

  /* ---------- AJAX: ambil data beasiswa dari file JSON ---------- */
  $.ajax({
    url: 'data/beasiswa.json',
    method: 'GET',
    dataType: 'json',
    beforeSend: function () {
      $('#status-data').removeClass('error ok').text('Memuat data beasiswa…');
    },
    success: function (data) {
      window.dataBeasiswa = data;
      tampilkanData(data);
      $('#status-data').addClass('ok').html('✔ <strong>' + data.length + ' beasiswa</strong> berhasil dimuat tanpa reload halaman.');
    },
    error: function (xhr, status) {
      $('#status-data').addClass('error').text('Gagal memuat data (' + status + '). Jalankan lewat server lokal (Live Server) atau GitHub Pages, bukan klik dua kali file HTML.');
      $('#hero-dibuka').html('<li>Data tidak tersedia.</li>');
      $('#tbody-jadwal').html('<tr><td colspan="4">Data tidak tersedia.</td></tr>');
    }
  });

  function tampilkanData(data) {
    let jumlahDibuka = 0;
    $('#hero-dibuka').empty();
    $('#tbody-jadwal').empty();

    $.each(data, function (i, b) {
      const status = hitungStatus(b.buka, b.tutup);
      const kelas = status === 'Dibuka' ? 'dibuka' : (status === 'Ditutup' ? 'ditutup' : 'belum');

      if (status === 'Dibuka') {
        jumlahDibuka++;
        $('#hero-dibuka').append('<li><strong>' + b.nama + '</strong> — sampai ' + formatTanggal(b.tutup) + '</li>');
      }

      // Kartu beasiswa
      const syarat = b.syarat.map(function (s) { return '<li>' + s + '</li>'; }).join('');
      const dokumen = b.dokumen.map(function (d) { return '<li>' + d + '</li>'; }).join('');
      $('#daftar-beasiswa').append(
        '<article class="kartu" data-nama="' + b.nama.toLowerCase() + '" data-kategori="' + b.kategori + '">' +
          '<span class="lencana ' + kelas + '">' + status + '</span> <span class="lencana">' + b.kategori + '</span>' +
          '<h3>' + b.nama + '</h3>' +
          '<p class="meta">' + b.penyelenggara + ' · IPK min. ' + b.ipkMin.toFixed(2) + '</p>' +
          '<p>' + b.deskripsi + '</p>' +
          '<button type="button" class="btn kecil btn-detail">Lihat detail</button>' +
          '<div class="detail">' +
            '<p><strong>Manfaat:</strong> ' + b.manfaat + '</p>' +
            '<strong>Persyaratan:</strong><ul>' + syarat + '</ul>' +
            '<strong>Dokumen:</strong><ul>' + dokumen + '</ul>' +
            '<p><strong>Cara daftar:</strong> ' + b.cara + '</p>' +
          '</div>' +
        '</article>'
      );

      // Baris jadwal
      $('#tbody-jadwal').append(
        '<tr><td>' + b.nama + '</td><td>' + formatTanggal(b.buka) + '</td><td>' +
        formatTanggal(b.tutup) + '</td><td><span class="lencana ' + kelas + '">' + status + '</span></td></tr>'
      );

      // Pilihan pada formulir
      $('#beasiswa').append($('<option>').val(b.id).text(b.nama));
    });

    $('#jumlah-beasiswa').text(data.length);
    $('#jumlah-dibuka').text(jumlahDibuka);
    if (jumlahDibuka === 0) { $('#hero-dibuka').html('<li>Belum ada yang dibuka.</li>'); }
    $('.kartu').hide().fadeIn(500);   // efek tampil
  }

  /* ---------- Event pada elemen dinamis (.on) ---------- */
  $('#daftar-beasiswa')
    .on('click', '.btn-detail', function () {
      const detail = $(this).siblings('.detail');
      detail.slideToggle(250);                       // efek buka/tutup
      $(this).text(detail.is(':visible') ? 'Lihat detail' : 'Tutup detail');
    })
    .on('mouseenter', '.kartu', function () { $(this).addClass('sorot'); })
    .on('mouseleave', '.kartu', function () { $(this).removeClass('sorot'); });

  /* ---------- Cari & filter ---------- */
  function terapkanFilter() {
    const kata = $('#cari').val().toLowerCase().trim();
    const kategori = $('#filter-kategori').val();
    let tampil = 0;
    $('.kartu').each(function () {
      const cocok = $(this).data('nama').indexOf(kata) !== -1 &&
                    (kategori === '' || $(this).data('kategori') === kategori);
      if (cocok) { $(this).fadeIn(200); tampil++; } else { $(this).hide(); }
    });
    $('#kosong').toggle(tampil === 0);
  }
  $('#cari').keyup(terapkanFilter);
  $('#filter-kategori').change(terapkanFilter);
  $('#btn-reset').click(function () {
    $('#cari').val('');
    $('#filter-kategori').val('');
    terapkanFilter();
  });
  $('#cari').focus(function () { $(this).css('border-color', '#0e7c7b'); })
            .blur(function () { $(this).css('border-color', ''); });

  /* ---------- Checklist dokumen ---------- */
  function hitungDokumen() {
    const siap = $('.cek.siap').length, total = $('.cek').length;
    $('#progress-dokumen').text(siap + ' dari ' + total + ' dokumen siap');
    $('#bar-isi').css('width', (siap / total * 100) + '%');
  }
  $('.cek').click(function () { $(this).toggleClass('siap'); hitungDokumen(); });
  $('#btn-reset-cek').click(function () { $('.cek').removeClass('siap'); hitungDokumen(); });

  /* ---------- Hapus data pendaftar (elemen dinamis) ---------- */
  $('#tbody-pendaftar').on('click', '.btn-hapus', function () {
    const id = Number($(this).data('id'));
    if (confirm('Hapus data pendaftar ini?')) {
      $(this).closest('tr').fadeOut(200, function () { hapusPendaftar(id); });
    }
  });
});
