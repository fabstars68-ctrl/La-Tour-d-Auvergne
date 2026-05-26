// ============================================
// Galerie La Tour d'Auvergne — Scripts principaux
// Navigation active + Galerie (filtres + lightbox) + Formulaire contact
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initActiveNav();
  initGalleryFiltersAndLightbox();
  initContactForm();
});

/* ---------- Navigation active ---------- */
function initActiveNav() {
  const links = document.querySelectorAll('.nav-links a');
  const current = window.location.pathname.split('/').pop() || 'index.html';

  links.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;

    // Page d'accueil
    if (current === 'index.html' && href === 'index.html') {
      link.classList.add('active');
    }
    // Pages secondaires
    if (current.includes('galerie') && href.includes('galerie')) {
      link.classList.add('active');
    }
    if (current.includes('artistes') && href.includes('artistes')) {
      link.classList.add('active');
    }
    if (current.includes('a-propos') && href.includes('a-propos')) {
      link.classList.add('active');
    }
    if (current.includes('contact') && href.includes('contact')) {
      link.classList.add('active');
    }
  });
}

/* ---------- Galerie : Filtres + Lightbox ---------- */
let artworksData = [];
let currentLightboxIndex = 0;

function initGalleryFiltersAndLightbox() {
  const grid = document.querySelector('.artwork-grid');
  if (!grid) return; // pas sur la page galerie

  // Récupération des données depuis les cartes (data attributes)
  const cards = grid.querySelectorAll('.artwork-card');
  artworksData = Array.from(cards).map((card, index) => ({
    index,
    el: card,
    artist: card.dataset.artist || '',
    technique: card.dataset.technique || '',
    title: card.querySelector('.title')?.textContent || '',
    imgSrc: card.querySelector('img')?.getAttribute('src') || null
  }));

  // Filtres
  const chips = document.querySelectorAll('.filter-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const type = chip.dataset.filterType;   // artist | technique
      const value = chip.dataset.value;

      if (chip.classList.contains('reset')) {
        // Réinitialiser
        chips.forEach(c => c.classList.remove('active'));
        filterArtworks(null, null);
        return;
      }

      // Toggle active
      const isActive = chip.classList.contains('active');
      chips.forEach(c => c.classList.remove('active'));
      if (!isActive) chip.classList.add('active');

      if (type === 'artist') {
        filterArtworks(value, null);
      } else if (type === 'technique') {
        filterArtworks(null, value);
      }
    });
  });

  // Clic sur une carte → ouvre la lightbox
  cards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
  });

  // Gestion clavier lightbox (délégué)
  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('lightbox');
    if (!lb || !lb.classList.contains('open')) return;

    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  // Support du filtrage via URL ?artiste=...
  const params = new URLSearchParams(window.location.search);
  const artistParam = params.get('artiste');
  if (artistParam) {
    // Activer le bon chip et filtrer
    const targetChip = Array.from(chips).find(c =>
      c.dataset.filterType === 'artist' &&
      c.dataset.value.toLowerCase() === artistParam.toLowerCase()
    );
    if (targetChip) {
      targetChip.classList.add('active');
      filterArtworks(artistParam, null);
    }
  }
}

function filterArtworks(artistFilter, techniqueFilter) {
  const grid = document.querySelector('.artwork-grid');
  if (!grid) return;

  const cards = grid.querySelectorAll('.artwork-card');

  cards.forEach(card => {
    const artist = (card.dataset.artist || '').toLowerCase();
    const technique = (card.dataset.technique || '').toLowerCase();

    let show = true;
    if (artistFilter) {
      show = artist.toLowerCase().includes(artistFilter.toLowerCase());
    }
    if (techniqueFilter && show) {
      show = technique.includes(techniqueFilter.toLowerCase());
    }
    card.style.display = show ? '' : 'none';
  });
}

function openLightbox(index) {
  const lb = document.getElementById('lightbox');
  if (!lb) return;

  currentLightboxIndex = index;
  renderLightboxContent();
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.classList.remove('open');
  document.body.style.overflow = '';
}

