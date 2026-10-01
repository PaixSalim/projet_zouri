import React, { useState, useEffect } from 'react';
import { Euro, Users, HardDrive, Database, Star, Power, Copy, Plus, X, Layers, Settings } from 'lucide-react';

const TYPE_PLANS = [
  { value: 'FREE', label: 'Gratuit' },
  { value: 'STARTER', label: 'Starter' },
  { value: 'PRO', label: 'Professionnel' },
  { value: 'ENTERPRISE', label: 'Entreprise' },
];

const TYPE_COLORS = {
  FREE: 'bg-gray-100 text-gray-700',
  STARTER: 'bg-blue-100 text-blue-700',
  PRO: 'bg-purple-100 text-purple-700',
  ENTERPRISE: 'bg-yellow-100 text-yellow-700',
};

const ALL_MODULES = [
  'contacts', 'ventes', 'achats', 'stock', 'crm',
  'comptabilite', 'rh', 'projets', 'fabrication', 'pos',
  'ecommerce', 'helpdesk', 'maintenance', 'qualite', 'marketing'
];

const MODULE_LABELS = {
  contacts: 'Contacts', ventes: 'Ventes', achats: 'Achats', stock: 'Stock',
  crm: 'CRM', comptabilite: 'Comptabilité', rh: 'RH', projets: 'Projets',
  fabrication: 'Fabrication', pos: 'Point de Vente', ecommerce: 'E-commerce',
  helpdesk: 'Support', maintenance: 'Maintenance', qualite: 'Qualité', marketing: 'Marketing'
};

const EMPTY_PLAN = {
  typePlan: 'FREE', nom: '', description: '',
  prixMensuel: '', prixAnnuel: '', prixTrimestriel: '', prixSemestriel: '',
  devise: 'EUR', maxUtilisateurs: 1, maxStockageGo: 1, maxEnregistrements: 100,
  modulesInclus: [], fonctionnalites: {},
  joursEssai: 0, essaiDisponible: false, ordre: 0, actif: true, populaire: false, remiseAnnuelle: 0,
};

