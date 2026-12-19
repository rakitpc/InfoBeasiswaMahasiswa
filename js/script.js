/* ============================================================
   script.js — JavaScript murni: variabel, fungsi, array, perulangan,
   percabangan, DOM, event handling, validasi, localStorage.
   ============================================================ */
const KUNCI = 'pendaftar_beasiswa';
let pendaftar = [];            // array penampung data pendaftar
window.dataBeasiswa = [];      // diisi oleh jq.js setelah AJAX berhasil

// Ambil data tersimpan (jika ada)
try { pendaftar = JSON.parse(localStorage.getItem(KUNCI)) || []; } catch (e) { pendaftar = []; }

const $id = (id) => document.getElementById(id);
const simpan = () => localStorage.setItem(KUNCI, JSON.stringify(pendaftar));

/* ---------- Fungsi bantu ---------- */
function formatTanggal(iso) {
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Percabangan: menentukan status periode pendaftaran
function hitungStatus(buka, tutup) {
  const sekarang = new Date();
  if (sekarang < new Date(buka)) return 'Belum dibuka';
  if (sekarang > new Date(tutup + 'T23:59:59')) return 'Ditutup';
  return 'Dibuka';
}

function toast(pesan, jenis) {
  const t = $id('toast');
  t.textContent = pesan;
  t.className = 'toast tampil ' + jenis;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = 'toast'; }, 3500);
}

/* ---------- Validasi ---------- */
// Setiap fungsi mengembalikan pesan error, atau '' jika valid
const aturan = {
  nama(v) {
    if (v === '') return 'Nama wajib diisi.';
    if (v.length < 3) return 'Nama minimal 3 karakter.';
    if (!/^[A-Za-z .'-]+$/.test(v)) return 'Nama hanya boleh berisi huruf dan spasi.';
    return '';
  },
  nim(v) {
    if (v === '') return 'NIM wajib diisi.';
    if (!/^\d+$/.test(v)) return 'NIM hanya boleh berisi angka.';
    if (v.length !== 12) return 'NIM harus 12 digit (sekarang ' + v.length + ' digit).';
    return '';
  },
  email(v) {
    if (v === '') return 'Email wajib diisi.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Format email salah, contoh: nama@email.com.';
    return '';
  },
  hp(v) {
    if (v === '') return 'Nomor HP wajib diisi.';
    if (!/^08\d+$/.test(v)) return 'Nomor HP harus diawali 08 dan hanya angka.';
    if (v.length < 10 || v.length > 13) return 'Nomor HP harus 10–13 digit.';
    return '';
  },
  beasiswa(v) {
    return v === '' ? 'Pilih salah satu beasiswa.' : '';
  },
  ipk(v) {
    if (v === '') return 'IPK wajib diisi.';
    const angka = parseFloat(v.replace(',', '.'));
    if (isNaN(angka)) return 'IPK harus berupa angka, contoh: 3.45.';
    if (angka < 0 || angka > 4) return 'IPK harus antara 0 dan 4.';
    // Cek IPK minimal beasiswa terpilih (perulangan + break)
    const idPilihan = Number($id('beasiswa').value);
    for (let i = 0; i < window.dataBeasiswa.length; i++) {
      if (window.dataBeasiswa[i].id === idPilihan) {
        if (angka < window.dataBeasiswa[i].ipkMin) {
          return 'IPK belum memenuhi syarat minimal ' + window.dataBeasiswa[i].ipkMin.toFixed(2) + ' untuk beasiswa ini.';
        }
        break;
      }
    }
    return '';
  },
  alasan(v) {
    if (v === '') return 'Alasan wajib diisi.';
    if (v.length < 20) return 'Alasan minimal 20 karakter (sekarang ' + v.length + ').';
    return '';
  }
};

function validasiField(nama) {
  const el = $id(nama);
  const pesan = aturan[nama](el.value.trim());
  $id('err-' + nama).textContent = pesan;   // DOM: ubah teks
  el.classList.toggle('invalid', pesan !== ''); // DOM: ubah class
  return pesan === '';
}

/* ---------- Tampilkan data pendaftar ---------- */
function renderTabel() {
  const tbody = $id('tbody-pendaftar');
  tbody.innerHTML = '';
  let nomor = 0;
  for (let i = 0; i < pendaftar.length; i++) {
    const p = pendaftar[i];
    if (!p) continue;                          // lewati data kosong
    nomor++;
    const tr = document.createElement('tr');   // DOM: buat elemen baru
    [nomor, p.nama, p.nim, p.beasiswa, p.ipk.toFixed(2)].forEach((isi) => {
      const td = document.createElement('td');
      td.textContent = isi;
      tr.appendChild(td);
    });
    const aksi = document.createElement('td');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-hapus';
    btn.textContent = 'Hapus';
    btn.setAttribute('data-id', p.id);
    aksi.appendChild(btn);
    tr.appendChild(aksi);
    tbody.appendChild(tr);
  }
  if (nomor === 0) {
    tbody.innerHTML = '<tr><td colspan="6">Belum ada data. Isi formulir minat di atas.</td></tr>';
  }
  $id('jumlah-pendaftar').textContent = nomor;
}

function hapusPendaftar(id) {
  pendaftar = pendaftar.filter((p) => p.id !== id);
  simpan();
  renderTabel();
  toast('Data pendaftar dihapus.', 'sukses');
}

/* ---------- Event handling ---------- */
const form = $id('form-minat');
const daftarField = ['nama', 'nim', 'email', 'hp', 'beasiswa', 'ipk', 'alasan'];

// Validasi langsung saat mengetik / memilih
daftarField.forEach((f) => {
  $id(f).addEventListener('input', () => validasiField(f));
});
$id('beasiswa').addEventListener('change', () => {
  validasiField('beasiswa');
  if ($id('ipk').value.trim() !== '') validasiField('ipk'); // cek ulang IPK minimal
});
$id('alasan').addEventListener('input', (e) => {
  $id('hitung').textContent = '(' + e.target.value.length + '/200)';
});

// Submit formulir
form.addEventListener('submit', (e) => {
  e.preventDefault();                           // cegah reload halaman
  let semuaValid = true;
  daftarField.forEach((f) => { if (!validasiField(f)) semuaValid = false; });
  if (!semuaValid) {
    toast('Data belum valid. Periksa kolom yang bertanda merah.', 'gagal');
    return;
  }

  // Cek NIM ganda (perulangan + break)
  const nim = $id('nim').value.trim();
  let ganda = false;
  for (let i = 0; i < pendaftar.length; i++) {
    if (pendaftar[i].nim === nim) { ganda = true; break; }
  }
  if (ganda) {
    $id('err-nim').textContent = 'NIM ini sudah terdaftar.';
    $id('nim').classList.add('invalid');
    toast('NIM sudah pernah didaftarkan.', 'gagal');
    return;
  }

  const idPilihan = Number($id('beasiswa').value);
  const pilihan = window.dataBeasiswa.find((b) => b.id === idPilihan);
  pendaftar.push({
    id: Date.now(),
    nama: $id('nama').value.trim(),
    nim: nim,
    email: $id('email').value.trim(),
    hp: $id('hp').value.trim(),
    beasiswa: pilihan ? pilihan.nama : '-',
    ipk: parseFloat($id('ipk').value.replace(',', '.')),
    alasan: $id('alasan').value.trim()
  });
  simpan();
  renderTabel();
  form.reset();
  $id('hitung').textContent = '(0/200)';
  toast('Berhasil! Data minat beasiswa tersimpan.', 'sukses');
});

renderTabel();
