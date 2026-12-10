import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Send } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import avoirService from '../services/avoirService';
import factureService from '../services/factureService';
import {
  MOTIF_AVOIR_LABELS,
  type AvoirCreateRequest,
  type AvoirDTO,
  type FactureDTO,
  type MotifAvoirType,
} from '../types/vente';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';

interface AvoirFormData {
  id?: number;
  factureId: number;
  motif: MotifAvoirType;
  montant: string;
  motifDetail: string;
}

const VIDE: AvoirFormData = { factureId: 0, motif: 'RETOUR_PRODUIT', montant: '', motifDetail: '' };

const fcfa = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(Number(value) || 0);

// Le backend refuse un avoir sur une facture en brouillon ou annulée.
const FACTURE_AVOIRABLE = ['EMISE', 'PARTIELLEMENT_PAYEE', 'PAYEE', 'EN_RETARD'];

/** Un avoir se modifie, se supprime ou s'émet tant qu'il est en brouillon. */
const brouillon = (a: AvoirDTO): boolean => (a.statut ?? 'BROUILLON') === 'BROUILLON';

const Avoirs: React.FC = () => {
  const toast = useToast();

  const [avoirs, setAvoirs] = useState<AvoirDTO[]>([]);
  const [factures, setFactures] = useState<FactureDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AvoirFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{ open: boolean; item: AvoirDTO | null }>({
    open: false,
    item: null,
  });

  const loadAvoirs = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      setAvoirs((await avoirService.findAll()) || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Impossible de charger les avoirs'));
      setAvoirs([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAvoirs();
    factureService
      .findAll()
      .then((d) => setFactures((d || []).filter((f) => FACTURE_AVOIRABLE.includes(f.etat ?? ''))))
      .catch(() => setFactures([]));
  }, [loadAvoirs]);

  const handleEdit = useCallback((avoir: AvoirDTO): void => {
    setEditing({
      id: avoir.id,
      factureId: avoir.factureId ?? 0,
      motif: avoir.motif ?? 'AUTRE',
      montant: avoir.montant != null ? String(avoir.montant) : '',
      motifDetail: avoir.motifDetail ?? '',
    });
    setShowForm(true);
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) return;
    try {
      await avoirService.delete(confirm.item.id);
      toast.success('Avoir supprimé');
      await loadAvoirs();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadAvoirs, toast]);

  const handleEmettre = useCallback(
    async (avoir: AvoirDTO): Promise<void> => {
      try {
        await avoirService.emettre(avoir.id);
        toast.success('Avoir émis');
        await loadAvoirs();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Impossible d’émettre l’avoir'));
      }
    },
    [loadAvoirs, toast]
  );

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const factureId = Number(data.factureId ?? editing?.factureId ?? 0);
      const montant = Number(data.montant ?? 0);
      if (!factureId) {
        toast.error('Sélectionnez une facture');
        return;
      }
      if (!(montant > 0)) {
        toast.error('Le montant doit être supérieur à 0');
        return;
      }
      const request: AvoirCreateRequest = {
        factureId,
        motif: (data.motif as MotifAvoirType) || 'AUTRE',
        montant,
        motifDetail: String(data.motifDetail ?? '').trim() || undefined,
      };
      try {
        setSubmitting(true);
        if (editing?.id) {
          await avoirService.update(editing.id, request);
          toast.success('Avoir mis à jour');
        } else {
          await avoirService.create(request);
          toast.success('Avoir créé (brouillon)');
        }
        setShowForm(false);
        setEditing(null);
        await loadAvoirs();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing?.factureId, editing?.id, loadAvoirs, toast]
  );

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'factureId',
        label: 'Facture',
        type: 'select',
        required: true,
        // La facture d'un avoir existant ne change pas.
        disabled: !!editing?.id,
        options: [
          { value: 0, label: '-- Sélectionner une facture --' },
          ...factures.map((f) => ({
            value: f.id,
            label: `${f.numFacture ?? `#${f.id}`} · ${fcfa(f.montantTTC)}`,
          })),
        ],
      } as FormField,
      {
        name: 'motif',
        label: 'Motif',
        type: 'select',
        required: true,
        options: (Object.entries(MOTIF_AVOIR_LABELS) as [MotifAvoirType, string][]).map(
          ([value, label]) => ({ value, label })
        ),
      },
      { name: 'montant', label: 'Montant TTC', type: 'number', required: true, placeholder: 'Ex : 5000' },
      {
        name: 'motifDetail',
        label: 'Détail',
        type: 'textarea',
        required: false,
        placeholder: 'Précisions sur le motif',
      },
    ],
    [editing?.id, factures]
  );

  const columns: Column<AvoirDTO>[] = useMemo(
    () => [
      { key: 'numeroAvoir', title: 'N° Avoir', width: '150px', render: (v: unknown) => String(v ?? '-') },
      { key: 'dateAvoir', title: 'Date', width: '150px', type: 'datetime' },
      { key: 'numFacture', title: 'Facture', width: '150px', render: (v: unknown) => String(v ?? '-') },
      { key: 'nomClient', title: 'Client', render: (v: unknown) => String(v ?? '-') },
      {
        key: 'motif',
        title: 'Motif',
        width: '160px',
        render: (_: unknown, a: AvoirDTO) => a.motifLabel ?? (a.motif ? MOTIF_AVOIR_LABELS[a.motif] : '-'),
      },
      { key: 'montant', title: 'Montant', width: '130px', render: (v: unknown) => fcfa(v) },
      {
        key: 'statut',
        title: 'Statut',
        width: '110px',
        render: (_: unknown, a: AvoirDTO) => a.statutLabel ?? a.statut ?? '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Avoirs</h2>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel avoir</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier l’avoir' : 'Ajouter un avoir'}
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
        title="Supprimer l’avoir"
        message={`Supprimer l’avoir « ${confirm.item?.numeroAvoir ?? ''} » ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={avoirs}
          columns={columns}
          loading={loading}
          title="Liste des avoirs"
          onEdit={handleEdit}
          canEdit={brouillon}
          onDelete={(item) => setConfirm({ open: true, item })}
          canDelete={brouillon}
          customActions={(item) =>
            brouillon(item) ? (
              <button
                type="button"
                onClick={() => handleEmettre(item)}
                className="inline-flex items-center gap-1 text-xs text-green-700 hover:text-green-600 ml-2"
                title="Émettre l’avoir"
              >
                <Send className="w-4 h-4" /> Émettre
              </button>
            ) : null
          }
          searchable={true}
          searchPlaceholder="Rechercher un avoir..."
          emptyMessage="Aucun avoir trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Avoirs;
