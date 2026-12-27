import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import seuilAlerteService from '../services/seuilAlerteService';
import { produitService } from '../services/produitService';
import type { FormField } from '../../../components/Form';
import type { ProduitDTO } from '../types/produit';
import type {
  SeuilAlerteCreateRequest,
  SeuilAlerteDTO,
} from '../types/seuil';

import { getApiErrorMessage } from '../../../utils/apiError';
interface SeuilFormData {
  id?: number;
  produitId: number;
  seuilMinimum: number;
  seuilCritique: number;
  notificationEmail: boolean;
}

const SeuilsAlerte: React.FC = () => {
  const toast = useToast();
  const { casaId } = useCasa();
  const { user } = useAuth();
  const sansEntreprise = user?.superAdmin === true && casaId == null;

  const [seuils, setSeuils] = useState<SeuilAlerteDTO[]>([]);
  const [produits, setProduits] = useState<ProduitDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingProduits, setLoadingProduits] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingSeuil, setEditingSeuil] = useState<SeuilFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: SeuilAlerteDTO | null;
  }>({ open: false, item: null });

  const loadSeuils = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await seuilAlerteService.findAll();
      setSeuils(data || []);
    } catch (error) {
      console.error('Erreur chargement seuils:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les seuils d’alerte'));
      setSeuils([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadProduits = useCallback(async (): Promise<void> => {
    setLoadingProduits(true);
    try {
      const data = await produitService.findAllProduits();
      setProduits(data || []);
    } catch (error) {
      console.error('Erreur chargement produits:', error);
      setProduits([]);
    } finally {
      setLoadingProduits(false);
    }
  }, []);

  useEffect(() => {
    // Superadmin sans entreprise choisie : le serveur refuserait la demande (409).
    if (sansEntreprise) {
      setSeuils([]);
      setProduits([]);
      return;
    }
    loadSeuils();
    loadProduits();
  }, [loadSeuils, loadProduits, casaId, sansEntreprise]);

  const handleCreate = useCallback((): void => {
    setEditingSeuil(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((seuil: SeuilAlerteDTO): void => {
    setEditingSeuil({
      id: seuil.id,
      produitId: seuil.produitId ?? 0,
      seuilMinimum: seuil.seuilMinimum,
      seuilCritique: seuil.seuilCritique,
      notificationEmail: seuil.notificationEmail ?? false,
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((seuil: SeuilAlerteDTO): void => {
    setConfirm({ open: true, item: seuil });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await seuilAlerteService.delete(confirm.item.id);
      toast.success('Seuil d’alerte supprimé');
      await loadSeuils();
    } catch (error) {
      console.error('Erreur suppression seuil:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadSeuils, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const produitId = Number(data.produitId ?? 0);
      const seuilMinimum = Number(data.seuilMinimum ?? 0);
      const seuilCritique = Number(data.seuilCritique ?? 0);
      const notificationEmail = Boolean(data.notificationEmail);

      if (!produitId) {
        toast.error('Sélectionnez un produit');
        return;
      }

      try {
        setSubmitting(true);
        const request: SeuilAlerteCreateRequest = {
          produitId,
          seuilMinimum,
          seuilCritique,
          notificationEmail,
        };
        if (editingSeuil?.id) {
          await seuilAlerteService.update(editingSeuil.id, request);
          toast.success('Seuil d’alerte mis à jour');
        } else {
          await seuilAlerteService.create(request);
          toast.success('Seuil d’alerte créé');
        }

        setShowForm(false);
        setEditingSeuil(null);
        await loadSeuils();
      } catch (error) {
        console.error('Erreur enregistrement seuil:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editingSeuil, loadSeuils, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditingSeuil(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'produitId',
        label: 'Produit',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingProduits || !!editingSeuil?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingProduits
                ? 'Chargement...'
                : produits.length === 0
                  ? 'Aucun produit disponible'
                  : '-- Sélectionner un produit --'}
            </option>
            {produits.map((p) => (
              <option key={p.id} value={p.id}>
                {p.libelle || p.codeProduit}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'seuilMinimum',
        label: 'Seuil minimum',
        type: 'number',
        required: true,
        placeholder: 'Ex : 10',
      },
      {
        name: 'seuilCritique',
        label: 'Seuil critique',
        type: 'number',
        required: true,
        placeholder: 'Ex : 3',
      },
      {
        name: 'notificationEmail',
        label: 'Notification par e-mail',
        type: 'checkbox',
        required: false,
      },
    ],
    [editingSeuil?.id, loadingProduits, produits]
  );

  const columns: Column<SeuilAlerteDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      {
        key: 'produit',
        title: 'Produit',
        width: '260px',
        render: (_: unknown, item: SeuilAlerteDTO) =>
          item.produitLibelle ?? item.produitCode ?? '-',
      },
      {
        key: 'seuilMinimum',
        title: 'Seuil min',
        width: '120px',
        render: (value: unknown) => Number(value ?? 0),
      },
      {
        key: 'seuilCritique',
        title: 'Seuil critique',
        width: '130px',
        render: (value: unknown) => Number(value ?? 0),
      },
      {
        key: 'notificationEmail',
        title: 'Notif. e-mail',
        width: '130px',
        type: 'boolean',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      {sansEntreprise && (
        <div className="col-span-12">
          <NoCasaWarning />
        </div>
      )}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Seuils d'alerte
          </h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau seuil</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingSeuil ? 'Modifier le seuil d’alerte' : 'Ajouter un seuil d’alerte'}
            fields={formFields}
            initialData={
              (editingSeuil || {
                produitId: 0,
                seuilMinimum: 0,
                seuilCritique: 0,
                notificationEmail: true,
              }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingSeuil ? 'Mettre à jour' : 'Ajouter'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le seuil d'alerte"
        message={`Êtes-vous sûr de vouloir supprimer ce seuil ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={seuils}
          columns={columns}
          loading={loading}
          title="Seuils d'alerte"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher par produit..."
          emptyMessage="Aucun seuil d'alerte trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default SeuilsAlerte;