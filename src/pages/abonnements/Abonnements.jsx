import React, { useState, useEffect } from 'react';
import { Eye, X, RefreshCw, Ban, CheckCircle, ToggleLeft, CreditCard, ArrowRight, BarChart3, Users, Clock, AlertTriangle } from 'lucide-react';

const STATUT_COLORS = {
  ESSAI: 'bg-blue-100 text-blue-700',
  ACTIF: 'bg-green-100 text-green-700',
  EN_RETARD: 'bg-orange-100 text-orange-700',
  SUSPENDU: 'bg-red-100 text-red-700',
  ANNULE: 'bg-gray-100 text-gray-700',
  EXPIRE: 'bg-red-100 text-red-700',
};

const STATUT_LABELS = {
  ESSAI: "Période d'essai",
  ACTIF: 'Actif',
  EN_RETARD: 'Paiement en retard',
  SUSPENDU: 'Suspendu',
  ANNULE: 'Annulé',
  EXPIRE: 'Expiré',
};

const CYCLES = [
  { value: 'MENSUEL', label: 'Mensuel' },
  { value: 'TRIMESTRIEL', label: 'Trimestriel' },
  { value: 'SEMESTRIEL', label: 'Semestriel' },
  { value: 'ANNUEL', label: 'Annuel' },
];

const StatCard = ({ icon, color, count, label, loading, prefix }) => (
  <div className="col-span-12 sm:col-span-6 xl:col-span-3 intro-y">
    <div className="report-box zoom-in">
      <div className="box p-5">
        <div className="flex">
          <i data-feather={icon} className={`report-box__icon ${color}`}></i>
        </div>
        <div className="text-3xl font-bold leading-8 mt-6">
          {loading ? <span className="animate-pulse">...</span> : <>{prefix}{count}</>}
        </div>
        <div className="text-base text-slate-500 mt-1">{label}</div>
      </div>
    </div>
  </div>
);

const MiniStat = ({ label, value, color, icon: Icon }) => (
  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
      {Icon && <Icon className="w-5 h-5" />}
    </div>
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-semibold text-gray-800">{value}</p>
    </div>
  </div>
);

