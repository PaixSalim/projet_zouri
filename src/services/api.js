const BASE = '/apicasa/v1/auth';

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
    // Pas de body : 204 ou Content-Length: 0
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
    const response = await fetch(`${BASE}/user/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifiant: credentials.username || credentials.identifiant,
        password: credentials.password,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Identifiants incorrects');
    if (data.access_token) {
      this.setToken(data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token || '');
    }
    return data;
  }

  async logout() {
    try { await this.request('/user/logout', { method: 'POST' }); } catch {}
    this.setToken(null);
    localStorage.removeItem('refresh_token');
  }

  // ── Utilisateurs ──────────────────────────────────────────────────────────
  getUsers()              { return this.request('/user'); }
  getUserById(id)         { return this.request(`/user/${id}`); }
  getUserByEmail(email)   { return this.getUsers().then(users => users.find(u => u.email === email) || null); }
  createUser(data)        { return this.request('/user', { method: 'POST', body: JSON.stringify(data) }); }
  updateUser(id, data)    { return this.request(`/user/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteUser(id)          { return this.request(`/user/${id}`, { method: 'DELETE' }); }

  // ── Rôles ─────────────────────────────────────────────────────────────────
  getRoles()              { return this.request('/role'); }
  getRoleById(id)         { return this.request(`/role/${id}`); }
  createRole(data)        { return this.request('/role', { method: 'POST', body: JSON.stringify(data) }); }
  updateRole(id, data)    { return this.request(`/role/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteRole(id)          { return this.request(`/role/${id}`, { method: 'DELETE' }); }

  // ── Permissions ───────────────────────────────────────────────────────────
  getPermissions()        { return this.request('/permission'); }

  // ── Casa (Entreprises) ────────────────────────────────────────────────────
  getCasas()              { return this.request('/casa'); }
  getCasaById(id)         { return this.request(`/casa/${id}`); }
  createCasa(data)        { return this.request('/casa', { method: 'POST', body: JSON.stringify(data) }); }
  updateCasa(id, data)    { return this.request(`/casa/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteCasa(id)          { return this.request(`/casa/${id}`, { method: 'DELETE' }); }

  // ── Fournisseurs ──────────────────────────────────────────────────────────
  getFournisseurs()             { return this.request('/fournisseur'); }
  getFournisseursByCasa(casaId) { return this.request(`/fournisseur/casa/${casaId}`); }
  getFournisseurById(id)        { return this.request(`/fournisseur/${id}`); }
  createFournisseur(data)       { return this.request('/fournisseur', { method: 'POST', body: JSON.stringify(data) }); }
  updateFournisseur(id, data)   { return this.request(`/fournisseur/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteFournisseur(id)         { return this.request(`/fournisseur/${id}`, { method: 'DELETE' }); }

  // ── Commandes Fournisseurs ────────────────────────────────────────────────
  getCommandesFournisseurs()          { return this.request('/commande-fournisseur'); }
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
  createTaxe(data)          { return this.request('/taxe', { method: 'POST', body: JSON.stringify(data) }); }
  updateTaxe(id, data)      { return this.request(`/taxe/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  deleteTaxe(id)            { return this.request(`/taxe/${id}`, { method: 'DELETE' }); }
}

export default new ApiService();
