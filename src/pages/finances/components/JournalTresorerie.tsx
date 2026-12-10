import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import journalTresorerieService from '../services/journalTresorerieService';
import {
  MODE_PAIEMENT_OPTIONS,
  TYPE_OPERATION_LABELS,
  type JournalTresorerieDTO,
  type JournalTresorerieRequest,
  type ModePaiementType,
  type TypeOperationType,
} from '../types/finance';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';

interface JournalFormData {
  id?: number;
  typeOperation: TypeOperationType;
  montant: string;
  modePaiement: ModePaiementType;
  libelle: string;
  dateOperation: string;
  notes: string;
}

const VIDE: JournalFormData = {
  typeOperation: 'ENCAISSEMENT',
  montant: '',
  modePaiement: 'ESPECES',
  libelle: '',
  dateOperation: '',
  notes: '',
};

const fcfa = (v: unknown): string =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(Number(v) || 0);

/**
 * Seules les écritures saisies à la main se modifient ou se suppriment ;
 * celles générées par les paiements suivent leur paiement d'origine.
 */
const manuelle = (j: JournalTresorerieDTO): boolean => j.typeDocument === 'MANUEL';

const JournalTresorerie: React.FC = () => {
  const toast = useToast();

  const [journal, setJournal] = useState<JournalTresorerieDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<JournalFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{ open: boolean; item: JournalTresorerieDTO | null }>({
    open: false,
    item: null,
  });

  const loadJournal = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      setJournal((await journalTresorerieService.findAll()) || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Impossible de charger le journal'));
      setJournal([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadJournal();
  }, [loadJournal]);

  // Même règle que le backend (JournalTresorerieServiceImpl.getSoldePeriode)
  const { entrees, sorties } = useMemo(
    () =>
      journal.reduce(
        (acc, j) => {
          if (j.typeOperation === 'ENCAISSEMENT') acc.entrees += Number(j.montant) || 0;
          if (j.typeOperation === 'DECAISSEMENT') acc.sorties += Number(j.montant) || 0;
          return acc;
        },
        { entrees: 0, sorties: 0 }
      ),
    [journal]
  );
  const solde = entrees - sorties;

  const handleEdit = useCallback((j: JournalTresorerieDTO): void => {
    setEditing({
      id: j.id,
      typeOperation: j.typeOperation ?? 'ENCAISSEMENT',
      montant: j.montant != null ? String(j.montant) : '',
      modePaiement: j.modePaiement ?? 'ESPECES',
      libelle: j.libelle ?? '',
      dateOperation: (j.dateOperation ?? '').slice(0, 16),
      notes: j.notes ?? '',
    });
    setShowForm(true);
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) return;
    try {
      await journalTresorerieService.delete(confirm.item.id);
      toast.success('Écriture supprimée');
      await loadJournal();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadJournal, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const montant = Number(data.montant ?? 0);
      if (!(montant > 0)) {
        toast.error('Le montant doit être supérieur à 0');
        return;
      }
      const date = String(data.dateOperation ?? '');
      const request: JournalTresorerieRequest = {
        montant,
        typeOperation: (data.typeOperation as TypeOperationType) || 'ENCAISSEMENT',
        modePaiement: (data.modePaiement as ModePaiementType) || undefined,
        dateOperation: date ? (date.length === 16 ? `${date}:00` : date) : undefined,
        libelle: String(data.libelle ?? '').trim() || undefined,
        notes: String(data.notes ?? '').trim() || undefined,
      };
      try {
        setSubmitting(true);
        if (editing?.id) {
          await journalTresorerieService.update(editing.id, request);
          toast.success('Écriture mise à jour');
        } else {
          await journalTresorerieService.create(request);
          toast.success('Écriture ajoutée au journal');
        }
        setShowForm(false);
        setEditing(null);
        await loadJournal();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing?.id, loadJournal, toast]
  );

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'typeOperation',
        label: 'Type',
        type: 'select',
        required: true,
        options: (Object.entries(TYPE_OPERATION_LABELS) as [TypeOperationType, string][]).map(
          ([value, label]) => ({ value, label })
        ),
      },
      { name: 'montant', label: 'Montant', type: 'number', required: true, placeholder: 'Ex : 25000' },
      {
        name: 'modePaiement',
        label: 'Mode',
        type: 'select',
        required: false,
        options: MODE_PAIEMENT_OPTIONS,
      },
      {
        name: 'dateOperation',
        label: 'Date (vide = maintenant)',
        type: 'datetime-local',
        required: false,
      },
      {
        name: 'libelle',
        label: 'Libellé',
        type: 'text',
        required: false,
        placeholder: 'Ex : Achat de fournitures',
      },
      { name: 'notes', label: 'Notes', type: 'textarea', required: false },
    ],
    []
  );

  const columns: Column<JournalTresorerieDTO>[] = useMemo(
    () => [
      { key: 'reference', title: 'Référence', width: '170px', render: (v: unknown) => String(v ?? '-') },
      { key: 'dateOperation', title: 'Date', width: '150px', type: 'datetime' },
      {
        key: 'typeOperation',
        title: 'Type',
        width: '150px',
        render: (_: unknown, j: JournalTresorerieDTO) =>
          j.typeOperationLabel ?? (j.typeOperation ? TYPE_OPERATION_LABELS[j.typeOperation] : '-'),
      },
      { key: 'libelle', title: 'Libellé', render: (v: unknown) => String(v ?? '-') },
      {
        key: 'montant',
        title: 'Montant',
        width: '140px',
        render: (_: unknown, j: JournalTresorerieDTO) => (
          <span className={j.typeOperation === 'DECAISSEMENT' ? 'text-red-600' : 'text-green-700'}>
            {j.typeOperation === 'DECAISSEMENT' ? '− ' : '+ '}
            {fcfa(j.montant)}
          </span>
        ),
      },
      {
        key: 'typeDocument',
        title: 'Origine',
        width: '130px',
        render: (_: unknown, j: JournalTresorerieDTO) =>
          manuelle(j) ? 'Saisie manuelle' : j.documentSource ?? 'Paiement',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Journal de trésorerie</h2>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle écriture</span>
          </button>
        </div>
      </div>

      <div className="col-span-12 md:col-span-4">
        <div className="intro-y box p-5">
          <p className="text-sm text-slate-600">Total entrées</p>
          <p className="text-xl font-semibold text-green-600 mt-1">{fcfa(entrees)}</p>
        </div>
      </div>
      <div className="col-span-12 md:col-span-4">
        <div className="intro-y box p-5">
          <p className="text-sm text-slate-600">Total sorties</p>
          <p className="text-xl font-semibold text-red-600 mt-1">{fcfa(sorties)}</p>
        </div>
      </div>
      <div className="col-span-12 md:col-span-4">
        <div className="intro-y box p-5">
          <p className="text-sm text-slate-600">Solde</p>
          <p className={`text-xl font-bold mt-1 ${solde < 0 ? 'text-red-600' : 'text-theme-1'}`}>
            {fcfa(solde)}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier l’écriture' : 'Nouvelle écriture'}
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
        title="Supprimer l’écriture"
        message={`Supprimer l’écriture « ${confirm.item?.reference ?? ''} » ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={journal}
          columns={columns}
          loading={loading}
          title="Mouvements du journal"
          onEdit={handleEdit}
          canEdit={manuelle}
          onDelete={(item) => setConfirm({ open: true, item })}
          canDelete={manuelle}
          searchable={true}
          searchPlaceholder="Rechercher une écriture..."
          emptyMessage="Aucune écriture trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default JournalTresorerie;
