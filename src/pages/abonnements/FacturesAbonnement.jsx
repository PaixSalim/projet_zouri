import React, { useState, useEffect } from 'react';
import { X, Eye, CheckCircle, XCircle, DollarSign } from 'lucide-react';

const STATUT_FACTURE_COLORS = {
  BROUILLON: 'bg-gray-100 text-gray-700',
  EMISE: 'bg-blue-100 text-blue-700',
  PAYEE: 'bg-green-100 text-green-700',
  PARTIELLEMENT_PAYEE: 'bg-yellow-100 text-yellow-700',
  EN_RETARD: 'bg-red-100 text-red-700',
  ANNULEE: 'bg-gray-200 text-gray-500 line-through',
};

const STATUT_PAIEMENT_LABELS = {
  EN_ATTENTE: 'En attente', CONFIRME: 'Confirmé', ECHOUE: 'Échoué', REMBOURSE: 'Remboursé',
};

const STATUT_PAIEMENT_COLORS = {
  EN_ATTENTE: 'bg-yellow-100 text-yellow-700',
  CONFIRME: 'bg-green-100 text-green-700',
  ECHOUE: 'bg-red-100 text-red-700',
  REMBOURSE: 'bg-gray-100 text-gray-700',
};

const MODE_PAIEMENT_LABELS = {
  ESPECES: 'Espèces', CHEQUE: 'Chèque', VIREMENT: 'Virement bancaire',
  CARTE: 'Carte bancaire', PRELEVEMENT: 'Prélèvement', AUTRE: 'Autre',
};

