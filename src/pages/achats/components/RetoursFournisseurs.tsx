import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import retourFournisseurService from '../services/retourFournisseurService';
import fournisseurService from '../services/fournisseurService';
import { produitService } from '../../stocks/services/produitService';
import type { ProduitDTO } from '../../stocks/types/produit';
import type { FormField } from '../../../components/Form';
import {
  MOTIF_RETOUR_LABELS,
  type FournisseurDTO,
  type MotifRetourType,
  type RetourFournisseurCreateRequest,
  type RetourFournisseurDTO,
  type StatutRetourType,
} from '../types/achat';

import { getApiErrorMessage } from '../../../utils/apiError';

interface RetourFormData {
  id?: number;
  fournisseurId: number;
  produitId: number;
  quantite: string;
  motif: MotifRetourType;
  motifDetail: string;
}

const VIDE: RetourFormData = {
  fournisseurId: 0,
  produitId: 0,
  quantite: '',
  motif: 'PRODUIT_DEFECTUEUX',
  motifDetail: '',
};

const fcfa = (v: unknown): string =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(Number(v) || 0);

/** Un retour se modifie ou se supprime tant qu'il est en brouillon (règle backend). */
const brouillon = (r: RetourFournisseurDTO): boolean => (r.statut ?? 'BROUILLON') === 'BROUILLON';

// Étape suivante du cycle, selon le statut actuel
const PROCHAINE_ACTION: Partial<
  Record<StatutRetourType, { action: 'confirmer' | 'expedier' | 'accepter'; label: string }>
> = {
  BROUILLON: { action: 'confirmer', label: 'Confirmer' },
  CONFIRME: { action: 'expedier', label: 'Expédier' },
  EXPEDIE: { action: 'accepter', label: 'Accepté' },
};

