/* const BASE = import.meta.env.VITE_API_URL

class ApiService {
  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token) {
    this.token = token;
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }

  getHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;
    return headers;
  }

  async request(endpoint, options = {}) {
    const response = await fetch(`${BASE}${endpoint}`, {
      headers: this.getHeaders(),
      ...options,
    });

    if (response.status === 401) {
      const refreshed = await this._tryRefresh();
      if (refreshed) {
        const retry = await fetch(`${BASE}${endpoint}`, {
          headers: this.getHeaders(),
          ...options,
        });
        if (retry.ok) return this._parseResponse(retry);
      }
      this.setToken(null);
      localStorage.removeItem('refresh_token');
      window.location.href = '/login';
      return;
    }

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || `Erreur ${response.status}`);
    }

    return this._parseResponse(response);
  }

  async _parseResponse(response) {
    if (response.status === 204) return null;
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const text = await response.text();
    if (!text || text.trim() === '') return null;
    return JSON.parse(text);
  }

  async _tryRefresh() {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) return false;
    try {
      const res = await fetch(`${BASE}/user/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data.access_token) {
        this.setToken(data.access_token);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // ── Auth ──────────────────────────────────────────────────────────────────
  async login(credentials) {
    const response = await fetch(`${BASE}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifiant: credentials.username || credentials.identifiant,
        password: credentials.password,
      }),
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message || 'Identifiants incorrects');

    if (!data.access_token) {
      throw new Error('Token d’accès absent de la réponse du serveur');
    }

    // Token d'accès
    this.setToken(data.access_token);
    localStorage.setItem('token', data.access_token || '');

    // Refresh token
    if (data.refresh_token) {
      localStorage.setItem('refresh_token', data.refresh_token);
    } else {
      localStorage.removeItem('refresh_token');
    }

    return data;
  }

  async logout() {
    try { await this.request('/users/logout', { method: 'POST' }); } catch { }
    this.setToken(null);
    localStorage.removeItem('refresh_token');
  }

  // ── Utilisateurs ──────────────────────────────────────────────────────────
  getUsers()              { return this.request('/users/all'); }
  getCurrentUser()        { return this.request('/users/me'); }
  getUserById(id)         { return this.request(`/users/${id}`); }
  getUserByEmail(email)   { return this.getUsers().then(users => users.find(u => u.email === email) || null); }
  createUser(data)        { return this.request('/users', { method: 'POST', body: JSON.stringify(data) }); }
  updateUser(id, data)    { return this.request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteUser(id)          { return this.request(`/users/${id}`, { method: 'DELETE' }); }
  async toggleUserStatus(id) {
    const user = await this.getUserById(id);
    return this.updateUser(id, { actif: !user.actif });
  }

  // ── Rôles ─────────────────────────────────────────────────────────────────
  getRoles()              { return this.request('/roles'); }
  getRolesByCasa()        { return this.request('/roles/casa'); }
  getRoleById(id)         { return this.request(`/roles/${id}`); }
  createRole(data)        { return this.request('/roles', { method: 'POST', body: JSON.stringify(data) }); }
  updateRole(id, data)    { return this.request(`/roles/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteRole(id)          { return this.request(`/roles/${id}`, { method: 'DELETE' }); }

  // ── Permissions ───────────────────────────────────────────────────────────
  getPermissions()        { return this.request('/permission'); }

  // ── Permission ↔ Role ──────────────────────────────────────────────────────
  assignPermissionToRole(roleId, permissionId)   { return this.request(`/role/${roleId}/permissions`, { method: 'POST', body: JSON.stringify({ permissionId }) }); }
  removePermissionFromRole(roleId, permissionId) { return this.request(`/role/${roleId}/permissions/${permissionId}`, { method: 'DELETE' }); }

  // ── Casa (Entreprises) ────────────────────────────────────────────────────
  getCasas()              { return this.request('/casas'); }
  getMaisons()            { return this.request('/casas'); }
  getCasaById(id)         { return this.request(`/casas/${id}`); }
  getCasaByUser()         { return this.request(`/casas/user-casa`); }
  createCasa(data)        { return this.request('/casas', { method: 'POST', body: JSON.stringify(data) }); }
  createMaison(data)      { return this.createCasa(data); }
  updateCasa(id, data)    { return this.request(`/casas/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  updateMaison(id, data)  { return this.updateCasa(id, data); }
  deleteCasa(id)          { return this.request(`/casas/${id}`, { method: 'DELETE' }); }
  deleteMaison(id)        { return this.deleteCasa(id); }

  // ── Fournisseurs ──────────────────────────────────────────────────────────
  getFournisseurs()             { return this.request('/fournisseur'); }
  getFournisseursByCasa(casaId) { return this.request(`/fournisseur/casa/${casaId}`); }
  getFournisseurById(id)        { return this.request(`/fournisseur/${id}`); }
  createFournisseur(data)       { return this.request('/fournisseur', { method: 'POST', body: JSON.stringify(data) }); }
  updateFournisseur(id, data)   { return this.request(`/fournisseur/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteFournisseur(id)         { return this.request(`/fournisseur/${id}`, { method: 'DELETE' }); }

  // ── Commandes Fournisseurs ────────────────────────────────────────────────
  getCommandesFournisseurs()          { return this.request('/commande-fournisseur'); }
  getCommandesFournisseursByCasa(casaId) { return this.request(`/commande-fournisseur/casa/${casaId}`); }
  getCommandeFournisseurById(id)      { return this.request(`/commande-fournisseur/${id}`); }
  createCommandeFournisseur(data)     { return this.request('/commande-fournisseur', { method: 'POST', body: JSON.stringify(data) }); }
  updateCommandeFournisseur(id, data) { return this.request(`/commande-fournisseur/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteCommandeFournisseur(id)       { return this.request(`/commande-fournisseur/${id}`, { method: 'DELETE' }); }

  // ── Produits ──────────────────────────────────────────────────────────────
  getProduits()             { return this.request('/produit'); }
  getProduitsByCasa(casaId) { return this.request(`/produit/casa/${casaId}`); }
  getProduitById(id)        { return this.request(`/produit/${id}`); }
  createProduit(data)       { return this.request('/produit', { method: 'POST', body: JSON.stringify(data) }); }
  updateProduit(id, data)   { return this.request(`/produit/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteProduit(id)         { return this.request(`/produit/${id}`, { method: 'DELETE' }); }

  // ── Catégories ────────────────────────────────────────────────────────────
  getCategories()             { return this.request('/categorie'); }
  getCategoriesByCasa(casaId) { return this.request(`/categorie/casa/${casaId}`); }
  getCategorieById(id)        { return this.request(`/categorie/${id}`); }
  createCategorie(data)       { return this.request('/categorie', { method: 'POST', body: JSON.stringify(data) }); }
  updateCategorie(id, data)   { return this.request(`/categorie/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteCategorie(id)         { return this.request(`/categorie/${id}`, { method: 'DELETE' }); }

  // ── Mouvements Stock ──────────────────────────────────────────────────────
  getMouvementsStock()              { return this.request('/mouvement-stock'); }
  getMouvementsStockByCasa(casaId)  { return this.request(`/mouvement-stock/casa/${casaId}`); }
  getMouvementStockById(id)         { return this.request(`/mouvement-stock/${id}`); }
  createMouvementStock(data)        { return this.request('/mouvement-stock', { method: 'POST', body: JSON.stringify(data) }); }
  updateMouvementStock(id, data)    { return this.request(`/mouvement-stock/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteMouvementStock(id)          { return this.request(`/mouvement-stock/${id}`, { method: 'DELETE' }); }

  // ── Clients ───────────────────────────────────────────────────────────────
  getClients()              { return this.request('/client'); }
  getClientsByCasa(casaId)  { return this.request(`/client/casa/${casaId}`); }
  getClientById(id)         { return this.request(`/client/${id}`); }
  createClient(data)        { return this.request('/client', { method: 'POST', body: JSON.stringify(data) }); }
  updateClient(id, data)    { return this.request(`/client/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteClient(id)          { return this.request(`/client/${id}`, { method: 'DELETE' }); }

  // ── Ventes ────────────────────────────────────────────────────────────────
  getVentes()               { return this.request('/vente'); }
  getVentesByCasa(casaId)   { return this.request(`/vente/casa/${casaId}`); }
  getVenteById(id)          { return this.request(`/vente/${id}`); }
  createVente(data)         { return this.request('/vente', { method: 'POST', body: JSON.stringify(data) }); }
  updateVente(id, data)     { return this.request(`/vente/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteVente(id)           { return this.request(`/vente/${id}`, { method: 'DELETE' }); }

  // ── Employés ──────────────────────────────────────────────────────────────
  getEmployes()             { return this.request('/employe'); }
  getEmployesByCasa(casaId) { return this.request(`/employe/casa/${casaId}`); }
  getEmployeById(id)        { return this.request(`/employe/${id}`); }
  createEmploye(data)       { return this.request('/employe', { method: 'POST', body: JSON.stringify(data) }); }
  updateEmploye(id, data)   { return this.request(`/employe/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteEmploye(id)         { return this.request(`/employe/${id}`, { method: 'DELETE' }); }

  // ── Départements ──────────────────────────────────────────────────────────
  getDepartements()             { return this.request('/departement'); }
  getDepartementsByCasa(casaId) { return this.request(`/departement/casa/${casaId}`); }
  createDepartement(data)       { return this.request('/departement', { method: 'POST', body: JSON.stringify(data) }); }
  updateDepartement(id, data)   { return this.request(`/departement/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteDepartement(id)         { return this.request(`/departement/${id}`, { method: 'DELETE' }); }

  // ── Postes ────────────────────────────────────────────────────────────────
  getPostes()               { return this.request('/poste'); }
  getPostesByCasa(casaId)   { return this.request(`/poste/casa/${casaId}`); }
  createPoste(data)         { return this.request('/poste', { method: 'POST', body: JSON.stringify(data) }); }
  updatePoste(id, data)     { return this.request(`/poste/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deletePoste(id)           { return this.request(`/poste/${id}`, { method: 'DELETE' }); }

  // ── Taxes ─────────────────────────────────────────────────────────────────
  getTaxes()                { return this.request('/taxe'); }
  getTaxesByCasa(casaId)    { return this.request(`/taxe/casa/${casaId}`); }
  getTaxeById(id)           { return this.request(`/taxe/${id}`); }
  createTaxe(data)          { return this.request('/taxe', { method: 'POST', body: JSON.stringify(data) }); }
  updateTaxe(id, data)      { return this.request(`/taxe/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteTaxe(id)            { return this.request(`/taxe/${id}`, { method: 'DELETE' }); }

  // ── Entrepôts (Warehouses) ────────────────────────────────────────────────
  getEntrepots()            { return this.request('/entrepot'); }
  getEntrepotsByCasa(casaId) { return this.request(`/entrepot/casa/${casaId}`); }
  getEntrepotById(id)       { return this.request(`/entrepot/${id}`); }
  createEntrepot(data)      { return this.request('/entrepot', { method: 'POST', body: JSON.stringify(data) }); }
  updateEntrepot(id, data)  { return this.request(`/entrepot/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteEntrepot(id)        { return this.request(`/entrepot/${id}`, { method: 'DELETE' }); }

  // ── Stock (niveaux) ───────────────────────────────────────────────────────
  getStocks()               { return this.request('/stock'); }
  getStocksByCasa(casaId)   { return this.request(`/stock/casa/${casaId}`); }
  getStockById(id)          { return this.request(`/stock/${id}`); }
  createStock(data)         { return this.request('/stock', { method: 'POST', body: JSON.stringify(data) }); }
  updateStock(id, data)     { return this.request(`/stock/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteStock(id)           { return this.request(`/stock/${id}`, { method: 'DELETE' }); }
  _query(endpoint, params)  { const qs = Object.entries(params).filter(([_,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>`${k}=${encodeURIComponent(v)}`).join('&'); return this.request(`${endpoint}?${qs}`, { method: 'POST' }); }
  entreeStock(produitId, locationId, quantite, typeMvstock) { return this._query('/stock/entree', { produitId, locationId, quantite, typeMvstock }); }
  sortieStock(produitId, locationId, quantite, typeMvstock)  { return this._query('/stock/sortie', { produitId, locationId, quantite, typeMvstock }); }
  transfertStock(produitId, sourceLocationId, destinationLocationId, quantite, typeMvstock) { return this._query('/stock/transfert', { produitId, sourceLocationId, destinationLocationId, quantite, typeMvstock }); }
  reserverStock(produitId, locationId, quantite)              { return this._query('/stock/reservation', { produitId, locationId, quantite }); }

  // ── Seuil d'alerte (Stock alerts) ─────────────────────────────────────────
  getSeuils()               { return this.request('/seuil'); }
  getSeuilsByCasa(casaId)   { return this.request(`/seuil/casa/${casaId}`); }
  getSeuilById(id)          { return this.request(`/seuil/${id}`); }
  createSeuil(data)         { return this.request('/seuil', { method: 'POST', body: JSON.stringify(data) }); }
  updateSeuil(id, data)     { return this.request(`/seuil/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteSeuil(id)           { return this.request(`/seuil/${id}`, { method: 'DELETE' }); }

  // ── Factures ──────────────────────────────────────────────────────────────
  getFactures()                 { return this.request('/facture'); }
  getFacturesByCasa(casaId)     { return this.request(`/facture/casa/${casaId}`); }
  getFactureById(id)            { return this.request(`/facture/${id}`); }
  getFacturesByClient(clientId) { return this.request(`/facture/client/${clientId}`); }
  getFacturesByEtat(casaId, etat) { return this.request(`/facture/etat?casaId=${casaId}&state=${etat}`); }
  getFactureByVente(venteId)    { return this.request(`/facture/${venteId}/vente`); }
  createFacture(data)           { return this.request('/facture', { method: 'POST', body: JSON.stringify(data) }); }
  updateFacture(id, data)       { return this.request(`/facture/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  updateFactureStatut(id, newEtat) { return this.request(`/facture/${id}/statut?newEtat=${newEtat}`, { method: 'PATCH' }); }
  deleteFacture(id)             { return this.request(`/facture/${id}`, { method: 'DELETE' }); }

  // ── Devis (Quotes) ────────────────────────────────────────────────────────
  getDevis()                    { return this.request('/devis'); }
  getDevisByCasa(casaId)        { return this.request(`/devis/casa/${casaId}`); }
  getDevisById(id)              { return this.request(`/devis/${id}`); }
  getDevisByClient(clientId)    { return this.request(`/devis/${clientId}/client`); }
  createDevis(data)             { return this.request('/devis', { method: 'POST', body: JSON.stringify(data) }); }
  updateDevis(id, data)         { return this.request(`/devis/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteDevis(id)               { return this.request(`/devis/${id}`, { method: 'DELETE' }); }

  // ── Avoirs (Credit notes) ─────────────────────────────────────────────────
  getAvoirs()                   { return this.request('/avoir'); }
  getAvoirsByCasa(casaId)       { return this.request(`/avoir/casa/${casaId}`); }
  getAvoirById(id)              { return this.request(`/avoir/${id}`); }
  createAvoir(data)             { return this.request('/avoir', { method: 'POST', body: JSON.stringify(data) }); }
  updateAvoir(id, data)         { return this.request(`/avoir/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteAvoir(id)               { return this.request(`/avoir/${id}`, { method: 'DELETE' }); }

  // ── Paiements clients ─────────────────────────────────────────────────────
  getPaiements()                { return this.request('/paiement'); }
  getPaiementsByCasa(casaId)    { return this.request(`/paiement/casa/${casaId}`); }
  getPaiementById(id)           { return this.request(`/paiement/${id}`); }
  getPaiementsByVente(venteId)  { return this.request(`/paiement/vente/${venteId}`); }
  annulerPaiement(id)           { return this.request(`/paiement/${id}/annuler`, { method: 'POST' }); }
  createPaiement(data)          { return this.request('/paiement', { method: 'POST', body: JSON.stringify(data) }); }
  updatePaiement(id, data)      { return this.request(`/paiement/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deletePaiement(id)            { return this.request(`/paiement/${id}`, { method: 'DELETE' }); }

  // ── Paiements fournisseurs ─────────────────────────────────────────────────
  getPaiementsFournisseurs()              { return this.request('/pf'); }
  getPaiementsFournisseursByCasa(casaId)  { return this.request(`/pf/casa/${casaId}`); }
  getPaiementFournisseurById(id)          { return this.request(`/pf/${id}`); }
  getPaiementsFournisseursByFacture(factureId) { return this.request(`/pf/facture/${factureId}`); }
  annulerPaiementFournisseur(id)          { return this.request(`/pf/${id}/annuler`, { method: 'POST' }); }
  createPaiementFournisseur(data)         { return this.request('/pf', { method: 'POST', body: JSON.stringify(data) }); }
  updatePaiementFournisseur(id, data)     { return this.request(`/pf/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deletePaiementFournisseur(id)           { return this.request(`/pf/${id}`, { method: 'DELETE' }); }

  // ── Journal de Trésorerie ─────────────────────────────────────────────────
  getJournalTresorerie()                { return this.request('/jt'); }
  getJournalTresorerieByCasa(casaId)    { return this.request(`/jt/casa/${casaId}`); }
  getJournalTresorerieById(id)          { return this.request(`/jt/${id}`); }
  getSoldeTresorerie(casaId)            { return this.request(`/jt/${casaId}/solde`); }
  createJournalTresorerie(data)         { return this.request('/jt', { method: 'POST', body: JSON.stringify(data) }); }
  updateJournalTresorerie(id, data)     { return this.request(`/jt/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteJournalTresorerie(id)           { return this.request(`/jt/${id}`, { method: 'DELETE' }); }

  // ── Remises (Discounts) ────────────────────────────────────────────────────
  getRemises()                  { return this.request('/remise'); }
  getRemisesByCasa(casaId)      { return this.request(`/remise/casa/${casaId}`); }
  getRemiseById(id)             { return this.request(`/remise/${id}`); }
  createRemise(data)            { return this.request('/remise', { method: 'POST', body: JSON.stringify(data) }); }
  updateRemise(id, data)        { return this.request(`/remise/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteRemise(id)              { return this.request(`/remise/${id}`, { method: 'DELETE' }); }

  // ── Congés (Leaves) ────────────────────────────────────────────────────────
  getConges()                   { return this.request('/conge'); }
  getCongesByCasa(casaId)       { return this.request(`/conge/casa/${casaId}`); }
  getCongeById(id)              { return this.request(`/conge/${id}`); }
  createConge(data)             { return this.request('/conge', { method: 'POST', body: JSON.stringify(data) }); }
  updateConge(id, data)         { return this.request(`/conge/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteConge(id)               { return this.request(`/conge/${id}`, { method: 'DELETE' }); }

  // ── Présences (Attendance) ─────────────────────────────────────────────────
  getPresences()                { return this.request('/presence'); }
  getPresencesByCasa(casaId)    { return this.request(`/presence/casa/${casaId}`); }
  getPresenceById(id)           { return this.request(`/presence/${id}`); }
  createPresence(data)          { return this.request('/presence', { method: 'POST', body: JSON.stringify(data) }); }
  updatePresence(id, data)      { return this.request(`/presence/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deletePresence(id)            { return this.request(`/presence/${id}`, { method: 'DELETE' }); }

  // ── Fiches de Paie (Pay slips) ─────────────────────────────────────────────
  getFichesPaie()               { return this.request('/fiche-paie'); }
  getFichesPaieByCasa(casaId)   { return this.request(`/fiche-paie/casa/${casaId}`); }
  getFichePaieById(id)          { return this.request(`/fiche-paie/${id}`); }
  getFichesPaieByEmploye(empId) { return this.request(`/fiche-paie/${empId}/employe`); }
  createFichePaie(data)         { return this.request('/fiche-paie', { method: 'POST', body: JSON.stringify(data) }); }
  updateFichePaie(id, data)     { return this.request(`/fiche-paie/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteFichePaie(id)           { return this.request(`/fiche-paie/${id}`, { method: 'DELETE' }); }

  // ── Factures Fournisseurs ──────────────────────────────────────────────────
  getFacturesFournisseurs()                  { return this.request('/facture-fournisseur'); }
  getFacturesFournisseursByCasa(casaId)      { return this.request(`/facture-fournisseur/casa/${casaId}`); }
  getFactureFournisseurById(id)              { return this.request(`/facture-fournisseur/${id}`); }
  createFactureFournisseur(data)             { return this.request('/facture-fournisseur', { method: 'POST', body: JSON.stringify(data) }); }
  updateFactureFournisseur(id, data)         { return this.request(`/facture-fournisseur/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteFactureFournisseur(id)               { return this.request(`/facture-fournisseur/${id}`, { method: 'DELETE' }); }

  // ── Réceptions (Goods receipt) ─────────────────────────────────────────────
  getReceptions()                { return this.request('/reception'); }
  getReceptionsByCasa(casaId)    { return this.request(`/reception/casa/${casaId}`); }
  getReceptionById(id)           { return this.request(`/reception/${id}`); }
  annulerReception(id)           { return this.request(`/reception/${id}/annuler`, { method: 'POST' }); }
  createReception(data)          { return this.request('/reception', { method: 'POST', body: JSON.stringify(data) }); }
  updateReception(id, data)      { return this.request(`/reception/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteReception(id)            { return this.request(`/reception/${id}`, { method: 'DELETE' }); }

  // ── Retours Fournisseurs ───────────────────────────────────────────────────
  getRetoursFournisseurs()       { return this.request('/back-fournisseur'); }
  getRetoursFournisseursByCasa(casaId) { return this.request(`/back-fournisseur/casa/${casaId}`); }
  getRetourFournisseurById(id)   { return this.request(`/back-fournisseur/${id}`); }
  createRetourFournisseur(data)  { return this.request('/back-fournisseur', { method: 'POST', body: JSON.stringify(data) }); }
  updateRetourFournisseur(id, data) { return this.request(`/back-fournisseur/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteRetourFournisseur(id)    { return this.request(`/back-fournisseur/${id}`, { method: 'DELETE' }); }

  // ── Inventaires (Stock counts) ────────────────────────────────────────────
  getInventaires()              { return this.request('/inventaire'); }
  getInventairesByCasa(casaId)  { return this.request(`/inventaire/casa/${casaId}`); }
  getInventaireById(id)         { return this.request(`/inventaire/${id}`); }
  createInventaire(data)        { return this.request('/inventaire', { method: 'POST', body: JSON.stringify(data) }); }
  updateInventaire(id, data)    { return this.request(`/inventaire/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteInventaire(id)          { return this.request(`/inventaire/${id}`, { method: 'DELETE' }); }

  // ── Invitations (User invitations) ────────────────────────────────────────
  getInvitations()              { return this.request('/invitation'); }
  getInvitationsByCasa(casaId)  { return this.request(`/invitation/casa/${casaId}`); }
  getInvitationById(id)         { return this.request(`/invitation/${id}`); }
  createInvitation(data)        { return this.request('/invitation', { method: 'POST', body: JSON.stringify(data) }); }
  deleteInvitation(id)          { return this.request(`/invitation/${id}`, { method: 'DELETE' }); }

  // ── Dashboard (Tableau de Bord) ────────────────────────────────────────────
  getDashboard(params = '') { return this.request(`/dashboard${params}`); }

  // ════════════════════════════════════════════════════════════════════════════
  //  Module Abonnement SaaS
  // ════════════════════════════════════════════════════════════════════════════

  // ── Plans ──────────────────────────────────────────────────────────────────
  getPlans()                    { return this.request('/plans'); }
  getPlansActifs()              { return this.request('/plans/actifs'); }
  getPlanById(id)               { return this.request(`/plans/${id}`); }
  getPlanByType(type)           { return this.request(`/plans/type/${type}`); }
  createPlan(data)              { return this.request('/plans', { method: 'POST', body: JSON.stringify(data) }); }
  updatePlan(id, data)          { return this.request(`/plans/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deletePlan(id)                { return this.request(`/plans/${id}`, { method: 'DELETE' }); }
  activerPlan(id)               { return this.request(`/plans/${id}/activer`, { method: 'POST' }); }
  desactiverPlan(id)            { return this.request(`/plans/${id}/desactiver`, { method: 'POST' }); }
  togglePlanPopulaire(id)       { return this.request(`/plans/${id}/toggle-populaire`, { method: 'POST' }); }
  dupliquerPlan(id, data)       { return this.request(`/plans/${id}/dupliquer`, { method: 'POST', body: JSON.stringify(data) }); }
  ajouterModulePlan(id, name)   { return this.request(`/plans/${id}/modules`, { method: 'POST', body: JSON.stringify({ moduleName: name }) }); }
  retirerModulePlan(id, name)   { return this.request(`/plans/${id}/modules/${name}`, { method: 'DELETE' }); }
  mettreAJourModulesPlan(id, modules) { return this.request(`/plans/${id}/modules`, { method: 'PUT', body: JSON.stringify(modules) }); }
  ajouterFonctionnalitePlan(id, data) { return this.request(`/plans/${id}/fonctionnalites`, { method: 'POST', body: JSON.stringify(data) }); }
  retirerFonctionnalitePlan(id, key)  { return this.request(`/plans/${id}/fonctionnalites/${key}`, { method: 'DELETE' }); }
  mettreAJourTarifPlan(id, data)      { return this.request(`/plans/${id}/tarif`, { method: 'PUT', body: JSON.stringify(data) }); }
  calculerPrixPlan(id, cycle)         { return this.request(`/plans/${id}/prix?cycle=${cycle}`); }
  verifierModulePlan(id, module)      { return this.request(`/plans/${id}/modules/${module}/inclus`); }
  comparerPlans(id1, id2)             { return this.request(`/plans/${id1}/superieur-a/${id2}`); }
  getComparaisonPlans()               { return this.request('/plans/comparaison'); }
  getStatsPlans()                     { return this.request('/plans/stats'); }

  // ── Abonnements ────────────────────────────────────────────────────────────
  souscrireAbonnement(data)     { return this.request('/abonnements/souscrire', { method: 'POST', body: JSON.stringify(data) }); }
  getAbonnementById(id)         { return this.request(`/abonnements/${id}`); }
  getAbonnementByReference(ref) { return this.request(`/abonnements/reference/${ref}`); }
  getAbonnementActif(casaId)    { return this.request(`/abonnements/casa/${casaId}/actif`); }
  getAbonnements(page, size)    { return this.request(`/abonnements?page=${page||0}&size=${size||20}`); }
  getAbonnementsByCasa(casaId, page, size) { return this.request(`/abonnements/casa/${casaId}?page=${page||0}&size=${size||20}`); }
  changerPlanAbonnement(id, data)   { return this.request(`/abonnements/${id}/changer-plan`, { method: 'PUT', body: JSON.stringify(data) }); }
  annulerAbonnement(id, motif)      { return this.request(`/abonnements/${id}/annuler?motif=${encodeURIComponent(motif||'')}`, { method: 'POST' }); }
  suspendreAbonnement(id, motif)    { return this.request(`/abonnements/${id}/suspendre?motif=${encodeURIComponent(motif||'')}`, { method: 'POST' }); }
  reactiverAbonnement(id)           { return this.request(`/abonnements/${id}/reactiver`, { method: 'POST' }); }
  toggleRenouvellementAbonnement(id) { return this.request(`/abonnements/${id}/renouvellement-auto`, { method: 'PATCH' }); }
  isAbonnementOperationnel(casaId)  { return this.request(`/abonnements/casa/${casaId}/operationnel`); }
  hasModuleAbonnement(casaId, mod)  { return this.request(`/abonnements/casa/${casaId}/module/${mod}`); }
  getStatsAbonnements()             { return this.request('/abonnements/stats'); }

  // ── Factures Abonnement ────────────────────────────────────────────────────
  getFactureAbonnementById(id)              { return this.request(`/facture-abonnement/${id}`); }
  getFacturesAbonnementByCasa(casaId, p, s) { return this.request(`/facture-abonnement/casa/${casaId}?page=${p||0}&size=${s||20}`); }
  emettreFactureAbonnement(id)              { return this.request(`/facture-abonnement/${id}/emettre`, { method: 'POST' }); }
  annulerFactureAbonnement(id)              { return this.request(`/facture-abonnement/${id}/annuler`, { method: 'POST' }); }
  enregistrerPaiementAbonnement(data)       { return this.request('/facture-abonnement/paiements', { method: 'POST', body: JSON.stringify(data) }); }
  confirmerPaiementAbonnement(id)           { return this.request(`/facture-abonnement/paiements/${id}/confirmer`, { method: 'POST' }); }
  refuserPaiementAbonnement(id)             { return this.request(`/facture-abonnement/paiements/${id}/refuser`, { method: 'POST' }); }
  getPaiementsAbonnement(factureId)         { return this.request(`/facture-abonnement/${factureId}/paiements`); }

}

export default new ApiService();
 */