export default function Abonnements() {
  const { casaId } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();

  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState([]);

  const [showSubscribe, setShowSubscribe] = useState(false);
  const [subscribeForm, setSubscribeForm] = useState({ planId: '', cycle: 'MENSUEL', demarrerEssai: false });
  const [subscribing, setSubscribing] = useState(false);

  const [selectedSub, setSelectedSub] = useState(null);
  const [subDetails, setSubDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const [showChangePlan, setShowChangePlan] = useState(false);
  const [changePlanForm, setChangePlanForm] = useState({ nouveauPlanId: '', nouveauCycle: 'MENSUEL', appliquerImmediatement: true });

  const [confirm, setConfirm] = useState({ open: false, action: null, subId: null, motif: '' });

  const computeStats = (list) => {
    const total = list.length;
    const actifs = list.filter(s => s.statut === 'ACTIF').length;
    const essais = list.filter(s => s.statut === 'ESSAI').length;
    const enRetard = list.filter(s => s.statut === 'EN_RETARD').length;
    const suspendus = list.filter(s => s.statut === 'SUSPENDU' || s.statut === 'EXPIRE').length;
    const revenuMensuel = list
      .filter(s => s.statut === 'ACTIF' || s.statut === 'ESSAI')
      .reduce((acc, s) => acc + (Number(s.prixPeriode) || 0), 0);
    return { total, actifs, essais, enRetard, suspendus, revenuMensuel };
  };

  const loadSubscriptions = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getAbonnements(0, 50),
        (id) => apiService.getAbonnementsByCasa(id, 0, 50)
      );
      setSubscriptions(data?.content || data || []);
    } catch {
      toast.error('Impossible de charger les abonnements');
    } finally {
      setLoading(false);
    }
  };

  const loadPlans = async () => {
    try {
      const data = await apiService.getPlansActifs();
      setPlans(data || []);
    } catch {}
  };

  useEffect(() => { loadSubscriptions(); loadPlans(); }, [casaId]);
  useEffect(() => { if (window.feather) window.feather.replace(); });

  const loadDetails = async (id) => {
    setLoadingDetails(true);
    try {
      const data = await apiService.getAbonnementById(id);
      setSubDetails(data);
      setSelectedSub(subscriptions.find(s => s.id === id));
      setShowDetails(true);
    } catch {
      toast.error('Impossible de charger les détails');
    } finally {
      setLoadingDetails(false);
    }
  };

  const stats = computeStats(subscriptions);

  const columns = [
    { key: 'reference', title: 'Réf.', width: '120px' },
    { key: 'casaIntitule', title: 'Entreprise', width: '150px' },
    { key: 'planNom', title: 'Plan', width: '120px' },
    {
      key: 'statut', title: 'Statut', width: '130px',
      render: (v) => <span className={`px-2 py-1 text-xs rounded-full font-medium ${STATUT_COLORS[v] || ''}`}>{STATUT_LABELS[v] || v}</span>,
    },
    { key: 'cycle', title: 'Cycle', width: '100px' },
    { key: 'prixPeriode', title: 'Prix', width: '80px', render: (v) => v != null ? `${v} €` : '-' },
    { key: 'prochaineDateFacturation', title: 'Prochaine fact.', width: '130px', type: 'datetime' },
    {
      key: 'joursRestants', title: 'Jours rest.', width: '90px',
      render: (v) => v != null ? <span className={v < 7 ? 'text-red-600 font-medium' : ''}>{v}</span> : '-',
    },
    {
      key: 'operationnel', title: 'OK', width: '60px',
      render: (v) => v ? <CheckCircle className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />,
    },
  ];

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!casaId) { toast.warning('Sélectionnez une entreprise'); return; }
    setSubscribing(true);
    try {
      await apiService.souscrireAbonnement({ ...subscribeForm, casaId, planId: Number(subscribeForm.planId) });
      toast.success('Abonnement souscrit avec succès');
      setShowSubscribe(false);
      setSubscribeForm({ planId: '', cycle: 'MENSUEL', demarrerEssai: false });
      loadSubscriptions();
    } catch (e) {
      toast.error(e.message || 'Erreur lors de la souscription');
    } finally {
      setSubscribing(false);
    }
  };

  const handleChangePlan = async (e) => {
    e.preventDefault();
    try {
      await apiService.changerPlanAbonnement(selectedSub.id, {
        nouveauPlanId: Number(changePlanForm.nouveauPlanId),
        nouveauCycle: changePlanForm.nouveauCycle,
        appliquerImmediatement: changePlanForm.appliquerImmediatement,
      });
      toast.success('Plan changé avec succès');
      setShowChangePlan(false);
      loadSubscriptions();
      loadDetails(selectedSub.id);
    } catch (e) {
      toast.error(e.message || 'Erreur lors du changement de plan');
    }
  };

  const handleAnnuler = async () => {
    try {
      await apiService.annulerAbonnement(confirm.subId, confirm.motif);
      toast.success('Abonnement annulé');
      setConfirm({ open: false, action: null, subId: null, motif: '' });
      setShowDetails(false);
      loadSubscriptions();
    } catch (e) {
      toast.error(e.message || 'Erreur');
    }
  };

  const handleSuspendre = async () => {
    try {
      await apiService.suspendreAbonnement(confirm.subId, confirm.motif);
      toast.success('Abonnement suspendu');
      setConfirm({ open: false, action: null, subId: null, motif: '' });
      loadSubscriptions();
      if (subDetails) loadDetails(subDetails.id);
    } catch (e) {
      toast.error(e.message || 'Erreur');
    }
  };

  const handleReactiver = async (id) => {
    try {
      await apiService.reactiverAbonnement(id);
      toast.success('Abonnement réactivé');
      loadSubscriptions();
      if (subDetails) loadDetails(id);
    } catch (e) {
      toast.error(e.message || 'Erreur');
    }
  };

  const handleToggleRenouvellement = async (id) => {
    try {
      await apiService.toggleRenouvellementAbonnement(id);
      toast.success('Renouvellement automatique mis à jour');
      loadSubscriptions();
      if (subDetails) loadDetails(id);
    } catch (e) {
      toast.error(e.message || 'Erreur');
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Abonnements</h2>
          <div className="ml-auto flex items-center gap-2">
            {casaId && (
              <button onClick={() => setShowSubscribe(true)} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2">
                <CreditCard className="w-4 h-4 mr-2 inline" />
                Souscrire
              </button>
            )}
            <button onClick={loadSubscriptions} className="button bg-gray-100 text-gray-700 hover:bg-gray-200">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="col-span-12 mt-2">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Vue d'ensemble</h2>
        </div>
        <div className="grid grid-cols-12 gap-6 mt-5">
          <StatCard icon="bar-chart-2" color="text-theme-1"  count={stats.total}      label="Total abonnements"        loading={loading} />
          <StatCard icon="check-circle" color="text-theme-3" count={stats.actifs}     label="Actifs"                   loading={loading} />
          <StatCard icon="clock"  color="text-theme-12"      count={stats.essais}     label="Période d'essai"         loading={loading} />
          <StatCard icon="dollar-sign" color="text-theme-9"  count={stats.revenuMensuel} label="Revenu mensuel (€)"   loading={loading} prefix="~" />
        </div>
      </div>

      {stats.enRetard > 0 && (
        <div className="col-span-12 intro-y">
          <div className="box p-4 border-l-4 border-orange-400 bg-orange-50 bg-opacity-30">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-500 flex-none" />
              <p className="text-sm text-orange-800">
                <span className="font-semibold">{stats.enRetard} abonnement(s)</span> en retard de paiement.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Liste des abonnements</h2>
          {!loading && <span className="text-sm text-slate-400">{subscriptions.length} enregistrement(s)</span>}
        </div>
        <div className="mt-5">
          <Table
            data={subscriptions}
            columns={columns}
            loading={loading}
            searchable={true}
            searchPlaceholder="Rechercher un abonnement..."
            emptyMessage="Aucun abonnement trouvé"
            pagination={true}
            pageSize={15}
            actions={(sub) => (
              <button onClick={() => loadDetails(sub.id)} className="p-1 hover:bg-gray-100 rounded" title="Détails">
                <Eye className="w-4 h-4 text-blue-500" />
              </button>
            )}
          />
        </div>
      </div>

      {showSubscribe && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 animate__animated animate__fadeIn">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-semibold text-slate-800">Nouvel abonnement</h3>
                <p className="text-sm text-slate-400 mt-0.5">Souscrire à un plan pour l'entreprise</p>
              </div>
              <button onClick={() => setShowSubscribe(false)} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubscribe} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Plan</label>
                <select value={subscribeForm.planId} onChange={e => setSubscribeForm({ ...subscribeForm, planId: e.target.value })}
                  className="input w-full" required>
                  <option value="">Sélectionnez un plan...</option>
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>{p.nom} - {p.prixMensuel} {p.devise || 'EUR'}/mois</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Cycle de facturation</label>
                <select value={subscribeForm.cycle} onChange={e => setSubscribeForm({ ...subscribeForm, cycle: e.target.value })}
                  className="input w-full">
                  {CYCLES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">
                <input type="checkbox" checked={subscribeForm.demarrerEssai} onChange={e => setSubscribeForm({ ...subscribeForm, demarrerEssai: e.target.checked })} className="rounded" />
                <span className="text-sm font-medium text-blue-800">Démarrer par une période d'essai</span>
              </label>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => setShowSubscribe(false)} className="button bg-gray-100 text-gray-700 hover:bg-gray-200">Annuler</button>
                <button type="submit" disabled={subscribing} className="button text-white bg-theme-1 hover:bg-theme-2">
                  {subscribing ? (
                    <><RefreshCw className="w-4 h-4 mr-2 inline animate-spin" /> Souscription...</>
                  ) : 'Souscrire'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetails && subDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl p-6 my-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-semibold text-slate-800">Abonnement {subDetails.reference}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full font-medium ${STATUT_COLORS[subDetails.statut] || ''}`}>
                    {STATUT_LABELS[subDetails.statut] || subDetails.statut}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-0.5">{subDetails.casaIntitule || subDetails.entreprise}</p>
              </div>
              <button onClick={() => setShowDetails(false)} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
              <MiniStat label="Plan" value={subDetails.plan?.nom || '-'} color="bg-indigo-100 text-indigo-600" icon={BarChart3} />
              <MiniStat label="Cycle" value={subDetails.cycle || '-'} color="bg-blue-100 text-blue-600" icon={Clock} />
              <MiniStat label="Prix / période" value={`${subDetails.prixPeriode} ${subDetails.devise || 'EUR'}`} color="bg-green-100 text-green-600" icon={CreditCard} />
              <MiniStat label="Début" value={subDetails.dateDebut ? new Date(subDetails.dateDebut).toLocaleDateString() : '-'} color="bg-gray-100 text-gray-600" icon={Clock} />
              <MiniStat label="Fin" value={subDetails.dateFin ? new Date(subDetails.dateFin).toLocaleDateString() : '-'} color="bg-orange-100 text-orange-600" icon={Clock} />
              <MiniStat label="Prochaine fact." value={subDetails.prochaineDateFacturation ? new Date(subDetails.prochaineDateFacturation).toLocaleDateString() : '-'} color="bg-purple-100 text-purple-600" icon={CreditCard} />
              <MiniStat label="Jours restants" value={subDetails.joursRestants != null ? String(subDetails.joursRestants) : '-'} color={subDetails.joursRestants < 7 ? "bg-red-100 text-red-600" : "bg-teal-100 text-teal-600"} icon={Clock} />
              <MiniStat label="Renouvellement auto" value={subDetails.renouvellementAuto ? 'Oui' : 'Non'} color={subDetails.renouvellementAuto ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"} icon={RefreshCw} />
              <MiniStat label="Utilisateurs max" value={subDetails.utilisateursMax != null ? String(subDetails.utilisateursMax) : '-'} color="bg-blue-100 text-blue-600" icon={Users} />
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-blue-50 rounded-xl text-center">
                <p className="text-xs text-gray-500 mb-1">Total facturé</p>
                <p className="text-2xl font-bold text-blue-700">{subDetails.totalFacture || 0} {subDetails.devise || 'EUR'}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl text-center">
                <p className="text-xs text-gray-500 mb-1">Total payé</p>
                <p className="text-2xl font-bold text-green-700">{subDetails.totalPaye || 0} {subDetails.devise || 'EUR'}</p>
              </div>
              <div className="p-4 bg-orange-50 rounded-xl text-center">
                <p className="text-xs text-gray-500 mb-1">Solde restant</p>
                <p className="text-2xl font-bold text-orange-700">{subDetails.soldeRestant || 0} {subDetails.devise || 'EUR'}</p>
              </div>
            </div>

            {subDetails.modulesInclus && subDetails.modulesInclus.size > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Modules inclus</h4>
                <div className="flex flex-wrap gap-2">
                  {[...subDetails.modulesInclus].map(m => (
                    <span key={m} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-lg">{m}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 flex-wrap mb-6 pt-4 border-t">
              {(subDetails.statut === 'ACTIF' || subDetails.statut === 'ESSAI' || subDetails.statut === 'EN_RETARD') && (
                <>
                  <button onClick={() => { setShowChangePlan(true); setShowDetails(false); }}
                    className="button text-white bg-indigo-600 hover:bg-indigo-700 text-sm">
                    <ArrowRight className="w-4 h-4 mr-1 inline" /> Changer de plan
                  </button>
                  <button onClick={() => handleToggleRenouvellement(subDetails.id)}
                    className="button bg-gray-100 text-gray-700 text-sm hover:bg-gray-200">
                    <ToggleLeft className="w-4 h-4 mr-1 inline" />
                    {subDetails.renouvellementAuto ? 'Désactiver' : 'Activer'} renouvellement
                  </button>
                  <button onClick={() => setConfirm({ open: true, action: 'annuler', subId: subDetails.id, motif: '' })}
                    className="button bg-red-100 text-red-700 text-sm hover:bg-red-200">
                    <Ban className="w-4 h-4 mr-1 inline" /> Annuler
                  </button>
                </>
              )}
              {subDetails.statut === 'SUSPENDU' && (
                <button onClick={() => handleReactiver(subDetails.id)}
                  className="button bg-green-100 text-green-700 text-sm hover:bg-green-200">
                  <RefreshCw className="w-4 h-4 mr-1 inline" /> Réactiver
                </button>
              )}
              {(subDetails.statut === 'ACTIF' || subDetails.statut === 'EN_RETARD') && (
                <button onClick={() => setConfirm({ open: true, action: 'suspendre', subId: subDetails.id, motif: '' })}
                  className="button bg-orange-100 text-orange-700 text-sm hover:bg-orange-200">
                  Suspendre
                </button>
              )}
            </div>

            {subDetails.factures && subDetails.factures.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Factures ({subDetails.factures.length})</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {subDetails.factures.map(f => (
                    <div key={f.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm hover:bg-gray-100 transition-colors">
                      <span className="font-medium">{f.numero || `#${f.id}`}</span>
                      <span className="font-semibold">{f.montantTTC} {f.devise || 'EUR'}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${f.statut === 'PAYEE' ? 'bg-green-100 text-green-700' : f.statut === 'EMISE' ? 'bg-blue-100 text-blue-700' : f.statut === 'EN_RETARD' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>{f.statut}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {subDetails.historiques && subDetails.historiques.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Historique</h4>
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {subDetails.historiques.map(h => (
                    <div key={h.id} className="text-xs text-gray-600 p-2 bg-gray-50 rounded">
                      <span className="text-gray-400">{h.dateChangement ? new Date(h.dateChangement).toLocaleDateString() : ''}</span>
                      {' '}
                      <span className="font-medium">{h.typeChangement}</span>:
                      <span className="text-gray-500"> {h.ancienPlan || h.ancienStatut || '—'}</span>
                      <ArrowRight className="w-3 h-3 inline mx-1 text-gray-300" />
                      <span className="font-medium">{h.nouveauPlan || h.nouveauStatut}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showChangePlan && selectedSub && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-semibold text-slate-800">Changer de plan</h3>
                <p className="text-sm text-slate-400 mt-0.5">{selectedSub.reference} — {selectedSub.planNom}</p>
              </div>
              <button onClick={() => { setShowChangePlan(false); setShowDetails(true); }} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleChangePlan} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nouveau plan</label>
                <select value={changePlanForm.nouveauPlanId} onChange={e => setChangePlanForm({ ...changePlanForm, nouveauPlanId: e.target.value })}
                  className="input w-full" required>
                  <option value="">Sélectionnez un plan...</option>
                  {(plans || []).filter(p => p.id !== subDetails?.plan?.id).map(p => (
                    <option key={p.id} value={p.id}>{p.nom} - {p.prixMensuel}€/mois</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nouveau cycle</label>
                <select value={changePlanForm.nouveauCycle} onChange={e => setChangePlanForm({ ...changePlanForm, nouveauCycle: e.target.value })}
                  className="input w-full">
                  {CYCLES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-3 p-3 bg-indigo-50 rounded-lg cursor-pointer hover:bg-indigo-100 transition-colors">
                <input type="checkbox" checked={changePlanForm.appliquerImmediatement}
                  onChange={e => setChangePlanForm({ ...changePlanForm, appliquerImmediatement: e.target.checked })} className="rounded" />
                <span className="text-sm font-medium text-indigo-800">Appliquer immédiatement (au lieu de la prochaine facturation)</span>
              </label>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => setShowChangePlan(false)} className="button bg-gray-100 text-gray-700 hover:bg-gray-200">Annuler</button>
                <button type="submit" className="button text-white bg-indigo-600 hover:bg-indigo-700">Changer le plan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open && confirm.action === 'annuler'}
        title="Annuler l'abonnement"
        message="Êtes-vous sûr de vouloir annuler cet abonnement ? L'accès aux fonctionnalités sera désactivé à la fin de la période en cours."
        confirmText="Annuler l'abonnement"
        onConfirm={handleAnnuler}
        onCancel={() => setConfirm({ open: false, action: null, subId: null, motif: '' })}
      >
        <div className="mt-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Motif (optionnel)</label>
          <textarea value={confirm.motif} onChange={e => setConfirm({ ...confirm, motif: e.target.value })}
            className="input w-full" rows={2} placeholder="Raison de l'annulation..." />
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        isOpen={confirm.open && confirm.action === 'suspendre'}
        title="Suspendre l'abonnement"
        message="Voulez-vous suspendre cet abonnement ? L'entreprise perdra temporairement l'accès aux fonctionnalités."
        confirmText="Suspendre"
        onConfirm={handleSuspendre}
        onCancel={() => setConfirm({ open: false, action: null, subId: null, motif: '' })}
      >
        <div className="mt-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Motif</label>
          <textarea value={confirm.motif} onChange={e => setConfirm({ ...confirm, motif: e.target.value })}
            className="input w-full" rows={2} placeholder="Raison de la suspension..." />
        </div>
      </ConfirmDialog>
    </div>
  );
}