const RetoursFournisseurs: React.FC = () => {
  const toast = useToast();

  const [retours, setRetours] = useState<RetourFournisseurDTO[]>([]);
  const [fournisseurs, setFournisseurs] = useState<FournisseurDTO[]>([]);
  const [produits, setProduits] = useState<ProduitDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<RetourFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<{ open: boolean; item: RetourFournisseurDTO | null }>({
    open: false,
    item: null,
  });

  const loadRetours = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      setRetours((await retourFournisseurService.findAll()) || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Impossible de charger les retours'));
      setRetours([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadRetours();
    fournisseurService
      .findAll()
      .then((d) => setFournisseurs(d || []))
      .catch(() => setFournisseurs([]));
    produitService
      .findAllProduits()
      .then((d) => setProduits(d || []))
      .catch(() => setProduits([]));
  }, [loadRetours]);

  const handleEdit = useCallback((r: RetourFournisseurDTO): void => {
    setEditing({
      id: r.id,
      fournisseurId: r.fournisseurId ?? 0,
      produitId: r.produitId ?? 0,
      quantite: r.quantite != null ? String(r.quantite) : '',
      motif: r.motif ?? 'AUTRE',
      motifDetail: r.motifDetail ?? '',
    });
    setShowForm(true);
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) return;
    try {
      await retourFournisseurService.delete(confirm.item.id);
      toast.success('Retour supprimé');
      await loadRetours();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadRetours, toast]);

  const handleAction = useCallback(
    async (r: RetourFournisseurDTO): Promise<void> => {
      const etape = PROCHAINE_ACTION[r.statut ?? 'BROUILLON'];
      if (!etape) return;
      setActionId(r.id);
      try {
        await retourFournisseurService.action(r.id, etape.action);
        toast.success(`Retour ${r.reference ?? ''} : ${etape.label.toLowerCase()}`);
        await loadRetours();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Action impossible'));
      } finally {
        setActionId(null);
      }
    },
    [loadRetours, toast]
  );

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const fournisseurId = Number(data.fournisseurId ?? 0);
      const produitId = Number(data.produitId ?? 0);
      const quantite = Number(data.quantite ?? 0);
      if (!fournisseurId || !produitId) {
        toast.error('Sélectionnez un fournisseur et un produit');
        return;
      }
      if (!(quantite > 0)) {
        toast.error('La quantité doit être supérieure à 0');
        return;
      }
      const produit = produits.find((p) => p.id === produitId);
      const request: RetourFournisseurCreateRequest = {
        fournisseurId,
        produitId,
        quantite,
        motif: (data.motif as MotifRetourType) || 'AUTRE',
        motifDetail: String(data.motifDetail ?? '').trim() || undefined,
        // Valorisé au prix d'achat connu du produit
        prixUnitaire: produit?.prixAchat != null ? Number(produit.prixAchat) : undefined,
      };
      try {
        setSubmitting(true);
        if (editing?.id) {
          await retourFournisseurService.update(editing.id, request);
          toast.success('Retour mis à jour');
        } else {
          await retourFournisseurService.create(request);
          toast.success('Retour créé (brouillon)');
        }
        setShowForm(false);
        setEditing(null);
        await loadRetours();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing?.id, loadRetours, produits, toast]
  );

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'fournisseurId',
        label: 'Fournisseur',
        type: 'select',
        required: true,
        options: [
          { value: 0, label: '-- Sélectionner un fournisseur --' },
          ...fournisseurs.map((f) => ({ value: f.id, label: f.nomFournisseur ?? `#${f.id}` })),
        ],
      },
      {
        name: 'produitId',
        label: 'Produit',
        type: 'select',
        required: true,
        options: [
          { value: 0, label: '-- Sélectionner un produit --' },
          ...produits.map((p) => ({ value: p.id, label: p.libelle ?? `#${p.id}` })),
        ],
      },
      { name: 'quantite', label: 'Quantité', type: 'number', required: true, placeholder: 'Ex : 2' },
      {
        name: 'motif',
        label: 'Motif',
        type: 'select',
        required: true,
        options: (Object.entries(MOTIF_RETOUR_LABELS) as [MotifRetourType, string][]).map(
          ([value, label]) => ({ value, label })
        ),
      },
      { name: 'motifDetail', label: 'Détail', type: 'textarea', required: false },
    ],
    [fournisseurs, produits]
  );

  const columns: Column<RetourFournisseurDTO>[] = useMemo(
    () => [
      { key: 'reference', title: 'Référence', width: '150px', render: (v: unknown) => String(v ?? '-') },
      { key: 'dateRetour', title: 'Date', width: '150px', type: 'datetime' },
      { key: 'nomFournisseur', title: 'Fournisseur', render: (v: unknown) => String(v ?? '-') },
      { key: 'produitLibelle', title: 'Produit', render: (v: unknown) => String(v ?? '-') },
      { key: 'quantite', title: 'Qté', width: '70px', render: (v: unknown) => String(v ?? 0) },
      {
        key: 'motif',
        title: 'Motif',
        width: '150px',
        render: (_: unknown, r: RetourFournisseurDTO) => (r.motif ? MOTIF_RETOUR_LABELS[r.motif] : '-'),
      },
      { key: 'montantTotal', title: 'Montant', width: '120px', render: (v: unknown) => fcfa(v) },
      {
        key: 'statut',
        title: 'Statut',
        width: '120px',
        render: (_: unknown, r: RetourFournisseurDTO) => r.statutLabel ?? r.statut ?? '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Retours fournisseurs</h2>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau retour</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier le retour' : 'Ajouter un retour'}
            fields={formFields}
            initialData={(editing || VIDE) as unknown as Record<string, unknown>}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
            submitText={editing ? 'Mettre à jour' : 'Ajouter'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le retour"
        message={`Supprimer le retour « ${confirm.item?.reference ?? ''} » ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={retours}
          columns={columns}
          loading={loading}
          title="Liste des retours"
          onEdit={handleEdit}
          canEdit={brouillon}
          onDelete={(item) => setConfirm({ open: true, item })}
          canDelete={brouillon}
          customActions={(item) => {
            const etape = PROCHAINE_ACTION[item.statut ?? 'BROUILLON'];
            return etape ? (
              <button
                type="button"
                disabled={actionId === item.id}
                onClick={() => handleAction(item)}
                className="text-xs text-green-700 hover:text-green-600 ml-2 disabled:opacity-50"
              >
                {etape.label}
              </button>
            ) : null;
          }}
          searchable={true}
          searchPlaceholder="Rechercher un retour..."
          emptyMessage="Aucun retour trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default RetoursFournisseurs;
