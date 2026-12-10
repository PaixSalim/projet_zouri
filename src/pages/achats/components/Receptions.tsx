import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle, Plus, XCircle } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import receptionService from '../services/receptionService';
import commandeFournisseurService from '../services/commandeFournisseurService';
import { ETAT_COMMANDE_LABELS } from '../types/achat';
import type { FormField } from '../../../components/Form';
import type {
  CommandeFournisseurDTO,
  ReceptionCreateRequest,
  ReceptionDTO,
  ReceptionUpdateRequest,
} from '../types/achat';

import { getApiErrorMessage } from '../../../utils/apiError';
interface LigneSaisie {
  ligneCommandeId: number;
  produitId?: number;
  libelle: string;
  /** Reste à recevoir sur la commande (plafond backend) */
  max: number;
  quantiteRecu: number;
}

interface ReceptionFormData {
  id?: number;
  commandeId: number;
  lignes: LigneSaisie[];
}

const Receptions: React.FC = () => {
  const toast = useToast();

  const [receptions, setReceptions] = useState<ReceptionDTO[]>([]);
  const [commandes, setCommandes] = useState<CommandeFournisseurDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCommandes, setLoadingCommandes] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ReceptionFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: ReceptionDTO | null;
  }>({ open: false, item: null });
  const [annulerConfirm, setAnnulerConfirm] = useState<{
    open: boolean;
    item: ReceptionDTO | null;
  }>({ open: false, item: null });

  const loadReceptions = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await receptionService.findAll();
      setReceptions(data || []);
    } catch (error) {
      console.error('Erreur chargement réceptions:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les réceptions'));
      setReceptions([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadCommandes = useCallback(async (): Promise<void> => {
    setLoadingCommandes(true);
    try {
      const data = await commandeFournisseurService.findAll();
      const facturables = (data || []).filter(
        (c) => ['CONFIRME', 'ENVOYE', 'PARTIELLEMENT_RECU'].includes(c.etatCom ?? '')
      );
      setCommandes(facturables);
    } catch (error) {
      console.error('Erreur chargement commandes:', error);
      setCommandes([]);
    } finally {
      setLoadingCommandes(false);
    }
  }, []);

  useEffect(() => {
    loadReceptions();
    loadCommandes();
  }, [loadReceptions, loadCommandes]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  // En modification on repart des lignes de la commande, pré-remplies avec
  // les quantités déjà saisies sur ce brouillon.
  const handleEdit = useCallback(async (reception: ReceptionDTO): Promise<void> => {
    const commandeId = reception.commandeId ?? reception.commande?.id ?? 0;
    try {
      const commande = await commandeFournisseurService.findById(commandeId);
      const lignes: LigneSaisie[] = (commande.lignes ?? []).map((l) => {
        const saisie = (reception.lignes ?? []).find(
          (r) => r.ligneCommandeId === l.id || (!r.ligneCommandeId && r.produitId === l.produitId)
        );
        return {
          ligneCommandeId: l.id,
          produitId: l.produitId,
          libelle: l.produitLibelle ?? `Produit #${l.produitId}`,
          max: Number(l.quantiteFournie ?? 0) - Number(l.quantiteRecue ?? 0),
          quantiteRecu: Number(saisie?.quantiteRecu ?? 0),
        };
      });
      setEditing({ id: reception.id, commandeId, lignes });
      setShowForm(true);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Impossible de charger la commande'));
    }
  }, [toast]);

  const handleDelete = useCallback((reception: ReceptionDTO): void => {
    setConfirm({ open: true, item: reception });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await receptionService.delete(confirm.item.id);
      toast.success('Réception supprimée');
      await loadReceptions();
      await loadCommandes();
    } catch (error) {
      console.error('Erreur suppression réception:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadCommandes, loadReceptions, toast]);

  const handleAnnuler = useCallback((reception: ReceptionDTO): void => {
    setAnnulerConfirm({ open: true, item: reception });
  }, []);

  const handleConfirmAnnuler = useCallback(async (): Promise<void> => {
    if (!annulerConfirm.item?.id) {
      return;
    }
    try {
      await receptionService.annuler(annulerConfirm.item.id);
      toast.success('Réception annulée, stock rétabli');
      await loadReceptions();
      await loadCommandes();
    } catch (error) {
      console.error('Erreur annulation réception:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de l’annulation'));
    } finally {
      setAnnulerConfirm({ open: false, item: null });
    }
  }, [annulerConfirm.item, loadCommandes, loadReceptions, toast]);

  const handleValider = useCallback(
    async (item: ReceptionDTO): Promise<void> => {
      try {
        await receptionService.valider(item.id);
        toast.success('Réception validée : stock mis à jour');
        await loadReceptions();
        await loadCommandes();
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erreur lors de la validation'));
      }
    },
    [loadCommandes, loadReceptions, toast]
  );

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const commandeId = Number(data.commandeId ?? 0);

      if (!editing?.id && !commandeId) {
        toast.error('Sélectionnez une commande');
        return;
      }

      try {
        setSubmitting(true);
        if (editing?.id) {
          const lignes = ((data.lignes as LigneSaisie[] | undefined) ?? editing.lignes)
            .filter((l) => l.quantiteRecu > 0)
            .map((l) => ({
              ligneCommandeId: l.ligneCommandeId,
              produitId: l.produitId,
              quantiteRecu: l.quantiteRecu,
            }));
          if (lignes.length === 0) {
            toast.error('Saisissez au moins une quantité reçue');
            return;
          }
          const request: ReceptionUpdateRequest = { commandeId: editing.commandeId, lignes };
          await receptionService.update(editing.id, request);
          toast.success('Réception mise à jour');
        } else {
          // On reçoit par défaut tout ce qui reste à recevoir sur la commande.
          const commande = await commandeFournisseurService.findById(commandeId);
          const lignes = (commande.lignes ?? [])
            .map((l) => ({
              ligneCommandeId: l.id,
              produitId: l.produitId,
              quantiteRecu: Number(l.quantiteFournie ?? 0) - Number(l.quantiteRecue ?? 0),
            }))
            .filter((l) => l.quantiteRecu > 0);
          if (lignes.length === 0) {
            toast.error('Tout a déjà été reçu pour cette commande');
            return;
          }
          const request: ReceptionCreateRequest = { commandeId, lignes };
          await receptionService.create(request);
          toast.success('Réception créée : validez-la pour faire entrer le stock');
        }
        setShowForm(false);
        setEditing(null);
        await loadReceptions();
        await loadCommandes();
      } catch (error) {
        console.error('Erreur enregistrement réception:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadCommandes, loadReceptions, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'commandeId',
        label: 'Commande',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingCommandes || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingCommandes
                ? 'Chargement...'
                : commandes.length === 0
                  ? 'Aucune commande réceptionnable (envoyée ou réception partielle)'
                  : '-- Sélectionner une commande --'}
            </option>
            {commandes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.numCommande} · {(c.etatCom && ETAT_COMMANDE_LABELS[c.etatCom]) || ''}
              </option>
            ))}
          </select>
        ),
      },
      ...(editing?.id
        ? [
            {
              name: 'lignes',
              label: 'Quantités reçues',
              type: 'custom',
              fullWidth: true,
              render: (props: { value: unknown; onChange: (value: unknown) => void }) => {
                const lignes = Array.isArray(props.value) ? (props.value as LigneSaisie[]) : [];
                return (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-600">
                        <th className="py-1">Produit</th>
                        <th className="py-1 w-32">Reste à recevoir</th>
                        <th className="py-1 w-32">Reçu</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lignes.map((l, idx) => (
                        <tr key={l.ligneCommandeId}>
                          <td className="py-1">{l.libelle}</td>
                          <td className="py-1">{l.max}</td>
                          <td className="py-1">
                            <input
                              type="number"
                              min={0}
                              max={l.max}
                              value={l.quantiteRecu}
                              onChange={(e) =>
                                props.onChange(
                                  lignes.map((x, k) =>
                                    k === idx ? { ...x, quantiteRecu: Number(e.target.value) || 0 } : x
                                  )
                                )
                              }
                              className="w-24 border border-gray-300 rounded-md px-2 py-1"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                );
              },
            } as FormField,
          ]
        : []),
    ],
    [commandes, editing?.id, loadingCommandes]
  );

  const columns: Column<ReceptionDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'dateReception',
        title: 'Date de réception',
        width: '180px',
        type: 'datetime',
      },
      {
        key: 'commande',
        title: 'Commande',
        width: '190px',
        render: (_: unknown, item: ReceptionDTO) =>
          item.numCommande ?? item.commande?.numCommande ?? '-',
      },
      {
        key: 'fournisseur',
        title: 'Fournisseur',
        width: '200px',
        render: (_: unknown, item: ReceptionDTO) =>
          item.nomFournisseur ?? item.commande?.fournisseur?.nomFournisseur ?? '-',
      },
      {
        key: 'lignes',
        title: 'Lignes',
        width: '90px',
        render: (_: unknown, item: ReceptionDTO) => item.nombreLignes ?? item.lignes?.length ?? 0,
      },
      {
        key: 'statut',
        title: 'Statut',
        width: '110px',
        render: (_: unknown, item: ReceptionDTO) => item.statutLabel ?? item.statut ?? '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Réceptions</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle réception</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier la réception' : 'Ajouter une réception'}
            fields={formFields}
            initialData={
              (editing || { commandeId: 0, lignes: [] }) as unknown as Record<string, unknown>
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
        title="Supprimer la réception"
        message={`Êtes-vous sûr de vouloir supprimer cette réception ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <ConfirmDialog
        isOpen={annulerConfirm.open}
        title="Annuler la réception"
        message="Annuler ce brouillon de réception ? Aucun stock n'a encore été modifié."
        onConfirm={handleConfirmAnnuler}
        onCancel={() => setAnnulerConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={receptions}
          columns={columns}
          loading={loading}
          title="Liste des réceptions"
          // Brouillon : modifiable, supprimable, validable
          onEdit={handleEdit}
          canEdit={(r) => r.statut === 'BROUILLON'}
          onDelete={handleDelete}
          canDelete={(r) => r.statut === 'BROUILLON'}
          customActions={(item) =>
            item.statut !== 'BROUILLON' ? null : (
            <>
            <button
              type="button"
              onClick={() => handleValider(item)}
              className="inline-flex items-center gap-1 text-xs text-green-700 hover:text-green-600 mr-2"
              title="Valider la réception (entrée en stock)"
            >
              <CheckCircle className="w-4 h-4" /> Valider
            </button>
            <button
              type="button"
              onClick={() => handleAnnuler(item)}
              className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-500 mr-2"
              title="Annuler la réception (sortie de stock)"
            >
              <XCircle className="w-4 h-4" />
            </button>
            </>
          )}
          searchable={true}
          searchPlaceholder="Rechercher une réception..."
          emptyMessage="Aucune réception trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Receptions;