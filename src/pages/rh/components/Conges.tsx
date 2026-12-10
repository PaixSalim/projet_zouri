import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import congeService from '../services/congeService';
import employeService from '../services/employeService';
import {
  STATUT_CONGE_LABELS,
  TYPE_CONGE_LABELS,
  type CongeDTO,
  type CongeRequest,
  type EmployeDTO,
  type StatutCongeType,
  type TypeCongeType,
} from '../types/rh';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';

interface CongeFormData {
  id?: number;
  employeId: number;
  typeConge: TypeCongeType;
  dateDebut: string;
  dateFin: string;
  motif: string;
}

const VIDE: CongeFormData = {
  employeId: 0,
  typeConge: 'ANNUEL',
  dateDebut: '',
  dateFin: '',
  motif: '',
};

const formatDate = (value: unknown): string => {
  const d = (typeof value === 'string' ? value : '').slice(0, 10);
  if (!d) return '-';
  const dt = new Date(`${d}T00:00:00`);
  return isNaN(dt.getTime()) ? '-' : dt.toLocaleDateString('fr-FR');
};

/** Seule une demande en attente se modifie, se supprime ou se décide. */
const enAttente = (c: CongeDTO): boolean => c.statut === 'EN_ATTENTE';

const Conges: React.FC = () => {
  const toast = useToast();

  const [conges, setConges] = useState<CongeDTO[]>([]);
  const [employes, setEmployes] = useState<EmployeDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CongeFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [changingId, setChangingId] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<{ open: boolean; item: CongeDTO | null }>({
    open: false,
    item: null,
  });

  const loadConges = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      setConges((await congeService.findAll()) || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Impossible de charger les congés'));
      setConges([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadConges();
    employeService
      .findAll()
      .then((d) => setEmployes(d || []))
      .catch(() => setEmployes([]));
  }, [loadConges]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((conge: CongeDTO): void => {
    setEditing({
      id: conge.id,
      employeId: conge.employeId ?? 0,
      typeConge: conge.typeConge ?? 'ANNUEL',
      dateDebut: (conge.dateDebut ?? '').slice(0, 10),
      dateFin: (conge.dateFin ?? '').slice(0, 10),
      motif: conge.motif ?? '',
    });
    setShowForm(true);
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) return;
    try {
      await congeService.delete(confirm.item.id);
      toast.success('Demande de congé supprimée');
      await loadConges();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadConges, toast]);

  const handleDecision = useCallback(
    async (conge: CongeDTO, decision: 'approuver' | 'refuser'): Promise<void> => {
      setChangingId(conge.id);
      try {
        await congeService.decider(conge.id, decision);
        toast.success(decision === 'approuver' ? 'Congé approuvé' : 'Congé refusé');
        await loadConges();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erreur lors de la décision'));
      } finally {
        setChangingId(null);
      }
    },
    [loadConges, toast]
  );

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const employeId = Number(data.employeId ?? 0);
      const dateDebut = String(data.dateDebut ?? '').trim();
      const dateFin = String(data.dateFin ?? '').trim();
      if (!employeId) {
        toast.error('Sélectionnez un employé');
        return;
      }
      if (!dateDebut || !dateFin) {
        toast.error('Les dates de début et de fin sont obligatoires');
        return;
      }
      if (dateFin < dateDebut) {
        toast.error('La date de fin ne peut pas être avant la date de début');
        return;
      }
      const request: CongeRequest = {
        employeId,
        typeConge: (data.typeConge as TypeCongeType) || 'ANNUEL',
        dateDebut,
        dateFin,
        motif: String(data.motif ?? '').trim() || undefined,
      };

      try {
        setSubmitting(true);
        if (editing?.id) {
          await congeService.update(editing.id, request);
          toast.success('Demande de congé mise à jour');
        } else {
          await congeService.create(request);
          toast.success('Demande de congé soumise (en attente)');
        }
        setShowForm(false);
        setEditing(null);
        await loadConges();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing?.id, loadConges, toast]
  );

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'employeId',
        label: 'Employé',
        type: 'select',
        required: true,
        options: [
          { value: 0, label: '-- Sélectionner un employé --' },
          ...employes.map((e) => ({
            value: e.id,
            label: `${e.prenom ?? ''} ${e.nom ?? ''}`.trim() || e.matricule || `#${e.id}`,
          })),
        ],
      },
      {
        name: 'typeConge',
        label: 'Type de congé',
        type: 'select',
        required: true,
        options: (Object.entries(TYPE_CONGE_LABELS) as [TypeCongeType, string][]).map(
          ([value, label]) => ({ value, label })
        ),
      },
      { name: 'dateDebut', label: 'Date de début', type: 'date', required: true },
      { name: 'dateFin', label: 'Date de fin', type: 'date', required: true },
      {
        name: 'motif',
        label: 'Motif',
        type: 'textarea',
        required: false,
        placeholder: 'Motif de la demande',
      },
    ],
    [employes]
  );

  const columns: Column<CongeDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'nomCompletEmploye',
        title: 'Employé',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'typeConge',
        title: 'Type',
        width: '150px',
        render: (_: unknown, item: CongeDTO) =>
          item.typeCongeLabel ?? (item.typeConge ? TYPE_CONGE_LABELS[item.typeConge] : '-'),
      },
      { key: 'dateDebut', title: 'Début', width: '110px', render: (v: unknown) => formatDate(v) },
      { key: 'dateFin', title: 'Fin', width: '110px', render: (v: unknown) => formatDate(v) },
      {
        key: 'nombreJours',
        title: 'Jours',
        width: '70px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'statut',
        title: 'Statut',
        width: '110px',
        render: (_: unknown, item: CongeDTO) =>
          item.statutLabel ?? STATUT_CONGE_LABELS[item.statut as StatutCongeType] ?? '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Congés</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle demande</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier la demande' : 'Soumettre une demande de congé'}
            fields={formFields}
            initialData={(editing || VIDE) as unknown as Record<string, unknown>}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
            submitText={editing ? 'Mettre à jour' : 'Soumettre'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la demande"
        message="Êtes-vous sûr de vouloir supprimer cette demande de congé ?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={conges}
          columns={columns}
          loading={loading}
          title="Liste des demandes"
          onEdit={handleEdit}
          canEdit={enAttente}
          onDelete={(item) => setConfirm({ open: true, item })}
          canDelete={enAttente}
          customActions={(item) =>
            enAttente(item) ? (
              <span className="inline-flex items-center gap-2 ml-2">
                <button
                  type="button"
                  onClick={() => handleDecision(item, 'approuver')}
                  disabled={changingId === item.id}
                  className="inline-flex items-center gap-1 text-xs text-green-700 hover:text-green-600 disabled:opacity-50"
                  title="Approuver"
                >
                  <Check className="w-4 h-4" /> Approuver
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision(item, 'refuser')}
                  disabled={changingId === item.id}
                  className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-500 disabled:opacity-50"
                  title="Refuser"
                >
                  <X className="w-4 h-4" /> Refuser
                </button>
              </span>
            ) : null
          }
          searchable={true}
          searchPlaceholder="Rechercher une demande..."
          emptyMessage="Aucune demande de congé trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Conges;
