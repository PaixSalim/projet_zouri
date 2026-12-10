import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle, Plus, Undo2 } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import paiementFournisseurService from '../services/paiementFournisseurService';
import factureFournisseurService from '../../achats/services/factureFournisseurService';
import type { FactureFournisseurDTO } from '../../achats/types/achat';
import {
  MODE_PAIEMENT_LABELS,
  MODE_PAIEMENT_OPTIONS,
  type ModePaiementType,
  type PaiementFournisseurCreateRequest,
  type PaiementFournisseurDTO,
} from '../types/finance';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';

interface PaiementFournisseurFormData {
  id?: number;
  factureId: number;
  montant: string;
  modePaiement: ModePaiementType;
  referenceBancaire: string;
}

const VIDE: PaiementFournisseurFormData = {
  factureId: 0,
  montant: '',
  modePaiement: 'ESPECES',
  referenceBancaire: '',
};

const fcfa = (v: unknown): string =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(Number(v) || 0);

/** Seul un paiement en attente se modifie, se supprime, se valide ou se rejette. */
const enAttente = (p: PaiementFournisseurDTO): boolean => p.statut === 'EN_ATTENTE';

// Le backend n'accepte un paiement que sur une facture approuvée non soldée.
const FACTURE_PAYABLE = ['APPROUVEE', 'PARTIELLEMENT_PAYEE', 'EN_RETARD'];

