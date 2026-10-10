import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import journalTresorerieService from '../services/journalTresorerieService';
import {
  TYPE_OPERATION_LABELS,
  TYPE_OPERATION_OPTIONS,
  type JournalTresorerieDTO,
  type JournalTresorerieRequest,
  type TypeOperationType,
} from '../types/finance';
import type { FormField } from '../../../components/Form';

interface JournalFormData {
  id?: number;
  dateOperation: string;
  montant: string;
  type: TypeOperationType;
  reference: string;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const JournalTresorerie: React.FC = () => {
  const toast = useToast();

  const [journal, setJournal] = useState<JournalTresorerieDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<JournalFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: JournalTresorerieDTO | null;
  }>({ open: false, item: null });

  const loadJournal = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await journalTresorerieService.findAll();
      setJournal(data || []);
    } catch (error) {
      console.error('Erreur chargement journal:', error);
      toast.error('Impossible de charger le journal');
      setJournal([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadJournal();
  }, [loadJournal]);

  const entrees = useMemo(
    () =>
      (journal || []).reduce(
        (acc, j) =>
          j.type === 'ENTREE' ? acc + (Number(j.montant) || 0) : acc,
        0
      ),
    [journal]
  );

  const sorties = useMemo(
    () =>
      (journal || []).reduce(
        (acc, j) =>
          j.type === 'SORTIE' ? acc + (Number(j.montant) || 0) : acc,
        0
      ),
    [journal]
  );

  const solde = entrees - sorties;

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((jt: JournalTresorerieDTO): void => {
    setEditing({
      id: jt.id,
      dateOperation: jt.dateOperation ?? '',
      montant:
        jt.montant !== undefined && jt.montant !== null
          ? String(jt.montant)
          : '',
      type: jt.type ?? 'ENTREE',
      reference: jt.reference ?? '',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((jt: JournalTresorerieDTO): void => {
    setConfirm({ open: true, item: jt });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await journalTresorerieService.delete(confirm.item.id);
      toast.success('Écriture supprimée');
      await loadJournal();
    } catch (error) {
      console.error('Erreur suppression écriture:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadJournal, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const request: JournalTresorerieRequest = {
        montant: Number(data.montant ?? 0),
        type: (data.type as TypeOperationType) || editing?.type || 'ENTREE',
        reference:
          typeof data.reference === 'string'
            ? data.reference.trim() || undefined
            : undefined,
        dateOperation:
          typeof data.dateOperation === 'string' && data.dateOperation
            ? `${data.dateOperation}:00`
            : new Date().toISOString().slice(0, 19),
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
        console.error('Erreur enregistrement écriture:', error);
        toast.error('Erreur lors de l’enregistrement');
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadJournal, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'type',
        label: 'Type d’opération',
        type: 'select',
        required: false,
        options: TYPE_OPERATION_OPTIONS.map((opt) => ({
          value: opt.value,
          label: opt.label,
        })),
      },
      {
        name: 'montant',
        label: 'Montant',
        type: 'number',
        required: false,
        placeholder: '0',
      },
      {
        name: 'reference',
        label: 'Référence',
        type: 'text',
        required: false,
        placeholder: 'Ex : Paiement vente #V-001',
      },
      {
        name: 'dateOperation',
        label: 'Date d’opération',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <input
            type="datetime-local"
            value={typeof props.value === 'string' ? props.value.slice(0, 16) : ''}
            onChange={(e) => props.onChange(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          />
        ),
      },
    ],
    []
  );

  const columns: Column<JournalTresorerieDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'dateOperation',
        title: 'Date',
        width: '160px',
        type: 'datetime',
      },
      {
        key: 'type',
        title: 'Type',
        width: '110px',
        render: (value: unknown) => {
          const type = value as TypeOperationType;
          return (
            <span
              className={
                type === 'ENTREE'
                  ? 'text-green-600 font-medium'
                  : 'text-red-600 font-medium'
              }
            >
              {TYPE_OPERATION_LABELS[type] ?? String(value ?? '-')}
            </span>
          );
        },
      },
      {
        key: 'reference',
        title: 'Référence',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'montant',
        title: 'Montant',
        width: '140px',
        render: (value: unknown) => usdCurrency(value),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Journal de trésorerie
          </h2>
          <button
            type="button"
            onClick={handleCreate}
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
          <p className="text-xl font-semibold text-green-600 mt-1">
            {usdCurrency(entrees)}
          </p>
        </div>
      </div>
      <div className="col-span-12 md:col-span-4">
        <div className="intro-y box p-5">
          <p className="text-sm text-slate-600">Total sorties</p>
          <p className="text-xl font-semibold text-red-600 mt-1">
            {usdCurrency(sorties)}
          </p>
        </div>
      </div>
      <div className="col-span-12 md:col-span-4">
        <div className="intro-y box p-5">
          <p className="text-sm text-slate-600">Solde</p>
          <p
            className={`text-xl font-bold mt-1 ${
              solde < 0 ? 'text-red-600' : 'text-theme-1'
            }`}
          >
            {usdCurrency(solde)}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier l’écriture' : 'Nouvelle écriture'}
            fields={formFields}
            initialData={
              (editing || { type: 'ENTREE', montant: '', reference: '', dateOperation: '' }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Ajouter'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l’écriture"
        message="Êtes-vous sûr de vouloir supprimer cette écriture de trésorerie ? Cette action est irréversible."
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
          onDelete={handleDelete}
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