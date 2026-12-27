import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Eye, X, Send, Ban, DollarSign, CheckCircle2, XCircle, CreditCard } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import factureAbonnementService from '../services/factureAbonnementService';
import {
  MODE_PAIEMENT_OPTIONS,
  MODE_PAIEMENT_LABELS,
  STATUT_FACTURE_LABELS,
  STATUT_PAIEMENT_LABELS,
  type FactureAbonnementDTO,
  type ModePaiementType,
  type PaiementAbonnementDTO,
  type StatutFactureType,
  type StatutPaiementType,
} from '../types/abonnement';

import { getApiErrorMessage } from '../../../utils/apiError';
const factureBadge = (statut?: StatutFactureType): string => {
  switch (statut) {
    case 'BROUILLON':
      return 'bg-gray-100 text-gray-700';
    case 'EMISE':
      return 'bg-blue-100 text-blue-700';
    case 'PAYEE':
      return 'bg-green-100 text-green-700';
    case 'PARTIELLEMENT_PAYEE':
      return 'bg-indigo-100 text-indigo-700';
    case 'EN_RETARD':
      return 'bg-red-100 text-red-700';
    case 'ANNULEE':
      return 'bg-gray-100 text-gray-500';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};

const paiementBadge = (statut?: StatutPaiementType): string => {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'bg-yellow-100 text-yellow-700';
    case 'CONFIRME':
      return 'bg-green-100 text-green-700';
    case 'ECHOUE':
      return 'bg-red-100 text-red-700';
    case 'REMBOURSE':
      return 'bg-gray-100 text-gray-600';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};

const formatMontant = (value: number | null | undefined, devise?: string): string =>
  value != null ? `${value} ${devise || 'XOF'}` : '-';

const FacturesAbonnement: React.FC = () => {
  const toast = useToast();
  const { casaId } = useCasa();

  const [factures, setFactures] = useState<FactureAbonnementDTO[]>([]);
  const [loading, setLoading] = useState(false);

  const [detail, setDetail] = useState<FactureAbonnementDTO | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [paiements, setPaiements] = useState<PaiementAbonnementDTO[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [emettreConfirm, setEmettreConfirm] = useState<FactureAbonnementDTO | null>(null);
  const [annulerConfirm, setAnnulerConfirm] = useState<FactureAbonnementDTO | null>(null);

  const [showPaiement, setShowPaiement] = useState(false);
  const [paieFacture, setPaieFacture] = useState<FactureAbonnementDTO | null>(null);
  const [paieMontant, setPaieMontant] = useState<string>('');
  const [paieMode, setPaieMode] = useState<ModePaiementType>('MOBILE_MONEY');
  const [paieDate, setPaieDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [paieReference, setPaieReference] = useState('');
  const [paieNotes, setPaieNotes] = useState('');
  const [enregistrant, setEnregistrant] = useState(false);

  const loadFactures = useCallback(async (): Promise<void> => {
    if (!casaId) {
      setFactures([]);
      return;
    }
    setLoading(true);
    try {
      const data = await factureAbonnementService.getByCasa(casaId);
      setFactures(data?.content || []);
    } catch (error) {
      console.error('Erreur chargement factures:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les factures'));
      setFactures([]);
    } finally {
      setLoading(false);
    }
  }, [casaId, toast]);

  useEffect(() => {
    loadFactures();
  }, [loadFactures]);

  const openDetails = useCallback(
    async (f: FactureAbonnementDTO): Promise<void> => {
      setLoadingDetail(true);
      setDetailOpen(true);
      try {
        const [full, pays] = await Promise.all([
          factureAbonnementService.findById(f.id),
          factureAbonnementService.getPaiements(f.id),
        ]);
        setDetail(full);
        setPaiements(pays || []);
      } catch (error) {
        console.error('Erreur chargement détails facture:', error);
        toast.error(getApiErrorMessage(error, 'Impossible de charger les détails'));
      } finally {
        setLoadingDetail(false);
      }
    },
    [toast]
  );

  const handleEmettre = useCallback(async (): Promise<void> => {
    if (!emettreConfirm) return;
    try {
      await factureAbonnementService.emettre(emettreConfirm.id);
      toast.success('Facture émise');
      setEmettreConfirm(null);
      await loadFactures();
      if (detail?.id === emettreConfirm.id) {
        const full = await factureAbonnementService.findById(emettreConfirm.id);
        setDetail(full);
      }
    } catch (error) {
      console.error('Erreur émission facture:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de l\'émission'));
    }
  }, [detail?.id, emettreConfirm, loadFactures, toast]);

  const handleAnnuler = useCallback(async (): Promise<void> => {
    if (!annulerConfirm) return;
    try {
      await factureAbonnementService.annuler(annulerConfirm.id);
      toast.success('Facture annulée');
      setAnnulerConfirm(null);
      await loadFactures();
      if (detail?.id === annulerConfirm.id) {
        setDetailOpen(false);
      }
    } catch (error) {
      console.error('Erreur annulation facture:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de l\'annulation'));
    }
  }, [annulerConfirm, detail?.id, loadFactures, toast]);

  const openPaiement = useCallback((f: FactureAbonnementDTO): void => {
    setPaieFacture(f);
    setPaieMontant(String(f.montantRestant ?? f.montantTTC ?? 0));
    setPaieMode('MOBILE_MONEY');
    setPaieDate(new Date().toISOString().slice(0, 10));
    setPaieReference('');
    setPaieNotes('');
    setShowPaiement(true);
  }, []);

  const handleEnregistrerPaiement = useCallback(async (): Promise<void> => {
    if (!paieFacture) return;
    const montant = Number(paieMontant.replace(',', '.'));
    if (!montant || montant <= 0) {
      toast.error('Montant invalide');
      return;
    }
    setEnregistrant(true);
    try {
      await factureAbonnementService.enregistrerPaiement({
        factureId: paieFacture.id,
        montant,
        modePaiement: paieMode,
        datePaiement: paieDate ? `${paieDate}T00:00:00` : undefined,
        referenceExterne: paieReference || undefined,
        notes: paieNotes || undefined,
      });
      toast.success('Paiement enregistré');
      setShowPaiement(false);
      await loadFactures();
      if (detail?.id === paieFacture.id) {
        const [full, pays] = await Promise.all([
          factureAbonnementService.findById(paieFacture.id),
          factureAbonnementService.getPaiements(paieFacture.id),
        ]);
        setDetail(full);
        setPaiements(pays || []);
      }
    } catch (error) {
      console.error('Erreur enregistrement paiement:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de l\'enregistrement du paiement'));
    } finally {
      setEnregistrant(false);
    }
  }, [detail?.id, loadFactures, paieDate, paieFacture, paieMode, paieMontant, paieNotes, paieReference, toast]);

  const handlePaiementAction = useCallback(
    async (p: PaiementAbonnementDTO, action: 'confirmer' | 'refuser'): Promise<void> => {
      try {
        if (action === 'confirmer') {
          await factureAbonnementService.confirmerPaiement(p.id);
          toast.success('Paiement confirmé');
        } else {
          await factureAbonnementService.refuserPaiement(p.id);
          toast.success('Paiement refusé');
        }
        if (detail && p.facture && typeof p.facture !== 'number') {
          const [full, pays] = await Promise.all([
            factureAbonnementService.findById(p.facture.id),
            factureAbonnementService.getPaiements(p.facture.id),
          ]);
          setDetail(full);
          setPaiements(pays || []);
        }
        await loadFactures();
      } catch (error) {
        console.error('Erreur action paiement:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l\'opération'));
      }
    },
    [detail, loadFactures, toast]
  );

  const stats = useMemo(() => {
    const total = factures.length;
    const montantTotal = factures.reduce(
      (acc, f) => acc + (Number(f.montantTTC) || 0),
      0
    );
    const paye = factures.reduce(
      (acc, f) => acc + (Number(f.montantPaye) || 0),
      0
    );
    const restant = factures.reduce(
      (acc, f) => acc + (Number(f.montantRestant) || 0),
      0
    );
    const enRetard = factures.filter((f) => f.enRetard || f.statut === 'EN_RETARD').length;
    return { total, montantTotal, paye, restant, enRetard };
  }, [factures]);

  const columns: Column<FactureAbonnementDTO>[] = useMemo(
    () => [
      { key: 'numero', title: 'N°', width: '140px' },
      {
        key: 'statut',
        title: 'Statut',
        width: '170px',
        render: (value: unknown) => {
          const statut = value as StatutFactureType;
          return (
            <span className={`px-2 py-1 text-xs rounded-full font-medium ${factureBadge(statut)}`}>
              {STATUT_FACTURE_LABELS[statut] ?? String(value ?? '-')}
            </span>
          );
        },
      },
      {
        key: 'montantTTC',
        title: 'Montant TTC',
        width: '120px',
        render: (value: unknown, row: FactureAbonnementDTO) =>
          formatMontant(value as number, row.devise),
      },
      {
        key: 'montantPaye',
        title: 'Payé',
        width: '120px',
        render: (value: unknown, row: FactureAbonnementDTO) =>
          formatMontant(value as number, row.devise),
      },
      {
        key: 'montantRestant',
        title: 'Restant',
        width: '120px',
        render: (value: unknown, row: FactureAbonnementDTO) =>
          formatMontant(value as number, row.devise),
      },
      { key: 'dateEmission', title: 'Date émission', width: '150px', type: 'date' },
      { key: 'dateEcheance', title: 'Échéance', width: '150px', type: 'date' },
      {
        key: 'enRetard',
        title: 'En retard',
        width: '90px',
        render: (value: unknown) =>
          value ? (
            <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-700">
              Oui
            </span>
          ) : (
            <span className="text-gray-400 text-xs">Non</span>
          ),
      },
    ],
    []
  );

  const canPayer = (f: FactureAbonnementDTO): boolean =>
    f.statut === 'EMISE' ||
    f.statut === 'EN_RETARD' ||
    f.statut === 'PARTIELLEMENT_PAYEE';

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Factures d'abonnement</h2>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={loadFactures}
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
            <div className="text-base text-slate-500 mt-1">Total factures</div>
          </div>
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8 text-theme-3">
              {stats.montantTotal.toLocaleString()} F CFA
            </div>
            <div className="text-base text-slate-500 mt-1">Montant total</div>
          </div>
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8 text-green-600">
              {stats.paye.toLocaleString()} F CFA
            </div>
            <div className="text-base text-slate-500 mt-1">Payé</div>
          </div>
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8 text-orange-600">
              {stats.restant.toLocaleString()} F CFA
            </div>
            <div className="text-base text-slate-500 mt-1">Restant</div>
          </div>
        </div>
      </div>

      {stats.enRetard > 0 && (
        <div className="col-span-12 intro-y">
          <div className="box p-4 border-l-4 border-red-400 bg-red-50 bg-opacity-30">
            <p className="text-sm text-red-800">
              <span className="font-semibold">{stats.enRetard} facture(s)</span> en retard de
              paiement.
            </p>
          </div>
        </div>
      )}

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
          customActions={(f) => (
            <div className="flex gap-1 flex-none items-center">
              <button
                type="button"
                onClick={() => openDetails(f)}
                className="p-1 hover:bg-gray-100 rounded"
                title="Détails"
              >
                <Eye className="w-4 h-4 text-blue-500" />
              </button>
              {f.statut === 'BROUILLON' && (
                <button
                  type="button"
                  onClick={() => setEmettreConfirm(f)}
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Émettre"
                >
                  <Send className="w-4 h-4 text-indigo-500" />
                </button>
              )}
              {canPayer(f) && (
                <button
                  type="button"
                  onClick={() => openPaiement(f)}
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Enregistrer un paiement"
                >
                  <DollarSign className="w-4 h-4 text-green-500" />
                </button>
              )}
              {(f.statut === 'BROUILLON' || f.statut === 'EMISE' || f.statut === 'EN_RETARD') && (
                <button
                  type="button"
                  onClick={() => setAnnulerConfirm(f)}
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Annuler la facture"
                >
                  <Ban className="w-4 h-4 text-red-500" />
                </button>
              )}
            </div>
          )}
        />
      </div>

      {emettreConfirm && (
        <ConfirmDialog
          isOpen
          title="Émettre la facture"
          type="info"
          confirmText="Émettre"
          message={`Confirmer l'émission de la facture ${emettreConfirm.numero ?? `#${emettreConfirm.id}`} ? Elle sera transmise à l'entreprise.`}
          onConfirm={handleEmettre}
          onCancel={() => setEmettreConfirm(null)}
        />
      )}

      {annulerConfirm && (
        <ConfirmDialog
          isOpen
          title="Annuler la facture"
          type="warning"
          confirmText="Annuler la facture"
          message={`Annuler la facture ${annulerConfirm.numero ?? `#${annulerConfirm.id}`} ?`}
          onConfirm={handleAnnuler}
          onCancel={() => setAnnulerConfirm(null)}
        />
      )}

      {showPaiement && paieFacture && (
        <div className="fixed inset-0 z-[9999] bg-black bg-opacity-60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 my-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-semibold text-slate-800">Enregistrer un paiement</h3>
                <p className="text-sm text-slate-400 mt-0.5">
                  {paieFacture.numero ?? `#${paieFacture.id}`} — Restant :{' '}
                  {formatMontant(paieFacture.montantRestant, paieFacture.devise)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaiement(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Montant</label>
                <input
                  type="number"
                  value={paieMontant}
                  onChange={(e) => setPaieMontant(e.target.value)}
                  className="input w-full"
                  min={0}
                  step={0.01}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Mode de paiement
                </label>
                <select
                  value={paieMode}
                  onChange={(e) => setPaieMode(e.target.value as ModePaiementType)}
                  className="input w-full"
                >
                  {MODE_PAIEMENT_OPTIONS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Date de paiement
                </label>
                <input
                  type="date"
                  value={paieDate}
                  onChange={(e) => setPaieDate(e.target.value)}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Référence externe (optionnel)
                </label>
                <input
                  type="text"
                  value={paieReference}
                  onChange={(e) => setPaieReference(e.target.value)}
                  className="input w-full"
                  placeholder="N° de transaction, reçu..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Notes (optionnel)
                </label>
                <textarea
                  value={paieNotes}
                  onChange={(e) => setPaieNotes(e.target.value)}
                  className="input w-full"
                  rows={2}
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowPaiement(false)}
                  className="button bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={enregistrant}
                  onClick={handleEnregistrerPaiement}
                  className="button text-white bg-theme-1 hover:bg-theme-2"
                >
                  {enregistrant ? 'Enregistrement...' : 'Enregistrer le paiement'}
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
                  <h3 className="text-xl font-semibold text-slate-800">
                    Facture {detail.numero ?? `#${detail.id}`}
                  </h3>
                  <span
                    className={`px-2 py-1 text-xs rounded-full font-medium ${factureBadge(detail.statut)}`}
                  >
                    {STATUT_FACTURE_LABELS[detail.statut ?? 'BROUILLON'] ?? detail.statut}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-0.5">
                  {detail.casa?.intituleCasa ?? detail.casa?.codeCasa ?? ''}
                  {detail.abonnemen?.reference ? ` — ${detail.abonnemen.reference}` : ''}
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
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Montant HT</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {formatMontant(detail.montantHT, detail.devise)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">TVA</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {formatMontant(detail.montantTVA, detail.devise)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Montant TTC</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {formatMontant(detail.montantTTC, detail.devise)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Échéance</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {detail.dateEcheance
                        ? new Date(detail.dateEcheance).toLocaleDateString()
                        : '-'}
                    </p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-lg">
                    <p className="text-xs text-gray-500">Payé</p>
                    <p className="text-sm font-semibold text-emerald-700">
                      {formatMontant(detail.montantPaye, detail.devise)}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <p className="text-xs text-gray-500">Restant</p>
                    <p className="text-sm font-semibold text-orange-700">
                      {formatMontant(detail.montantRestant, detail.devise)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Période</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {detail.periodeDebut ? new Date(detail.periodeDebut).toLocaleDateString() : '-'}{' '}
                      → {detail.periodeFin ? new Date(detail.periodeFin).toLocaleDateString() : '-'}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">En retard</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {detail.enRetard ? 'Oui' : 'Non'}
                    </p>
                  </div>
                </div>

                {detail.lignes && detail.lignes.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Lignes ({detail.lignes.length})
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="table table-auto w-full">
                        <thead>
                          <tr>
                            <th className="text-left">Description</th>
                            <th>Qté</th>
                            <th>Prix unitaire</th>
                            <th>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {detail.lignes.map((l, idx) => (
                            <tr key={l.id ?? idx}>
                              <td className="py-2">{l.description}</td>
                              <td className="py-2 text-center">{l.quantite ?? 1}</td>
                              <td className="py-2 text-center">
                                {l.prixUnitaire != null
                                  ? `${l.prixUnitaire} ${detail.devise || 'XOF'}`
                                  : '-'}
                              </td>
                              <td className="py-2 text-right font-medium">
                                {l.prixUnitaire != null
                                  ? `${(Number(l.prixUnitaire) * Number(l.quantite ?? 1)).toFixed(2)} ${
                                      detail.devise || 'XOF'
                                    }`
                                  : '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-sm font-semibold text-gray-700">Paiements</h4>
                    {canPayer(detail) && (
                      <button
                        type="button"
                        onClick={() => {
                          setDetailOpen(false);
                          openPaiement(detail);
                        }}
                        className="button text-white bg-theme-1 hover:bg-theme-2 text-xs py-2"
                      >
                        <CreditCard className="w-4 h-4 mr-1 inline" /> Enregistrer un paiement
                      </button>
                    )}
                  </div>
                  {paiements.length === 0 ? (
                    <p className="text-sm text-slate-400">Aucun paiement enregistré.</p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {paiements.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-3 p-3 bg-gray-50 rounded-lg text-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-medium flex-none ${paiementBadge(
                                p.statut
                              )}`}
                            >
                              {STATUT_PAIEMENT_LABELS[p.statut ?? 'EN_ATTENTE'] ?? p.statut}
                            </span>
                            <span className="font-medium text-gray-800">
                              {formatMontant(p.montant, p.devise)}
                            </span>
                            <span className="text-gray-500 hidden md:inline">
                              {MODE_PAIEMENT_LABELS[p.modePaiement ?? 'MOBILE_MONEY'] ?? p.modePaiement}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 flex-none">
                            <span className="text-xs text-gray-400">
                              {p.reference ?? p.referenceExterne
                                ? (p.reference ?? p.referenceExterne)
                                : p.datePaiement
                                  ? new Date(p.datePaiement).toLocaleDateString()
                                  : ''}
                            </span>
                            {p.statut === 'EN_ATTENTE' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handlePaiementAction(p, 'confirmer')}
                                  className="p-1 hover:bg-green-100 rounded"
                                  title="Confirmer"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handlePaiementAction(p, 'refuser')}
                                  className="p-1 hover:bg-red-100 rounded"
                                  title="Refuser"
                                >
                                  <XCircle className="w-4 h-4 text-red-500" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 flex-wrap pt-4 border-t">
                  {canPayer(detail) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDetailOpen(false);
                        openPaiement(detail);
                      }}
                      className="button text-white bg-theme-1 hover:bg-theme-2 text-sm"
                    >
                      <DollarSign className="w-4 h-4 mr-1 inline" /> Enregistrer un paiement
                    </button>
                  )}
                  {detail.statut === 'BROUILLON' && (
                    <button
                      type="button"
                      onClick={() => {
                        setEmettreConfirm(detail);
                        setDetailOpen(false);
                      }}
                      className="button bg-indigo-100 text-indigo-700 text-sm hover:bg-indigo-200"
                    >
                      <Send className="w-4 h-4 mr-1 inline" /> Émettre
                    </button>
                  )}
                  {(detail.statut === 'BROUILLON' || detail.statut === 'EMISE' || detail.statut === 'EN_RETARD') && (
                    <button
                      type="button"
                      onClick={() => {
                        setAnnulerConfirm(detail);
                        setDetailOpen(false);
                      }}
                      className="button bg-red-100 text-red-700 text-sm hover:bg-red-200"
                    >
                      <Ban className="w-4 h-4 mr-1 inline" /> Annuler la facture
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FacturesAbonnement;