const PaiementsFournisseurs: React.FC = () => {
  const toast = useToast();

  const [paiements, setPaiements] = useState<PaiementFournisseurDTO[]>([]);
  const [factures, setFactures] = useState<FactureFournisseurDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PaiementFournisseurFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{ open: boolean; item: PaiementFournisseurDTO | null }>({
    open: false,
    item: null,
  });
  const [rejetConfirm, setRejetConfirm] = useState<{ open: boolean; item: PaiementFournisseurDTO | null }>({
    open: false,
    item: null,
  });

  const loadPaiements = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      setPaiements((await paiementFournisseurService.findAll()) || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Impossible de charger les paiements fournisseurs'));
      setPaiements([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadFactures = useCallback(async (): Promise<void> => {
    try {
      setFactures((await factureFournisseurService.findAll()) || []);
    } catch {
      setFactures([]);
    }
  }, []);

  useEffect(() => {
    loadPaiements();
    loadFactures();
  }, [loadPaiements, loadFactures]);

  const recharger = useCallback(async () => {
    await Promise.all([loadPaiements(), loadFactures()]);
  }, [loadFactures, loadPaiements]);

  const handleEdit = useCallback((p: PaiementFournisseurDTO): void => {
    setEditing({
      id: p.id,
      factureId: p.factureFournisseurId ?? 0,
      montant: p.montant != null ? String(p.montant) : '',
      modePaiement: p.modePaiement ?? 'ESPECES',
      referenceBancaire: p.referenceBancaire ?? '',
    });
    setShowForm(true);
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) return;
    try {
      await paiementFournisseurService.delete(confirm.item.id);
      toast.success('Paiement fournisseur supprimé');
      await recharger();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, recharger, toast]);

  const handleValider = useCallback(
    async (p: PaiementFournisseurDTO): Promise<void> => {
      try {
        await paiementFournisseurService.valider(p.id);
        toast.success('Paiement validé : facture et trésorerie mises à jour');
        await recharger();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erreur lors de la validation'));
      }
    },
    [recharger, toast]
  );

  const handleConfirmRejet = useCallback(async (): Promise<void> => {
    if (!rejetConfirm.item?.id) return;
    try {
      await paiementFournisseurService.annuler(rejetConfirm.item.id);
      toast.success('Paiement rejeté');
      await recharger();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors du rejet'));
    } finally {
      setRejetConfirm({ open: false, item: null });
    }
  }, [recharger, rejetConfirm.item, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const factureId = Number(data.factureId ?? editing?.factureId ?? 0);
      if (!factureId) {
        toast.error('Sélectionnez une facture fournisseur');
        return;
      }
      const facture = factures.find((f) => f.id === factureId);
      const saisi = Number(data.montant ?? 0);
      // Montant vide : on règle le solde restant de la facture.
      const montant = saisi > 0 ? saisi : Number(facture?.montantRestant ?? 0);
      if (!(montant > 0)) {
        toast.error('Le montant doit être supérieur à 0');
        return;
      }
      const request: PaiementFournisseurCreateRequest = {
        factureFournisseurId: factureId,
        montant,
        modePaiement: (data.modePaiement as ModePaiementType) || 'ESPECES',
        referenceBancaire: String(data.referenceBancaire ?? '').trim() || undefined,
      };
      try {
        setSubmitting(true);
        if (editing?.id) {
          await paiementFournisseurService.update(editing.id, request);
          toast.success('Paiement fournisseur mis à jour');
        } else {
          await paiementFournisseurService.create(request);
          toast.success('Paiement enregistré : validez-le pour régler la facture');
        }
        setShowForm(false);
        setEditing(null);
        await recharger();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing?.factureId, editing?.id, factures, recharger, toast]
  );

  const formFields: FormField[] = useMemo(() => {
    const choix = factures.filter(
      (f) => FACTURE_PAYABLE.includes(f.statut ?? '') || f.id === editing?.factureId
    );
    return [
      {
        name: 'factureId',
        label: 'Facture fournisseur',
        type: 'select',
        required: true,
        disabled: !!editing?.id,
        options: [
          {
            value: 0,
            label: choix.length === 0 ? 'Aucune facture approuvée à payer' : '-- Sélectionner une facture --',
          },
          ...choix.map((f) => ({
            value: f.id,
            label: `${f.numeroFacture ?? `#${f.id}`} · ${f.nomFournisseur ?? ''} · reste ${fcfa(f.montantRestant)}`,
          })),
        ],
      },
      {
        name: 'montant',
        label: 'Montant (vide = solde de la facture)',
        type: 'number',
        required: false,
        placeholder: 'Ex : 100000',
      },
      {
        name: 'modePaiement',
        label: 'Mode de paiement',
        type: 'select',
        required: true,
        options: MODE_PAIEMENT_OPTIONS,
      },
      {
        name: 'referenceBancaire',
        label: 'Référence (chèque, virement…)',
        type: 'text',
        required: false,
      },
    ];
  }, [editing?.factureId, editing?.id, factures]);

  const columns: Column<PaiementFournisseurDTO>[] = useMemo(
    () => [
      { key: 'reference', title: 'Référence', width: '160px', render: (v: unknown) => String(v ?? '-') },
      { key: 'datePaiement', title: 'Date', width: '150px', type: 'datetime' },
      { key: 'numFactureFournisseur', title: 'Facture', width: '150px', render: (v: unknown) => String(v ?? '-') },
      { key: 'nomFournisseur', title: 'Fournisseur', render: (v: unknown) => String(v ?? '-') },
      {
        key: 'modePaiement',
        title: 'Mode',
        width: '150px',
        render: (v: unknown) => MODE_PAIEMENT_LABELS[v as ModePaiementType] ?? String(v ?? '-'),
      },
      { key: 'montant', title: 'Montant', width: '130px', render: (v: unknown) => fcfa(v) },
      {
        key: 'statut',
        title: 'Statut',
        width: '110px',
        render: (_: unknown, p: PaiementFournisseurDTO) => p.statutLabel ?? p.statut ?? '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Paiements fournisseurs</h2>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau paiement</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier le paiement' : 'Nouveau paiement fournisseur'}
            fields={formFields}
            initialData={(editing || VIDE) as unknown as Record<string, unknown>}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
            submitText={editing ? 'Mettre à jour' : 'Enregistrer'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le paiement"
        message={`Supprimer le paiement « ${confirm.item?.reference ?? ''} » ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <ConfirmDialog
        isOpen={rejetConfirm.open}
        title="Rejeter le paiement"
        message={`Rejeter le paiement « ${rejetConfirm.item?.reference ?? ''} » ? Il ne réglera pas la facture.`}
        onConfirm={handleConfirmRejet}
        onCancel={() => setRejetConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={paiements}
          columns={columns}
          loading={loading}
          title="Liste des paiements fournisseurs"
          onEdit={handleEdit}
          canEdit={enAttente}
          onDelete={(item) => setConfirm({ open: true, item })}
          canDelete={enAttente}
          customActions={(item) =>
            enAttente(item) ? (
              <>
                <button
                  type="button"
                  onClick={() => handleValider(item)}
                  className="inline-flex items-center gap-1 text-xs text-green-700 hover:text-green-600 mr-2"
                  title="Valider le paiement"
                >
                  <CheckCircle className="w-4 h-4" /> Valider
                </button>
                <button
                  type="button"
                  onClick={() => setRejetConfirm({ open: true, item })}
                  className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-500 mr-2"
                  title="Rejeter le paiement"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
              </>
            ) : null
          }
          searchable={true}
          searchPlaceholder="Rechercher un paiement..."
          emptyMessage="Aucun paiement trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default PaiementsFournisseurs;
