// ============================================
//  GestShop — app.js
//  OOP JS mirroring poo.py (Produit, Stock,
//  Commande, Client) + UI logic
// ============================================

// ========== CLASSES (miroir de poo.py) ==========

class Produit {
  #marque; #prix; #quantite; #description;

  constructor(marque, prix, quantite, description) {
    this.#marque      = marque;
    this.#prix        = prix;
    this.#quantite    = quantite;
    this.#description = description;
  }

  get_marque()      { return this.#marque; }
  get_prix()        { return this.#prix; }
  get_quantite()    { return this.#quantite; }
  get_description() { return this.#description; }

  toString() {
    return `${this.#marque} | ${this.#prix} € | Qté: ${this.#quantite} | ${this.#description}`;
  }
}

class Stock extends Produit {
  #dateExpiration; #quantiteStock;

  constructor(marque, prix, quantite, description, dateExpiration, quantiteStock) {
    super(marque, prix, quantite, description);
    this.#dateExpiration = dateExpiration;
    this.#quantiteStock  = quantiteStock;
  }

  get_date_expiration() { return this.#dateExpiration; }
  get_quantite_stock()  { return this.#quantiteStock; }

  verifierStock() { return this.#quantiteStock > 0; }

  toString() {
    return super.toString() +
      ` | Expire: ${this.#dateExpiration} | Stock: ${this.#quantiteStock}`;
  }
}

class LigneCommande {
  #produit; #quantite; #prixUnitaire; #sousTotal;

  constructor(produit, quantite) {
    this.#produit      = produit;
    this.#quantite     = quantite;
    this.#prixUnitaire = produit.get_prix();
    this.#sousTotal    = produit.get_prix() * quantite;
  }

  get_produit()      { return this.#produit; }
  get_quantite()     { return this.#quantite; }
  get_prixUnitaire() { return this.#prixUnitaire; }
  get_sousTotal()    { return this.#sousTotal; }

  setQuantite(q) {
    this.#quantite  = q;
    this.#sousTotal = this.#prixUnitaire * q;
  }
}

class Commande {
  #panier; #prixTotal;

  constructor() {
    this.#panier    = [];
    this.#prixTotal = 0;
  }

  ajouterProduit(produit, quantite) {
    const existing = this.#panier.find(
      l => l.get_produit().get_marque() === produit.get_marque()
    );
    if (existing) {
      existing.setQuantite(existing.get_quantite() + quantite);
    } else {
      this.#panier.push(new LigneCommande(produit, quantite));
    }
    this.#calculerTotal();
  }

  supprimerProduit(marque) {
    this.#panier = this.#panier.filter(
      l => l.get_produit().get_marque() !== marque
    );
    this.#calculerTotal();
  }

  modifierQuantite(marque, quantite) {
    const ligne = this.#panier.find(
      l => l.get_produit().get_marque() === marque
    );
    if (ligne) {
      if (quantite <= 0) this.supprimerProduit(marque);
      else {
        ligne.setQuantite(quantite);
        this.#calculerTotal();
      }
    }
  }

  #calculerTotal() {
    this.#prixTotal = this.#panier.reduce(
      (sum, l) => sum + l.get_sousTotal(), 0
    );
  }

  calculerTotal() { return this.#prixTotal; }
  get_panier()    { return this.#panier; }
  get_prix_total(){ return this.#prixTotal; }

  vider() {
    this.#panier    = [];
    this.#prixTotal = 0;
  }
}

class Personne {
  // Classe abstraite
  #nom;
  constructor(nom) { this.#nom = nom; }
  get_nom() { return this.#nom; }
}

class Client extends Personne {
  #email; #adresse; #commande; #historique;

  constructor(nom, email, adresse) {
    super(nom);
    this.#email     = email;
    this.#adresse   = adresse;
    this.#commande  = new Commande();
    this.#historique = [];
  }

  get_email()    { return this.#email; }
  get_adresse()  { return this.#adresse; }

  commander(produit, quantite) {
    this.#commande.ajouterProduit(produit, quantite);
  }

  get_commande()  { return this.#commande; }
  get_historique(){ return this.#historique; }

  validerCommande() {
    const snap = {
      id:      'CMD-' + Date.now(),
      date:    new Date().toLocaleDateString('fr-FR'),
      lignes:  this.#commande.get_panier().map(l => ({
        marque:    l.get_produit().get_marque(),
        quantite:  l.get_quantite(),
        prixUnit:  l.get_prixUnitaire(),
        sousTotal: l.get_sousTotal()
      })),
      total: this.#commande.get_prix_total()
    };
    this.#historique.push(snap);
    this.#commande.vider();
    return snap;
  }
}

// ========== DONNÉES CATALOGUE ==========

const catalogue = [
  new Stock("Samsung TV",     599.99, 1,  "TV 55 pouces 4K HDR",           "2027-01-01", 10),
  new Stock("Lait Bio",         1.50, 6,  "Lait entier 1L bio",             "2025-06-30", 200),
  new Stock("iPhone 16",      999.00, 1,  "Smartphone Apple 6.1\" OLED",    "2030-01-01", 25),
  new Stock("Casque Sony",    249.99, 1,  "Casque Bluetooth WH-1000XM5",    "2029-12-01", 40),
  new Stock("Café Arabica",     8.90, 1,  "Café moulu premium 500g",        "2026-03-15", 150),
  new Stock("PS5 Controller",  69.99, 1,  "Manette DualSense sans fil",     "2030-06-01", 18),
  new Stock("Lessive Bio",      6.50, 1,  "Lessive liquide éco 2L",         "2026-11-01", 80),
  new Stock("AirPods Pro",    279.00, 1,  "Écouteurs Apple ANC 2e génération","2030-01-01", 30),
  new Stock("Huile d'Olive",    7.20, 1,  "Huile extra vierge 750ml",       "2026-08-20", 5),
  new Stock("Clavier Mécanique",129.00,1, "Clavier RGB switches Cherry",    "2030-01-01", 12),
];

// ========== APP STATE ==========

let currentClient = null;
let currentView   = 'catalogue';

// ========== UTILS ==========

function fmt(n) { return n.toFixed(2) + ' €'; }

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('view-' + name).classList.add('active');
  document.querySelector(`[data-view="${name}"]`).classList.add('active');
  currentView = name;
}

// ========== LOGIN ==========

document.getElementById('btn-login').addEventListener('click', () => {
  const email   = document.getElementById('login-email').value.trim();
  const nom     = document.getElementById('login-nom').value.trim();
  const adresse = document.getElementById('login-adresse').value.trim();

  if (!email || !nom) {
    toast('⚠ Veuillez remplir le nom et l\'email.');
    return;
  }

  currentClient = new Client(nom, email, adresse);

  // Update sidebar info
  document.getElementById('user-name').textContent  = nom;
  document.getElementById('user-email').textContent = email;
  document.getElementById('user-avatar').textContent = nom[0].toUpperCase();

  document.getElementById('login-screen').classList.remove('active');
  document.getElementById('app-screen').classList.add('active');

  renderCatalogue();
  showView('catalogue');
});

document.getElementById('btn-logout').addEventListener('click', () => {
  currentClient = null;
  document.getElementById('app-screen').classList.remove('active');
  document.getElementById('login-screen').classList.add('active');
  document.getElementById('login-email').value = '';
  document.getElementById('login-nom').value   = '';
  document.getElementById('login-adresse').value = '';
});

// ========== NAVIGATION ==========

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const view = item.dataset.view;
    showView(view);
    if (view === 'panier') renderPanier();
    if (view === 'commande') renderCommande();
    if (view === 'historique') renderHistorique();
  });
});

// ========== CATALOGUE ==========

function renderCatalogue(filter = '') {
  const grid = document.getElementById('products-grid');
  const items = catalogue.filter(p =>
    p.get_marque().toLowerCase().includes(filter.toLowerCase()) ||
    p.get_description().toLowerCase().includes(filter.toLowerCase())
  );

  if (!items.length) {
    grid.innerHTML = '<div class="empty-state"><span class="empty-icon">▦</span><p>Aucun produit trouvé</p></div>';
    return;
  }

  grid.innerHTML = items.map(p => {
    const stockQty   = p.get_quantite_stock();
    const isLowStock = stockQty <= 5;
    const expDate    = new Date(p.get_date_expiration());
    const soon       = (expDate - new Date()) / (1000*60*60*24) < 90;

    return `
      <div class="product-card">
        <div class="product-marque">${p.get_marque()}</div>
        <div class="product-desc">${p.get_description()}</div>
        <div class="product-meta">
          <span class="tag ${isLowStock ? 'tag-low' : 'tag-stock'}">
            ${isLowStock ? '⚠ ' : ''}Stock: ${stockQty}
          </span>
          <span class="tag tag-expire ${soon ? 'tag-low' : ''}">
            Exp: ${p.get_date_expiration()}
          </span>
        </div>
        <div class="product-footer">
          <div>
            <div class="product-prix">${fmt(p.get_prix())}</div>
            <div class="product-unit">par unité</div>
          </div>
          <button class="btn-add" onclick="ajouterAuPanier('${p.get_marque()}')">
            + Ajouter
          </button>
        </div>
      </div>`;
  }).join('');
}

window.ajouterAuPanier = function(marque) {
  const produit = catalogue.find(p => p.get_marque() === marque);
  if (!produit) return;
  if (!produit.verifierStock()) {
    toast('❌ Produit en rupture de stock');
    return;
  }
  currentClient.commander(produit, 1);
  updateBadge();
  toast(`✓ "${marque}" ajouté au panier`);
};

document.getElementById('search-input').addEventListener('input', e => {
  renderCatalogue(e.target.value);
});

// ========== PANIER ==========

function updateBadge() {
  const count = currentClient.get_commande().get_panier().reduce(
    (s, l) => s + l.get_quantite(), 0
  );
  const badge = document.getElementById('panier-count');
  badge.textContent = count > 0 ? count : '';
}

function renderPanier() {
  const panier  = currentClient.get_commande().get_panier();
  const list    = document.getElementById('panier-list');
  const summary = document.getElementById('panier-summary');

  if (!panier.length) {
    list.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">◻</span>
        <p>Votre panier est vide</p>
      </div>`;
    summary.style.display = 'none';
    return;
  }

  list.innerHTML = panier.map(ligne => `
    <div class="panier-item">
      <div class="item-info">
        <div class="item-marque">${ligne.get_produit().get_marque()}</div>
        <div class="item-desc">${ligne.get_produit().get_description()}</div>
      </div>
      <div class="item-qty-ctrl">
        <button class="qty-btn" onclick="changeQty('${ligne.get_produit().get_marque()}', -1)">−</button>
        <span class="qty-val">${ligne.get_quantite()}</span>
        <button class="qty-btn" onclick="changeQty('${ligne.get_produit().get_marque()}', 1)">+</button>
      </div>
      <div class="item-prix">${fmt(ligne.get_sousTotal())}</div>
      <button class="btn-remove" onclick="supprimerItem('${ligne.get_produit().get_marque()}')">✕</button>
    </div>
  `).join('');

  const total = currentClient.get_commande().get_prix_total();
  document.getElementById('sous-total').textContent        = fmt(total);
  document.getElementById('prix-total-display').textContent = fmt(total);
  summary.style.display = 'block';
}

window.changeQty = function(marque, delta) {
  const ligne = currentClient.get_commande().get_panier().find(
    l => l.get_produit().get_marque() === marque
  );
  if (!ligne) return;
  const newQty = ligne.get_quantite() + delta;
  currentClient.get_commande().modifierQuantite(marque, newQty);
  updateBadge();
  renderPanier();
};

window.supprimerItem = function(marque) {
  currentClient.get_commande().supprimerProduit(marque);
  updateBadge();
  renderPanier();
  toast(`✓ "${marque}" retiré du panier`);
};

document.getElementById('btn-commander').addEventListener('click', () => {
  if (!currentClient.get_commande().get_panier().length) return;
  showView('commande');
  renderCommande();
});

// ========== COMMANDE ==========

function renderCommande() {
  const panier = currentClient.get_commande().get_panier();
  const total  = currentClient.get_commande().get_prix_total();
  const recap  = document.getElementById('commande-recap');

  if (!panier.length) {
    recap.innerHTML = '<div class="empty-state"><span class="empty-icon">◈</span><p>Panier vide</p></div>';
    return;
  }

  recap.innerHTML = `
    <div class="recap-header">
      <span>Produit</span>
      <span>Prix unit.</span>
      <span>Qté</span>
      <span>Sous-total</span>
    </div>
    ${panier.map(ligne => `
      <div class="recap-row">
        <span class="marque">${ligne.get_produit().get_marque()}</span>
        <span class="prix-unit">${fmt(ligne.get_prixUnitaire())}</span>
        <span>${ligne.get_quantite()}</span>
        <span class="sous-total">${fmt(ligne.get_sousTotal())}</span>
      </div>
    `).join('')}
    <div class="recap-total-row">
      <span class="total-label">
        Client: ${currentClient.get_nom()} — ${currentClient.get_email()}
      </span>
      <span class="total-val">${fmt(total)}</span>
    </div>
  `;
}

document.getElementById('btn-retour-panier').addEventListener('click', () => {
  showView('panier');
  renderPanier();
});

document.getElementById('btn-valider').addEventListener('click', () => {
  const snap = currentClient.validerCommande();
  updateBadge();

  document.getElementById('success-msg').textContent =
    `Commande ${snap.id} — Total : ${fmt(snap.total)} — Merci ${currentClient.get_nom()} !`;

  document.getElementById('success-overlay').style.display = 'flex';
  renderHistorique();
});

document.getElementById('btn-nouvelle-commande').addEventListener('click', () => {
  document.getElementById('success-overlay').style.display = 'none';
  showView('catalogue');
  renderCatalogue();
});

// ========== HISTORIQUE ==========

function renderHistorique() {
  const hist = currentClient.get_historique();
  const list = document.getElementById('historique-list');

  if (!hist.length) {
    list.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">≡</span>
        <p>Aucune commande passée</p>
      </div>`;
    return;
  }

  list.innerHTML = [...hist].reverse().map(cmd => `
    <div class="historique-card">
      <div class="historique-header">
        <div>
          <div class="hist-id">${cmd.id}</div>
          <div class="hist-date">${cmd.date}</div>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <span class="hist-total">${fmt(cmd.total)}</span>
          <span class="hist-status">Validée</span>
        </div>
      </div>
      <div class="historique-items">
        ${cmd.lignes.map(l => `
          <div class="hist-item">
            <span class="produit-nom">${l.marque}</span>
            <span>${l.quantite} × ${fmt(l.prixUnit)}</span>
            <span>${fmt(l.sousTotal)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}
