import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import taxeService from '../services/taxeService';
import {
  TYPE_TAXE_OPTIONS,
  type TaxeDTO,
  type TaxeRequest,
  type TypeTaxeType,
} from '../types/finance';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface TaxeFormData {
  id?: number;
  nomTaxe: string;
  typeTaxe: TypeTaxeType;
  description?: string;
  taux: string;
}

const Taxes: React.FC = () => {
  const toast = useToast();

  const [taxes, setTaxes] = useState<TaxeDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TaxeFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: TaxeDTO | null;
  }>({ open: false, item: null });

  const loadTaxes = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await taxeService.findAll();
      setTaxes(data || []);
    } catch (error) {
      console.error('Erreur chargement taxes:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les taxes'));
      setTaxes([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadTaxes();
  }, [loadTaxes]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((taxe: TaxeDTO): void => {
    setEditing({
      id: taxe.id,
      nomTaxe: taxe.nomTaxe ?? '',
      typeTaxe: taxe.typeTaxe ?? 'TVA',
      description: taxe.description ?? undefined,
      taux: taxe.taux !== undefined && taxe.taux !== null ? String(taxe.taux) : '',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((taxe: TaxeDTO): void => {
    setConfirm({ open: true, item: taxe });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await taxeService.delete(confirm.item.id);
      toast.success('Taxe supprimée');
      await loadTaxes();
    } catch (error) {
      console.error('Erreur suppression taxe:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadTaxes, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const nomTaxe =
        typeof data.nomTaxe === 'string' ? data.nomTaxe.trim() : '';
      if (!nomTaxe) {
        toast.error('Le nom de la taxe est obligatoire');
        return;
      }

      const taux = Number(data.taux ?? 0);
      const request: TaxeRequest = {
        nomTaxe,
        taux,
        typeTaxe: (data.typeTaxe as TypeTaxeType) || 'TVA',
        description: editing?.description,
      };

      try {
        setSubmitting(true);
        if (editing?.id) {
          await taxeService.update(editing.id, request);
          toast.success('Taxe mise à jour');
        } else {
          await taxeService.create(request);
          toast.success('Taxe créée');
        }
        setShowForm(false);
        setEditing(null);
        await loadTaxes();
      } catch (error) {
        console.error('Erreur enregistrement taxe:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadTaxes, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'nomTaxe',
        label: 'Nom de la taxe',
        type: 'text',
        required: true,
        placeholder: 'Ex : TVA 18%',
      },
      {
        name: 'typeTaxe',
        label: 'Type de taxe',
        type: 'select',
        required: true,
        options: TYPE_TAXE_OPTIONS,
      },
      {
        name: 'taux',
        label: 'Taux (%)',
        type: 'number',
        required: false,
        placeholder: 'Ex : 18',
      },
    ],
    []
  );

  const columns: Column<TaxeDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      {
        key: 'nomTaxe',
        title: 'Nom',
        width: '250px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'typeTaxe',
        title: 'Type',
        width: '180px',
        render: (_: unknown, item: TaxeDTO) =>
          item.typeTaxeLabel ?? item.typeTaxe ?? '-',
      },
      {
        key: 'taux',
        title: 'Taux (%)',
        width: '120px',
        render: (value: unknown) =>
          value !== undefined && value !== null ? `${value} %` : '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Taxes</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle taxe</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier la taxe' : 'Ajouter une taxe'}
            fields={formFields}
            initialData={
              (editing || { nomTaxe: '', typeTaxe: 'TVA', taux: '' }) as Record<string, unknown>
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
        title="Supprimer la taxe"
        message={`Êtes-vous sûr de vouloir supprimer la taxe "${confirm.item?.nomTaxe}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={taxes}
          columns={columns}
          loading={loading}
          title="Liste des taxes"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher une taxe..."
          emptyMessage="Aucune taxe trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Taxes;