export default function Plans() {
  const toast = useToast();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null, action: null });
  const [selectedModules, setSelectedModules] = useState([]);
  const [fonctionnalites, setFonctionnalites] = useState([{ cle: '', valeur: '' }]);
  const [showModulesModal, setShowModulesModal] = useState(false);
  const [selectedPlanModules, setSelectedPlanModules] = useState(null);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const data = await apiService.getPlans();
      setPlans(data || []);
    } catch {
      toast.error('Impossible de charger les plans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPlans(); }, []);
  useEffect(() => { if (window.feather) window.feather.replace(); });

  const columns = [
    { key: 'id', title: 'ID', width: '60px' },
    {
      key: 'typePlan', title: 'Type', width: '120px',
      render: (v) => <span className={`px-2 py-1 text-xs rounded-full ${TYPE_COLORS[v] || ''}`}>{v || '-'}</span>,
    },
    { key: 'nom', title: 'Nom', width: '150px' },
    { key: 'prixMensuel', title: 'Prix/mois', width: '100px', render: (v) => v != null ? `${v} €` : '-' },
    { key: 'prixAnnuel', title: 'Prix/an', width: '100px', render: (v) => v != null ? `${v} €` : '-' },
    { key: 'maxUtilisateurs', title: 'Utilisateurs', width: '100px' },
    { key: 'maxStockageGo', title: 'Stockage', width: '100px', render: (v) => v ? `${v} Go` : '-' },
    {
      key: 'actif', title: 'Actif', width: '80px',
      render: (v) => <span className={`px-2 py-1 text-xs rounded-full ${v ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{v ? 'Oui' : 'Non'}</span>,
    },
    {
      key: 'populaire', title: 'Populaire', width: '90px',
      render: (v) => v ? <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> : null,
    },
  ];

  const formFields = [
    { name: 'typePlan', label: 'Type de plan', type: 'select', required: true, options: TYPE_PLANS },
    { name: 'nom', label: 'Nom du plan', type: 'text', required: true, placeholder: 'Ex: Pro' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Décrivez ce plan...', fullWidth: true },
    { name: 'devise', label: 'Devise', type: 'text', required: true, placeholder: 'EUR' },
    { name: 'prixMensuel', label: 'Prix mensuel', type: 'number', placeholder: '0.00' },
    { name: 'prixAnnuel', label: 'Prix annuel', type: 'number', placeholder: '0.00' },
    { name: 'prixTrimestriel', label: 'Prix trimestriel', type: 'number', placeholder: '0.00' },
    { name: 'prixSemestriel', label: 'Prix semestriel', type: 'number', placeholder: '0.00' },
    { name: 'remiseAnnuelle', label: 'Remise annuelle (%)', type: 'number', placeholder: '0' },
    { name: 'maxUtilisateurs', label: 'Max utilisateurs', type: 'number', required: true },
    { name: 'maxStockageGo', label: 'Stockage max (Go)', type: 'number', required: true },
    { name: 'maxEnregistrements', label: 'Max enregistrements', type: 'number', required: true },
    { name: 'joursEssai', label: 'Jours d\'essai', type: 'number' },
    { name: 'ordre', label: 'Ordre d\'affichage', type: 'number' },
    { name: 'essaiDisponible', label: 'Essai disponible', type: 'checkbox' },
    { name: 'actif', label: 'Plan actif', type: 'checkbox' },
    { name: 'populaire', label: 'Marquer comme populaire', type: 'checkbox' },
  ];

  const buildModulesPayload = (modules) => {
    const selected = Object.keys(modules).filter(k => modules[k]);
    return selected;
  };

  const handleCreate = () => {
    setEditingPlan(null);
    setSelectedModules([]);
    setFonctionnalites([{ cle: '', valeur: '' }]);
    setShowForm(true);
  };

  const handleEdit = (plan) => {
    setEditingPlan(plan);
    const mods = plan.modulesInclus || [];
    setSelectedModules(mods);
    const fons = plan.fonctionnalites ? Object.entries(plan.fonctionnalites).map(([cle, valeur]) => ({ cle, valeur })) : [{ cle: '', valeur: '' }];
    setFonctionnalites(fons.length ? fons : [{ cle: '', valeur: '' }]);
    setShowForm(true);
  };

  const handleDelete = (plan) => setConfirm({ open: true, item: plan, action: 'delete' });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deletePlan(confirm.item.id);
      toast.success(`Plan "${confirm.item.nom}" supprimé`);
      loadPlans();
    } catch {
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null, action: null });
    }
  };

  const handleToggleActive = async (plan) => {
    try {
      if (plan.actif) {
        await apiService.desactiverPlan(plan.id);
        toast.success(`Plan "${plan.nom}" désactivé`);
      } else {
        await apiService.activerPlan(plan.id);
        toast.success(`Plan "${plan.nom}" activé`);
      }
      loadPlans();
    } catch {
      toast.error('Erreur lors du changement de statut');
    }
  };

  const handleTogglePopulaire = async (plan) => {
    try {
      await apiService.togglePlanPopulaire(plan.id);
      loadPlans();
    } catch {
      toast.error('Erreur');
    }
  };

  const handleDupliquer = async (plan) => {
    try {
      const newName = `${plan.nom} (copie)`;
      await apiService.dupliquerPlan(plan.id, { nouveauNom: newName, nouveauType: plan.typePlan });
      toast.success(`Plan dupliqué`);
      loadPlans();
    } catch {
      toast.error('Erreur lors de la duplication');
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        prixMensuel: formData.prixMensuel ? Number(formData.prixMensuel) : null,
        prixAnnuel: formData.prixAnnuel ? Number(formData.prixAnnuel) : null,
        prixTrimestriel: formData.prixTrimestriel ? Number(formData.prixTrimestriel) : null,
        prixSemestriel: formData.prixSemestriel ? Number(formData.prixSemestriel) : null,
        remiseAnnuelle: formData.remiseAnnuelle ? Number(formData.remiseAnnuelle) : 0,
        maxUtilisateurs: Number(formData.maxUtilisateurs),
        maxStockageGo: Number(formData.maxStockageGo),
        maxEnregistrements: Number(formData.maxEnregistrements),
        joursEssai: formData.joursEssai ? Number(formData.joursEssai) : 0,
        ordre: formData.ordre ? Number(formData.ordre) : 0,
        essaiDisponible: !!formData.essaiDisponible,
        actif: formData.actif !== undefined ? formData.actif : true,
        populaire: !!formData.populaire,
        modulesInclus: selectedModules,
        fonctionnalites: fonctionnalites.reduce((acc, f) => { if (f.cle) acc[f.cle] = f.valeur; return acc; }, {}),
      };

      if (editingPlan) {
        await apiService.updatePlan(editingPlan.id, payload);
        toast.success('Plan mis à jour');
      } else {
        await apiService.createPlan(payload);
        toast.success('Plan créé');
      }
      setShowForm(false);
      setEditingPlan(null);
      loadPlans();
    } catch (e) {
      toast.error(e.message || 'Erreur lors de l\'enregistrement');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingPlan(null);
  };

  const toggleModule = (mod) => {
    setSelectedModules(prev =>
      prev.includes(mod) ? prev.filter(m => m !== mod) : [...prev, mod]
    );
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Plans Tarifaires</h2>
          <button onClick={handleCreate} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto">
            <Plus className="w-4 h-4 mr-2 inline" />
            Nouveau Plan
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <div className="intro-y box p-5 mt-5">
            <h3 className="text-lg font-medium mb-4">{editingPlan ? 'Modifier le plan' : 'Nouveau plan'}</h3>
            <Form
              fields={formFields}
              initialData={editingPlan || EMPTY_PLAN}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              submitText={editingPlan ? 'Mettre à jour' : 'Créer'}
              renderExtra={(data, setData) => (
                <div className="mt-4 space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Modules inclus</label>
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                      {ALL_MODULES.map(mod => (
                        <label key={mod} className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-gray-50">
                          <input type="checkbox" checked={selectedModules.includes(mod)} onChange={() => toggleModule(mod)} className="rounded" />
                          <span className="text-sm">{MODULE_LABELS[mod] || mod}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Fonctionnalités (clé = valeur)</label>
                    {fonctionnalites.map((f, i) => (
                      <div key={i} className="flex gap-2 mb-2">
                        <input type="text" placeholder="Clé" value={f.cle} onChange={e => {
                          const newF = [...fonctionnalites]; newF[i].cle = e.target.value; setFonctionnalites(newF);
                        }} className="input w-1/3" />
                        <input type="text" placeholder="Valeur" value={f.valeur} onChange={e => {
                          const newF = [...fonctionnalites]; newF[i].valeur = e.target.value; setFonctionnalites(newF);
                        }} className="input w-2/3" />
                        <button type="button" onClick={() => setFonctionnalites(fonctionnalites.filter((_, j) => j !== i))} className="p-2 text-red-500 hover:bg-red-50 rounded">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button type="button" onClick={() => setFonctionnalites([...fonctionnalites, { cle: '', valeur: '' }])} className="text-sm text-theme-1 hover:underline mt-1">
                      + Ajouter une fonctionnalité
                    </button>
                  </div>
                </div>
              )}
            />
          </div>
        </div>
      )}

      <div className="col-span-12">
        <Table
          data={plans}
          columns={columns}
          loading={loading}
          title="Liste des plans"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un plan..."
          emptyMessage="Aucun plan trouvé"
          pagination={true}
          pageSize={20}
          actions={(plan) => (
            <div className="flex gap-1">
              <button onClick={() => handleToggleActive(plan)} className="p-1 hover:bg-gray-100 rounded" title={plan.actif ? 'Désactiver' : 'Activer'}>
                <Power className={`w-4 h-4 ${plan.actif ? 'text-green-500' : 'text-gray-400'}`} />
              </button>
              <button onClick={() => handleTogglePopulaire(plan)} className="p-1 hover:bg-gray-100 rounded" title="Toggle populaire">
                <Star className={`w-4 h-4 ${plan.populaire ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`} />
              </button>
              <button onClick={() => handleDupliquer(plan)} className="p-1 hover:bg-gray-100 rounded" title="Dupliquer">
                <Copy className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          )}
        />
      </div>

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le plan"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nom}" ? Les abonnés actuels ne seront pas affectés mais le plan sera masqué.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null, action: null })}
      />
    </div>
  );
}