export default function FacturesAbonnement() {
  const { casaId } = useCasa();
  const toast = useToast();

  const [factures, setFactures] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedFacture, setSelectedFacture] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [paiements, setPaiements] = useState([]);

  const [showPaiement, setShowPaiement] = useState(false);
  const [paiementForm, setPaiementForm] = useState({ montant: '', modePaiement: 'VIREMENT', referenceExterne: '', notes: '' });
  const [savingPaiement, setSavingPaiement] = useState(false);

  const [confirm, setConfirm] = useState({ open: false, action: null, factureId: null, paiementId: null });

  const loadFactures = async () => {
    setLoading(true);
    try {
      if (casaId) {
        const data = await apiService.getFacturesAbonnementByCasa(casaId, 0, 50);
        setFactures(data?.content || data || []);
      } else {
        setFactures([]);
      }
    } catch {
      toast.error('Impossible de charger les factures');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadFactures(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); });

  const loadPaiements = async (factureId) => {
    try {
      const data = await apiService.getPaiementsAbonnement(factureId);
      setPaiements(data || []);
    } catch {
      setPaiements([]);
    }
  };

  const openDetails = async (facture) => {
    try {
      const data = await apiService.getFactureAbonnementById(facture.id);
      setSelectedFacture(data);
      setShowDetails(true);
      loadPaiements(facture.id);
    } catch {
      toast.error('Impossible de charger les détails');
    }
  };

  const columns = [
    { key: 'numero', title: 'N° Facture', width: '120px' },
    { key: 'dateEmission', title: 'Date émission', width: '120px', type: 'date' },
    { key: 'dateEcheance', title: 'Échéance', width: '120px', type: 'date' },
    {
      key: 'statut', title: 'Statut', width: '140px',
      render: (v) => <span className={`px-2 py-1 text-xs rounded-full ${STATUT_FACTURE_COLORS[v] || ''}`}>{v}</span>,
    },
    { key: 'montantHT', title: 'Montant HT', width: '100px', render: (v) => v != null ? `${v} €` : '-' },
    { key: 'montantTVA', title: 'TVA', width: '80px', render: (v) => v != null ? `${v} €` : '-' },
    { key: 'montantTTC', title: 'TTC', width: '100px', render: (v) => <span className="font-medium">{v != null ? `${v} €` : '-'}</span> },
    { key: 'montantPaye', title: 'Payé', width: '100px', render: (v) => <span className="text-green-600">{v != null ? `${v} €` : '-'}</span> },
    {
      key: 'enRetard', title: 'Retard', width: '60px',
      render: (v) => v ? <span className="text-red-500 text-xs font-medium">RETARD</span> : '-',
    },
  ];

  const handleEmettre = async (id) => {
    try {
      await apiService.emettreFactureAbonnement(id);
      toast.success('Facture émise');
      loadFactures();
      if (selectedFacture?.id === id) openDetails(selectedFacture);
    } catch {
      toast.error('Erreur lors de l\'émission');
    }
  };

  const handleAnnulerFacture = async () => {
    try {
      await apiService.annulerFactureAbonnement(confirm.factureId);
      toast.success('Facture annulée');
      setConfirm({ open: false, action: null, factureId: null, paiementId: null });
      loadFactures();
      setShowDetails(false);
    } catch {
      toast.error('Erreur lors de l\'annulation');
    }
  };

  const handlePaiementSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFacture) return;
    setSavingPaiement(true);
    try {
      await apiService.enregistrerPaiementAbonnement({
        factureId: selectedFacture.id,
        montant: Number(paiementForm.montant),
        modePaiement: paiementForm.modePaiement,
        datePaiement: new Date().toISOString().split('T')[0],
        referenceExterne: paiementForm.referenceExterne || null,
        notes: paiementForm.notes || null,
      });
      toast.success('Paiement enregistré');
      setShowPaiement(false);
      setPaiementForm({ montant: '', modePaiement: 'VIREMENT', referenceExterne: '', notes: '' });
      openDetails(selectedFacture);
      loadFactures();
    } catch (e) {
      toast.error(e.message || 'Erreur lors du paiement');
    } finally {
      setSavingPaiement(false);
    }
  };

  const handleConfirmerPaiement = async (paiementId) => {
    try {
      await apiService.confirmerPaiementAbonnement(paiementId);
      toast.success('Paiement confirmé');
      loadPaiements(selectedFacture.id);
      openDetails(selectedFacture);
      loadFactures();
    } catch {
      toast.error('Erreur lors de la confirmation');
    }
  };

  const handleRefuserPaiement = async (paiementId) => {
    try {
      await apiService.refuserPaiementAbonnement(paiementId);
      toast.success('Paiement refusé');
      loadPaiements(selectedFacture.id);
      loadFactures();
    } catch {
      toast.error('Erreur');
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Factures d'Abonnement</h2>
        </div>
      </div>

      <div className="col-span-12">
        <Table
          data={factures}
          columns={columns}
          loading={loading}
          title="Liste des factures"
          searchable={true}
          searchPlaceholder="Rechercher une facture..."
          emptyMessage="Aucune facture trouvée"
          pagination={true}
          pageSize={15}
          actions={(facture) => (
            <button onClick={() => openDetails(facture)} className="p-1 hover:bg-gray-100 rounded" title="Détails">
              <Eye className="w-4 h-4 text-blue-500" />
            </button>
          )}
        />
      </div>

      {showDetails && selectedFacture && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6 my-8">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-medium">Facture {selectedFacture.numero || `#${selectedFacture.id}`}</h3>
                <span className={`px-2 py-1 text-xs rounded-full mt-1 inline-block ${STATUT_FACTURE_COLORS[selectedFacture.statut] || ''}`}>
                  {selectedFacture.statut}
                </span>
              </div>
              <button onClick={() => setShowDetails(false)}><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
              <div><span className="text-gray-500 text-sm">Date émission:</span> <span className="font-medium ml-1">{selectedFacture.dateEmission || '-'}</span></div>
              <div><span className="text-gray-500 text-sm">Date échéance:</span> <span className="font-medium ml-1">{selectedFacture.dateEcheance || '-'}</span></div>
              <div><span className="text-gray-500 text-sm">Période:</span> <span className="font-medium ml-1">{selectedFacture.periodeDebut || '-'} → {selectedFacture.periodeFin || '-'}</span></div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="p-3 bg-blue-50 rounded-lg text-center">
                <p className="text-xs text-gray-500">Montant HT</p>
                <p className="text-lg font-bold text-blue-700">{selectedFacture.montantHT || 0} €</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg text-center">
                <p className="text-xs text-gray-500">TVA</p>
                <p className="text-lg font-bold text-yellow-700">{selectedFacture.montantTVA || 0} €</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg text-center">
                <p className="text-xs text-gray-500">TTC</p>
                <p className="text-lg font-bold text-purple-700">{selectedFacture.montantTTC || 0} €</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-3 bg-green-50 rounded-lg text-center">
                <p className="text-xs text-gray-500">Payé</p>
                <p className="text-lg font-bold text-green-700">{selectedFacture.montantPaye || 0} €</p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg text-center">
                <p className="text-xs text-gray-500">Restant</p>
                <p className="text-lg font-bold text-red-700">{selectedFacture.montantRestant || 0} €</p>
              </div>
            </div>

            <div className="flex gap-2 mb-4 flex-wrap">
              {selectedFacture.statut === 'BROUILLON' && (
                <button onClick={() => handleEmettre(selectedFacture.id)}
                  className="button text-white bg-blue-600 hover:bg-blue-700 text-sm">
                  Émettre la facture
                </button>
              )}
              {(selectedFacture.statut === 'EMISE' || selectedFacture.statut === 'EN_RETARD' || selectedFacture.statut === 'PARTIELLEMENT_PAYEE') && (
                <button onClick={() => setShowPaiement(true)}
                  className="button text-white bg-green-600 hover:bg-green-700 text-sm">
                  <DollarSign className="w-4 h-4 mr-1 inline" /> Enregistrer un paiement
                </button>
              )}
              {(selectedFacture.statut === 'BROUILLON' || selectedFacture.statut === 'EMISE' || selectedFacture.statut === 'EN_RETARD') && (
                <button onClick={() => setConfirm({ open: true, action: 'annuler_facture', factureId: selectedFacture.id, paiementId: null })}
                  className="button bg-red-100 text-red-700 text-sm">
                  Annuler la facture
                </button>
              )}
            </div>

            {selectedFacture.lignes && selectedFacture.lignes.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Lignes</h4>
                <div className="space-y-1">
                  {selectedFacture.lignes.map(l => (
                    <div key={l.id} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                      <span>{l.description}</span>
                      <span>{l.quantite} × {l.prixUnitaire}€</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-sm font-medium text-gray-700">Paiements ({paiements.length})</h4>
              </div>
              {paiements.length === 0 ? (
                <p className="text-sm text-gray-400">Aucun paiement</p>
              ) : (
                <div className="space-y-2">
                  {paiements.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm">
                      <div>
                        <p className="font-medium">{p.reference || `#${p.id}`}</p>
                        <p className="text-gray-500 text-xs">{p.datePaiement} • {MODE_PAIEMENT_LABELS[p.modePaiement] || p.modePaiement}</p>
                        {p.notes && <p className="text-gray-400 text-xs mt-0.5">{p.notes}</p>}
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{p.montant} €</p>
                        <span className={`px-2 py-0.5 text-xs rounded ${STATUT_PAIEMENT_COLORS[p.statut] || ''}`}>
                          {STATUT_PAIEMENT_LABELS[p.statut] || p.statut}
                        </span>
                      </div>
                      <div className="flex gap-1 ml-2">
                        {p.statut === 'EN_ATTENTE' && (
                          <>
                            <button onClick={() => handleConfirmerPaiement(p.id)} className="p-1 hover:bg-green-100 rounded" title="Confirmer">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            </button>
                            <button onClick={() => handleRefuserPaiement(p.id)} className="p-1 hover:bg-red-100 rounded" title="Refuser">
                              <XCircle className="w-4 h-4 text-red-600" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showPaiement && selectedFacture && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Enregistrer un paiement</h3>
              <button onClick={() => setShowPaiement(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handlePaiementSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Montant</label>
                <input type="number" step="0.01" value={paiementForm.montant}
                  onChange={e => setPaiementForm({ ...paiementForm, montant: e.target.value })}
                  className="input w-full" required placeholder="0.00" max={selectedFacture.montantRestant || selectedFacture.montantTTC} />
                <p className="text-xs text-gray-400 mt-1">Restant dû: {selectedFacture.montantRestant || selectedFacture.montantTTC} €</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mode de paiement</label>
                <select value={paiementForm.modePaiement} onChange={e => setPaiementForm({ ...paiementForm, modePaiement: e.target.value })}
                  className="input w-full">
                  {Object.entries(MODE_PAIEMENT_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Référence externe</label>
                <input type="text" value={paiementForm.referenceExterne}
                  onChange={e => setPaiementForm({ ...paiementForm, referenceExterne: e.target.value })}
                  className="input w-full" placeholder="N° de transaction, chèque..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={paiementForm.notes} onChange={e => setPaiementForm({ ...paiementForm, notes: e.target.value })}
                  className="input w-full" rows={2} />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowPaiement(false)} className="button bg-gray-100 text-gray-700">Annuler</button>
                <button type="submit" disabled={savingPaiement} className="button text-white bg-green-600">
                  {savingPaiement ? 'Enregistrement...' : 'Enregistrer le paiement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open && confirm.action === 'annuler_facture'}
        title="Annuler la facture"
        message="Êtes-vous sûr de vouloir annuler cette facture ? Cette action est irréversible."
        confirmText="Annuler la facture"
        onConfirm={handleAnnulerFacture}
        onCancel={() => setConfirm({ open: false, action: null, factureId: null, paiementId: null })}
      />
    </div>
  );
}
