/* ============================
   DriveElite – main.js
   ============================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ============================
     1. NAVBAR – Scroll Effect & Hamburger
     ============================ */
  const navbar   = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    document.getElementById('backToTop').classList.toggle('visible', window.scrollY > 400);
  });

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  /* ============================
     2. BACK TO TOP
     ============================ */
  document.getElementById('backToTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ============================
     3. COUNTER ANIMATION
     ============================ */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 2000;
    const start = performance.now();
    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target).toLocaleString('id-ID');
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const counters = document.querySelectorAll('.stat-num');
  let counterStarted = false;

  function checkCounters() {
    if (counterStarted) return;
    counters.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        counterStarted = true;
        counters.forEach(animateCounter);
      }
    });
  }
  window.addEventListener('scroll', checkCounters);
  checkCounters();

  /* ============================
     4. AOS – Animate on Scroll
     ============================ */
  const aosEls = document.querySelectorAll('[data-aos]');
  const aosObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        aosObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  aosEls.forEach(el => aosObserver.observe(el));

  /* ============================
     5. FILTER KENDARAAN
     ============================ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const carCards   = document.querySelectorAll('.car-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      carCards.forEach(card => {
        const show = filter === 'semua' || card.dataset.category === filter;
        card.classList.toggle('hidden', !show);
        if (show) {
          setTimeout(() => card.classList.add('visible'), 50);
        }
      });
    });
  });

  /* ============================
     6. TESTIMONIALS CAROUSEL
     ============================ */
  const track   = document.getElementById('testiTrack');
  const cards   = track.querySelectorAll('.testi-card');
  const dotsWrap = document.getElementById('testiDots');
  let current = 0;
  let cardsVisible = 3;

  function getCardsVisible() {
    return window.innerWidth <= 768 ? 1 : (window.innerWidth <= 1024 ? 2 : 3);
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    const totalSlides = Math.ceil(cards.length / getCardsVisible());
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('div');
      dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function goTo(index) {
    cardsVisible = getCardsVisible();
    const maxIndex = Math.ceil(cards.length / cardsVisible) - 1;
    current = Math.max(0, Math.min(index, maxIndex));
    const cardWidth = cards[0].offsetWidth + 24; // gap
    track.style.transform = `translateX(-${current * cardsVisible * cardWidth}px)`;
    dotsWrap.querySelectorAll('.testi-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  document.getElementById('testiNext').addEventListener('click', () => goTo(current + 1));
  document.getElementById('testiPrev').addEventListener('click', () => goTo(current - 1));

  buildDots();
  window.addEventListener('resize', () => { buildDots(); goTo(0); });

  // Auto-play
  let testiAuto = setInterval(() => goTo(current + 1), 4500);
  track.addEventListener('mouseenter', () => clearInterval(testiAuto));
  track.addEventListener('mouseleave', () => {
    testiAuto = setInterval(() => goTo(current + 1), 4500);
  });

  /* ============================
     7. BOOKING FORM – VALIDASI
     ============================ */
  const form = document.getElementById('bookingForm');
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('tanggalMulai').setAttribute('min', today);
  document.getElementById('tanggalSelesai').setAttribute('min', today);

  // Auto update end date min
  document.getElementById('tanggalMulai').addEventListener('change', function () {
    document.getElementById('tanggalSelesai').setAttribute('min', this.value);
    updateSummary();
  });
  document.getElementById('tanggalSelesai').addEventListener('change', updateSummary);
  document.getElementById('kendaraan').addEventListener('change', updateSummary);
  document.getElementById('sopir').addEventListener('change', updateSummary);

  function updateSummary() {
    const kendaraan = document.getElementById('kendaraan').value;
    const mulai     = document.getElementById('tanggalMulai').value;
    const selesai   = document.getElementById('tanggalSelesai').value;
    const sopir     = document.getElementById('sopir').value;

    if (!kendaraan || !mulai || !selesai) {
      document.getElementById('bookingSummary').style.display = 'none';
      return;
    }

    const ms = new Date(selesai) - new Date(mulai);
    if (ms <= 0) return;
    const hari = Math.ceil(ms / (1000 * 60 * 60 * 24));

    const prices = {
      'Toyota Camry': 850000, 'Toyota Fortuner': 1100000,
      'Toyota Innova': 750000, 'BMW 3 Series': 2500000,
      'Honda CR-V': 950000, 'Hyundai Stargazer': 680000
    };

    let harga = prices[kendaraan] || 0;
    let sopirFee = sopir === 'dengan' ? 200000 : 0;
    let total = (harga + sopirFee) * hari;

    document.getElementById('summaryContent').innerHTML = `
      🚗 Kendaraan: <strong>${kendaraan}</strong><br>
      📅 Durasi: <strong>${hari} hari</strong> (${formatDate(mulai)} – ${formatDate(selesai)})<br>
      🧑‍✈️ Sopir: <strong>${sopir === 'dengan' ? 'Dengan Sopir' : 'Tanpa Sopir'}</strong><br>
      💰 Estimasi Total: <strong style="color: var(--gold)">Rp ${total.toLocaleString('id-ID')}</strong>
    `;
    document.getElementById('bookingSummary').style.display = 'block';
  }

  function formatDate(str) {
    const d = new Date(str);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function validateField(id, errorId, msg) {
    const el  = document.getElementById(id);
    const err = document.getElementById(errorId);
    const val = el.value.trim();
    if (!val) {
      el.classList.add('error');
      err.textContent = msg;
      return false;
    }
    el.classList.remove('error');
    err.textContent = '';
    return true;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let valid = true;

    valid &= validateField('nama', 'err-nama', 'Nama lengkap wajib diisi');
    valid &= validateField('telepon', 'err-telepon', 'Nomor WhatsApp wajib diisi');
    valid &= validateField('kendaraan', 'err-kendaraan', 'Pilih kendaraan terlebih dahulu');
    valid &= validateField('lokasi', 'err-lokasi', 'Lokasi penjemputan wajib diisi');

    const mulai   = document.getElementById('tanggalMulai').value;
    const selesai = document.getElementById('tanggalSelesai').value;
    const errTgl  = document.getElementById('err-tanggal');

    if (!mulai || !selesai) {
      errTgl.textContent = 'Tanggal wajib diisi';
      valid = false;
    } else if (new Date(selesai) <= new Date(mulai)) {
      errTgl.textContent = 'Tanggal selesai harus setelah tanggal mulai';
      valid = false;
    } else {
      errTgl.textContent = '';
    }

    if (!valid) return;

    // Simulate submit
    const btn = form.querySelector('.btn-submit');
    btn.disabled = true;
    document.getElementById('btnText').textContent = 'Mengirim...';

    setTimeout(() => {
      btn.disabled = false;
      document.getElementById('btnText').textContent = 'Kirim Pesanan';
      form.reset();
      document.getElementById('bookingSummary').style.display = 'none';
      showToast('🎉 Pesanan berhasil dikirim! Tim kami segera menghubungi Anda.');
    }, 1800);
  });

  /* ============================
     8. TOAST NOTIFICATION
     ============================ */
  function showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4000);
  }

  /* ============================
     9. MODAL
     ============================ */
  window.openModal = function (nama, harga) {
    document.getElementById('modalTitle').textContent = `Pesan ${nama}`;
    document.getElementById('modalDesc').textContent = `Harga mulai ${harga}/hari. Lanjutkan booking?`;
    document.getElementById('modalOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';

    // Prefill form
    const sel = document.getElementById('kendaraan');
    for (let i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === nama) { sel.selectedIndex = i; break; }
    }
    updateSummary();
  };

  window.closeModal = function () {
    document.getElementById('modalOverlay').classList.remove('active');
    document.body.style.overflow = '';
  };

  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalOverlay').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
  });

  /* ============================
     10. SMOOTH SCROLL
     ============================ */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ============================
     11. PARALLAX HERO ORB
     ============================ */
  const orb1 = document.querySelector('.hero-orb-1');
  const orb2 = document.querySelector('.hero-orb-2');

  window.addEventListener('mousemove', (e) => {
    const mx = (e.clientX / window.innerWidth - 0.5) * 20;
    const my = (e.clientY / window.innerHeight - 0.5) * 20;
    if (orb1) orb1.style.transform = `translate(${mx}px, ${my}px)`;
    if (orb2) orb2.style.transform = `translate(${-mx * 0.6}px, ${-my * 0.6}px)`;
  });

});