function navigateLightbox(direction) {
  const grid = document.querySelector('.artwork-grid');
  if (!grid) return;

  const visibleCards = Array.from(grid.querySelectorAll('.artwork-card'))
    .filter(c => c.style.display !== 'none');

  if (visibleCards.length === 0) return;

  let newIndex = currentLightboxIndex + direction;

  // Boucle
  if (newIndex < 0) newIndex = visibleCards.length - 1;
  if (newIndex >= visibleCards.length) newIndex = 0;

  // Trouver l'index global dans artworksData
  const targetCard = visibleCards[newIndex];
  const globalIdx = artworksData.findIndex(a => a.el === targetCard);
  if (globalIdx !== -1) {
    currentLightboxIndex = globalIdx;
    renderLightboxContent();
  }
}

function renderLightboxContent() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;

  const data = artworksData[currentLightboxIndex];
  if (!data) return;

  const card = data.el;

  const title = card.querySelector('.title')?.textContent || '';
  const artist = card.dataset.artist || '';
  const technique = card.dataset.technique || '';
  const year = card.dataset.year || '';
  const dimensions = card.dataset.dimensions || '';
  const description = card.dataset.description || 'Œuvre de la collection de la galerie.';

  const imgHTML = data.imgSrc
    ? `<img src="${data.imgSrc}" alt="${title}">`
    : `<div style="width:100%;height:420px;background:linear-gradient(135deg,#2d2820,#1a1710);display:flex;align-items:center;justify-content:center;color:rgba(184,150,90,.3);font-family:'Cormorant Garamond',serif;font-size:15px;letter-spacing:3px;">Œuvre</div>`;

  lb.innerHTML = `
    <div class="lightbox-inner">
      <div class="lightbox-image-wrap">
        ${imgHTML}
        <button class="lightbox-arrow prev" onclick="navigateLightbox(-1)">&larr;</button>
        <button class="lightbox-arrow next" onclick="navigateLightbox(1)">&rarr;</button>
        <button class="lightbox-close" onclick="closeLightbox()">&times;</button>
      </div>
      <div class="lightbox-info">
        <h2>${title}</h2>
        <div class="artist-name">${artist}</div>

        <div class="spec">
          <strong>Année</strong><br>${year || '—'}<br><br>
          <strong>Technique</strong><br>${technique}<br><br>
          <strong>Dimensions</strong><br>${dimensions || '—'}<br><br>
          <strong>Description</strong><br>${description}
        </div>

        <div style="margin-top:32px;font-size:11px;letter-spacing:2px;opacity:.6;">
          Galerie La Tour d'Auvergne • Collection permanente
        </div>
      </div>
    </div>
  `;

  // Fermeture au clic sur l'overlay (pas sur le contenu)
  lb.onclick = (e) => {
    if (e.target === lb) closeLightbox();
  };
}

/* ---------- Formulaire Contact (simulation) ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formContainer = form.parentElement;
    const originalHTML = formContainer.innerHTML;

    formContainer.innerHTML = `
      <div class="form-success">
        <h3>Message bien reçu</h3>
        <p>Merci pour votre message. Nous vous répondrons dans les 48 heures.<br>
        — L’équipe de la Galerie La Tour d’Auvergne</p>
      </div>
    `;

    // Option : bouton pour réinitialiser (pour les tests)
    setTimeout(() => {
      const resetBtn = document.createElement('button');
      resetBtn.textContent = 'Envoyer un autre message';
      resetBtn.style.cssText = 'margin-top:20px;background:transparent;border:1px solid var(--gold);color:var(--gold);padding:8px 20px;font-size:10px;letter-spacing:2px;cursor:pointer;';
      resetBtn.onclick = () => {
        formContainer.innerHTML = originalHTML;
        initContactForm(); // ré-attacher
      };
      formContainer.querySelector('.form-success').appendChild(resetBtn);
    }, 800);
  });
}

// Expose quelques fonctions globales utiles (pour debug ou liens externes)
window.GalerieTourAuvergne = {
  filterByArtist: (name) => {
    const chip = document.querySelector(`.filter-chip[data-value="${name}"]`);
    if (chip) chip.click();
  }
};