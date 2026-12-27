import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw, Eye, X, ArrowRight, Ban, ToggleLeft, AlertTriangle } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import abonnementService from '../services/abonnementService';
import planService from '../services/planService';
import { tenantService } from '../../tenants/services/tenantService';
import {
  CYCLE_LABELS,
  CYCLE_OPTIONS,
  STATUT_ABONNEMENT_LABELS,
  type AbonnementDTO,
  type AbonnementSummaryDTO,
  type CycleFacturationType,
  type PlanDTO,
  type StatutAbonnementType,
} from '../types/abonnement';
import type { CasaDTO } from '../../tenants/types/casa';

import { getApiErrorMessage } from '../../../utils/apiError';
const statutBadge = (statut: StatutAbonnementType | undefined): string => {
  switch (statut) {
    case 'ESSAI':
      return 'bg-blue-100 text-blue-700';
    case 'ACTIF':
      return 'bg-green-100 text-green-700';
    case 'EN_RETARD':
      return 'bg-orange-100 text-orange-700';
    case 'SUSPENDU':
      return 'bg-red-100 text-red-700';
    case 'ANNULE':
      return 'bg-gray-100 text-gray-700';
    case 'EXPIRE':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const isActifEtat = (statut?: StatutAbonnementType): boolean =>
  statut === 'ACTIF' || statut === 'ESSAI' || statut === 'EN_RETARD';

const Abonnements: React.FC = () => {
  const toast = useToast();
  const { casaId } = useCasa();

  const [subscriptions, setSubscriptions] = useState<AbonnementSummaryDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<PlanDTO[]>([]);
  const [casas, setCasas] = useState<CasaDTO[]>([]);

  const [showSubscribe, setShowSubscribe] = useState(false);
  const [subscribeCasaId, setSubscribeCasaId] = useState<number>(0);
  const [subscribePlanId, setSubscribePlanId] = useState<number>(0);
  const [subscribeCycle, setSubscribeCycle] = useState<CycleFacturationType>('MENSUEL');
  const [demarrerEssai, setDemarrerEssai] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  const [detail, setDetail] = useState<AbonnementDTO | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [changePlanFor, setChangePlanFor] = useState<AbonnementDTO | AbonnementSummaryDTO | null>(null);
  const [nouveauPlanId, setNouveauPlanId] = useState<number>(0);
  const [nouveauCycle, setNouveauCycle] = useState<CycleFacturationType>('MENSUEL');
  const [appliquerImmediatement, setAppliquerImmediatement] = useState(true);

  const [motifConfirm, setMotifConfirm] = useState<{
    open: boolean;
    action: 'annuler' | 'suspendre';
    item: AbonnementSummaryDTO | null;
    motif: string;
  }>({ open: false, action: 'annuler', item: null, motif: '' });

  const loadSubscriptions = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = casaId
        ? await abonnementService.getByCasa(casaId)
        : await abonnementService.getAll();
      setSubscriptions(data?.content || []);
    } catch (error) {
      console.error('Erreur chargement abonnements:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les abonnements'));
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  }, [casaId, toast]);

  const loadOptions = useCallback(async (): Promise<void> => {
    try {
      const [plansData, casasData] = await Promise.all([
        planService.findAllActifs().catch(() => []),
        tenantService.getAll(0, 100).catch(() => ({ content: [] as CasaDTO[] })),
      ]);
      setPlans(plansData || []);
      setCasas(casasData?.content || []);
    } catch (error) {
      console.error('Erreur chargement options:', error);
    }
  }, []);

  useEffect(() => {
    loadSubscriptions();
    loadOptions();
  }, [loadSubscriptions, loadOptions]);

  const openDetails = useCallback(
    async (id: number): Promise<void> => {
      setLoadingDetail(true);
      try {
        const data = await abonnementService.findById(id);
        setDetail(data);
        setDetailOpen(true);
      } catch (error) {
        console.error('Erreur chargement détails:', error);
        toast.error(getApiErrorMessage(error, 'Impossible de charger les détails'));
      } finally {
        setLoadingDetail(false);
      }
    },
    [toast]
  );

  const handleSubscribe = useCallback(async (): Promise<void> => {
    if (subscribePlanId <= 0) {
      toast.error('Sélectionnez un plan');
      return;
    }
    const targetCasaId = casaId ?? subscribeCasaId;
    if (!targetCasaId) {
      toast.error('Sélectionnez une entreprise (casa)');
      return;
    }
    setSubscribing(true);
    try {
      await abonnementService.souscrire({
        casaId: Number(targetCasaId),
        planId: Number(subscribePlanId),
        cycle: subscribeCycle,
        demarrerEssai,
      });
      toast.success('Abonnement souscrit avec succès');
      setShowSubscribe(false);
      setSubscribePlanId(0);
      setSubscribeCasaId(0);
      setDemarrerEssai(false);
      await loadSubscriptions();
    } catch (error) {
      console.error('Erreur souscription:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la souscription (abonnement déjà actif ?)'));
    } finally {
      setSubscribing(false);
    }
  }, [casaId, demarrerEssai, loadSubscriptions, subscribeCasaId, subscribeCycle, subscribePlanId, toast]);

  const openChangePlan = useCallback(
    (item: AbonnementDTO | AbonnementSummaryDTO): void => {
      setChangePlanFor(item);
      setNouveauPlanId(0);
      setNouveauCycle('MENSUEL');
      setAppliquerImmediatement(true);
    },
    []
  );

  const handleChangePlan = useCallback(async (): Promise<void> => {
    if (!changePlanFor?.id || nouveauPlanId <= 0) {
      toast.error('Sélectionnez un nouveau plan');
      return;
    }
    try {
      const updated = await abonnementService.changerPlan(changePlanFor.id, {
        nouveauPlanId: Number(nouveauPlanId),
        nouveauCycle,
        appliquerImmediatement,
      });
      toast.success('Plan changé avec succès');
      setChangePlanFor(null);
      await loadSubscriptions();
      if (detail?.id === changePlanFor.id) {
        setDetail(updated);
      }
    } catch (error) {
      console.error('Erreur changement plan:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors du changement de plan'));
    }
  }, [appliquerImmediatement, changePlanFor, detail?.id, loadSubscriptions, nouveauCycle, nouveauPlanId, toast]);

  const toggleRenouvellement = useCallback(
    async (id: number): Promise<void> => {
      try {
        await abonnementService.toggleRenouvellementAuto(id);
        toast.success('Renouvellement automatique mis à jour');
        await loadSubscriptions();
      } catch (error) {
        console.error('Erreur renouvellement auto:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de la mise à jour'));
      }
    },
    [loadSubscriptions, toast]
  );

  const reactiver = useCallback(
    async (id: number): Promise<void> => {
      try {
        await abonnementService.reactiver(id);
        toast.success('Abonnement réactivé');
        await loadSubscriptions();
      } catch (error) {
        console.error('Erreur réactivation:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de la réactivation'));
      }
    },
    [loadSubscriptions, toast]
  );

  const handleMotifConfirm = useCallback(async (): Promise<void> => {
    if (!motifConfirm.item?.id) {
      return;
    }
    try {
      if (motifConfirm.action === 'annuler') {
        await abonnementService.annuler(motifConfirm.item.id, motifConfirm.motif || undefined);
        toast.success('Abonnement annulé');
      } else {
        await abonnementService.suspendre(motifConfirm.item.id, motifConfirm.motif || undefined);
        toast.success('Abonnement suspendu');
      }
      setMotifConfirm({ open: false, action: 'annuler', item: null, motif: '' });
      setDetailOpen(false);
      await loadSubscriptions();
    } catch (error) {
      console.error('Erreur motif action:', error);
      toast.error(getApiErrorMessage(error, "Erreur lors de l'opération"));
    }
  }, [loadSubscriptions, motifConfirm.action, motifConfirm.item, motifConfirm.motif, toast]);

  const stats = useMemo(() => {
    const total = subscriptions.length;
    const actifs = subscriptions.filter((s) => s.statut === 'ACTIF').length;
    const essais = subscriptions.filter((s) => s.statut === 'ESSAI').length;
    const enRetard = subscriptions.filter((s) => s.statut === 'EN_RETARD').length;
    const revenuMensuel = subscriptions
      .filter((s) => s.statut === 'ACTIF' || s.statut === 'ESSAI')
      .reduce((acc, s) => acc + (Number(s.prixPeriode) || 0), 0);
    return { total, actifs, essais, enRetard, revenuMensuel };
  }, [subscriptions]);

  const columns: Column<AbonnementSummaryDTO>[] = useMemo(
    () => [
      { key: 'reference', title: 'Réf.', width: '130px' },
      { key: 'casaIntitule', title: 'Entreprise', width: '180px' },
      { key: 'planNom', title: 'Plan', width: '150px' },
      {
        key: 'statut',
        title: 'Statut',
        width: '160px',
        render: (value: unknown) => {
          const statut = value as StatutAbonnementType;
          return (
            <span className={`px-2 py-1 text-xs rounded-full font-medium ${statutBadge(statut)}`}>
              {STATUT_ABONNEMENT_LABELS[statut] ?? String(value ?? '-')}
            </span>
          );
        },
      },
      {
        key: 'cycle',
        title: 'Cycle',
        width: '110px',
        render: (value: unknown) =>
          CYCLE_LABELS[value as CycleFacturationType] ?? String(value ?? '-'),
      },
      {
        key: 'prixPeriode',
        title: 'Prix',
        width: '90px',
        render: (value: unknown, item: { devise?: string }) =>
          value !== undefined && value !== null ? `${value} ${item.devise || 'XOF'}` : '-',
      },
      {
        key: 'prochaineDateFacturation',
        title: 'Prochaine fact.',
        width: '140px',
        type: 'datetime',
      },
      {
        key: 'joursRestants',
        title: 'Jours rest.',
        width: '90px',
        render: (value: unknown) =>
          value !== undefined && value !== null ? (
            <span className={Number(value) < 7 ? 'text-red-600 font-medium' : ''}>
              {String(value)}
            </span>
          ) : (
            '-'
          ),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Abonnements</h2>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSubscribe(true)}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Souscrire</span>
            </button>
            <button
              type="button"
              onClick={loadSubscriptions}
              className="button bg-gray-100 text-gray-700 hover:bg-gray-200"
              title="Actualiser"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="col-span-12 intro-y">
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mt-5">
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8">{loading ? '...' : stats.total}</div>
            <div className="text-base text-slate-500 mt-1">Total abonnements</div>
          </div>
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8 text-theme-3">{loading ? '...' : stats.actifs}</div>
            <div className="text-base text-slate-500 mt-1">Actifs</div>
          </div>
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8 text-theme-12">{loading ? '...' : stats.essais}</div>
            <div className="text-base text-slate-500 mt-1">Période d'essai</div>
          </div>
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8 text-theme-9">{stats.revenuMensuel} F CFA</div>
            <div className="text-base text-slate-500 mt-1">Revenu mensuel (est.)</div>
          </div>
        </div>
      </div>

      {stats.enRetard > 0 && (
        <div className="col-span-12 intro-y">
          <div className="box p-4 border-l-4 border-orange-400 bg-orange-50 bg-opacity-30">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-500 flex-none" />
              <p className="text-sm text-orange-800">
                <span className="font-semibold">{stats.enRetard} abonnement(s)</span> en retard de
                paiement.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="col-span-12">
        <Table
          data={subscriptions}
          columns={columns}
          loading={loading}
          title="Liste des abonnements"
          searchable={true}
          searchPlaceholder="Rechercher un abonnement..."
          emptyMessage="Aucun abonnement trouvé"
          pagination={true}
          pageSize={15}
          customActions={(sub) => (
            <div className="flex gap-1 flex-none items-center">
              <button
                type="button"
                onClick={() => openDetails(sub.id)}
                className="p-1 hover:bg-gray-100 rounded"
                title="Détails"
              >
                <Eye className="w-4 h-4 text-blue-500" />
              </button>
              {isActifEtat(sub.statut) && (
                <>
                  <button
                    type="button"
                    onClick={() => openChangePlan(sub)}
                    className="p-1 hover:bg-gray-100 rounded"
                    title="Changer de plan"
                  >
                    <ArrowRight className="w-4 h-4 text-indigo-500" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleRenouvellement(sub.id)}
                    className="p-1 hover:bg-gray-100 rounded"
                    title="Toggle renouvellement automatique"
                  >
                    <ToggleLeft className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setMotifConfirm({ open: true, action: 'annuler', item: sub, motif: '' })
                    }
                    className="p-1 hover:bg-gray-100 rounded"
                    title="Annuler"
                  >
                    <Ban className="w-4 h-4 text-red-500" />
                  </button>
                </>
              )}
              {sub.statut === 'SUSPENDU' && (
                <button
                  type="button"
                  onClick={() => reactiver(sub.id)}
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Réactiver"
                >
                  <RefreshCw className="w-4 h-4 text-green-500" />
                </button>
              )}
            </div>
          )}
        />
      </div>

      {showSubscribe && (
        <div className="fixed inset-0 z-[9999] bg-black bg-opacity-60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 my-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-semibold text-slate-800">Nouvel abonnement</h3>
                <p className="text-sm text-slate-400 mt-0.5">Souscrire à un plan pour une entreprise</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSubscribe(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-5">
              {!casaId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Entreprise (casa)
                  </label>
                  <select
                    value={subscribeCasaId}
                    onChange={(e) => setSubscribeCasaId(Number(e.target.value))}
                    className="input w-full"
                  >
                    <option value={0}>Sélectionnez une entreprise...</option>
                    {casas.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.intituleCasa ?? c.codeCasa ?? c.id}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Plan</label>
                <select
                  value={subscribePlanId}
                  onChange={(e) => setSubscribePlanId(Number(e.target.value))}
                  className="input w-full"
                >
                  <option value={0}>Sélectionnez un plan...</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nom} — {p.prixMensuel ?? 0} {p.devise || 'XOF'}/mois
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Cycle de facturation
                </label>
                <select
                  value={subscribeCycle}
                  onChange={(e) => setSubscribeCycle(e.target.value as CycleFacturationType)}
                  className="input w-full"
                >
                  {CYCLE_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={demarrerEssai}
                  onChange={(e) => setDemarrerEssai(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm font-medium text-blue-800">
                  Démarrer par une période d'essai
                </span>
              </label>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowSubscribe(false)}
                  className="button bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={subscribing}
                  onClick={handleSubscribe}
                  className="button text-white bg-theme-1 hover:bg-theme-2"
                >
                  {subscribing ? 'Souscription...' : 'Souscrire'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {changePlanFor && (
        <div className="fixed inset-0 z-[9999] bg-black bg-opacity-60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-semibold text-slate-800">Changer de plan</h3>
                <p className="text-sm text-slate-400 mt-0.5">
                  {changePlanFor.reference} — {changePlanFor.planNom}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChangePlanFor(null)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nouveau plan</label>
                <select
                  value={nouveauPlanId}
                  onChange={(e) => setNouveauPlanId(Number(e.target.value))}
                  className="input w-full"
                >
                  <option value={0}>Sélectionnez un plan...</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nom} — {p.prixMensuel ?? 0} {p.devise || 'XOF'}/mois
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nouveau cycle</label>
                <select
                  value={nouveauCycle}
                  onChange={(e) => setNouveauCycle(e.target.value as CycleFacturationType)}
                  className="input w-full"
                >
                  {CYCLE_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-3 p-3 bg-indigo-50 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={appliquerImmediatement}
                  onChange={(e) => setAppliquerImmediatement(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm font-medium text-indigo-800">
                  Appliquer immédiatement (au lieu de la prochaine facturation)
                </span>
              </label>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setChangePlanFor(null)}
                  className="button bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleChangePlan}
                  className="button text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  Changer le plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {detailOpen && detail && (
        <div className="fixed inset-0 z-[9999] bg-black bg-opacity-60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl p-6 my-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-semibold text-slate-800">Abonnement {detail.reference}</h3>
                  <span
                    className={`px-2 py-1 text-xs rounded-full font-medium ${statutBadge(detail.statut)}`}
                  >
                    {detail.statutLabel ?? STATUT_ABONNEMENT_LABELS[detail.statut ?? 'ANNULE'] ?? detail.statut}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-0.5">
                  {detail.casa?.intituleCasa ?? detail.casa?.codeCasa ?? ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetail ? (
              <p className="text-sm text-slate-400">Chargement des détails...</p>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Plan</p>
                    <p className="text-sm font-semibold text-gray-800">{detail.plan?.nom ?? '-'}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Cycle</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {CYCLE_LABELS[detail.cycle ?? 'MENSUEL'] ?? detail.cycle}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Prix / période</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {detail.prixPeriode ?? 0} {detail.devise || 'XOF'}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Début</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {detail.dateDebut ? new Date(detail.dateDebut).toLocaleDateString() : '-'}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Fin</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {detail.dateFin ? new Date(detail.dateFin).toLocaleDateString() : '-'}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Prochaine fact.</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {detail.prochaineDateFacturation
                        ? new Date(detail.prochaineDateFacturation).toLocaleDateString()
                        : '-'}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Jours restants</p>
                    <p
                      className={`text-sm font-semibold ${
                        (detail.joursRestants ?? 0) < 7 ? 'text-red-600' : 'text-gray-800'
                      }`}
                    >
                      {detail.joursRestants != null ? String(detail.joursRestants) : '-'}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Renouvellement auto</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {detail.renouvellementAuto ? 'Oui' : 'Non'}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Utilisateurs max</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {detail.utilisateursMax != null ? String(detail.utilisateursMax) : '-'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-blue-50 rounded-xl text-center">
                    <p className="text-xs text-gray-500 mb-1">Total facturé</p>
                    <p className="text-2xl font-bold text-blue-700">
                      {detail.totalFacture ?? 0} {detail.devise || 'XOF'}
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-xl text-center">
                    <p className="text-xs text-gray-500 mb-1">Total payé</p>
                    <p className="text-2xl font-bold text-green-700">
                      {detail.totalPaye ?? 0} {detail.devise || 'XOF'}
                    </p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-xl text-center">
                    <p className="text-xs text-gray-500 mb-1">Solde restant</p>
                    <p className="text-2xl font-bold text-orange-700">
                      {detail.soldeRestant ?? 0} {detail.devise || 'XOF'}
                    </p>
                  </div>
                </div>

                {Array.isArray(detail.modulesInclus) && detail.modulesInclus.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Modules inclus</h4>
                    <div className="flex flex-wrap gap-2">
                      {detail.modulesInclus.map((m) => (
                        <span
                          key={m}
                          className="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-lg"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2 flex-wrap mb-6 pt-4 border-t">
                  {isActifEtat(detail.statut) && (
                    <>
                      <button
                        type="button"
                        onClick={() => openChangePlan(detail)}
                        className="button text-white bg-indigo-600 hover:bg-indigo-700 text-sm"
                      >
                        <ArrowRight className="w-4 h-4 mr-1 inline" /> Changer de plan
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleRenouvellement(detail.id)}
                        className="button bg-gray-100 text-gray-700 text-sm hover:bg-gray-200"
                      >
                        <ToggleLeft className="w-4 h-4 mr-1 inline" />
                        {detail.renouvellementAuto ? 'Désactiver' : 'Activer'} le renouvellement
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setMotifConfirm({
                            open: true,
                            action: 'suspendre',
                            item: { id: detail.id },
                            motif: '',
                          })
                        }
                        className="button bg-orange-100 text-orange-700 text-sm hover:bg-orange-200"
                      >
                        Suspendre
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setMotifConfirm({
                            open: true,
                            action: 'annuler',
                            item: { id: detail.id },
                            motif: '',
                          })
                        }
                        className="button bg-red-100 text-red-700 text-sm hover:bg-red-200"
                      >
                        <Ban className="w-4 h-4 mr-1 inline" /> Annuler
                      </button>
                    </>
                  )}
                  {detail.statut === 'SUSPENDU' && (
                    <button
                      type="button"
                      onClick={() => reactiver(detail.id)}
                      className="button bg-green-100 text-green-700 text-sm hover:bg-green-200"
                    >
                      <RefreshCw className="w-4 h-4 mr-1 inline" /> Réactiver
                    </button>
                  )}
                </div>

                {Array.isArray(detail.factures) && detail.factures.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Factures ({detail.factures.length})
                    </h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {detail.factures.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm"
                        >
                          <span className="font-medium">{f.numero ?? `#${f.id}`}</span>
                          <span className="font-semibold">
                            {f.montantTTC ?? 0} {f.devise || 'XOF'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${
                              f.statut === 'PAYEE'
                                ? 'bg-green-100 text-green-700'
                                : f.statut === 'EMISE'
                                  ? 'bg-blue-100 text-blue-700'
                                  : f.statut === 'EN_RETARD'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {f.statut ?? '-'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(detail.historiques) && detail.historiques.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Historique</h4>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {detail.historiques.map((h, idx) => (
                        <div key={h.id ?? idx} className="text-xs text-gray-600 p-2 bg-gray-50 rounded">
                          <span className="text-gray-400">
                            {h.dateChangement ? new Date(h.dateChangement).toLocaleDateString() : ''}
                          </span>{' '}
                          <span className="font-medium">{h.typeChangement}</span>:{' '}
                          <span className="text-gray-500">{h.ancienPlan || h.ancienStatut || '—'}</span>{' '}
                          <ArrowRight className="w-3 h-3 inline mx-1 text-gray-300" />
                          <span className="font-medium">{h.nouveauPlan || h.nouveauStatut}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {motifConfirm.open && (
        <div className="fixed inset-0 z-[9999] bg-black bg-opacity-60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {motifConfirm.action === 'annuler' ? "Annuler l'abonnement" : "Suspendre l'abonnement"}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {motifConfirm.action === 'annuler'
                ? "L'accès aux fonctionnalités sera désactivé à la fin de la période en cours."
                : "L'entreprise perdra temporairement l'accès aux fonctionnalités."}
            </p>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Motif (optionnel)
            </label>
            <textarea
              value={motifConfirm.motif}
              onChange={(e) =>
                setMotifConfirm((prev) => ({ ...prev, motif: e.target.value }))
              }
              className="input w-full"
              rows={2}
              placeholder="Raison..."
            />
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setMotifConfirm({ open: false, action: 'annuler', item: null, motif: '' })}
                className="button bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleMotifConfirm}
                className={`button text-white shadow-md ${
                  motifConfirm.action === 'annuler' ? 'bg-red-500 hover:bg-red-600' : 'bg-orange-500 hover:bg-orange-600'
                }`}
              >
                {motifConfirm.action === 'annuler' ? "Annuler l'abonnement" : 'Suspendre'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Abonnements;