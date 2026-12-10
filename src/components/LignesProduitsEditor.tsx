import React from 'react';
import { Plus, XCircle } from 'lucide-react';
import type { ProduitDTO } from '../pages/stocks/types/produit';

/** Une ligne saisie : produit, quantité et (optionnel) prix unitaire HT. */
export interface LigneProduitForm {
  produitId: number;
  quantite: number;
  prixUnitaire?: number;
}

interface Props {
  produits: ProduitDTO[];
  value: unknown;
  onChange: (lignes: LigneProduitForm[]) => void;
  /** Prix unitaire HT modifiable (achats) ; sinon prix de vente du produit. */
  prixEditable?: boolean;
  /** Prix HT proposé par défaut pour un produit. */
  prixParDefaut?: (p: ProduitDTO) => number;
}

const fcfa = (v: number): string =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(v || 0);

const cls =
  'border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1';

/** Éditeur de lignes « produit × quantité » partagé par ventes et achats. */
const LignesProduitsEditor: React.FC<Props> = ({
  produits,
  value,
  onChange,
  prixEditable = false,
  prixParDefaut = (p) => Number(p.prixHt ?? 0),
}) => {
  const lignes: LigneProduitForm[] = Array.isArray(value) ? (value as LigneProduitForm[]) : [];
  const maj = (i: number, patch: Partial<LigneProduitForm>) =>
    onChange(lignes.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const prixHt = (l: LigneProduitForm): number => {
    const p = produits.find((x) => x.id === l.produitId);
    if (!p) return 0;
    return l.prixUnitaire ?? prixParDefaut(p);
  };
  const ttc = (l: LigneProduitForm): number => {
    const p = produits.find((x) => x.id === l.produitId);
    return prixHt(l) * (1 + Number(p?.tauxTva ?? 0) / 100) * (l.quantite || 0);
  };
  const total = lignes.reduce((s, l) => s + ttc(l), 0);

  return (
    <div className="space-y-2">
      {lignes.map((l, i) => (
        <div key={i} className="flex items-center gap-2">
          <select
            aria-label={`Produit ligne ${i + 1}`}
            value={l.produitId}
            onChange={(e) => {
              const id = Number(e.target.value);
              const p = produits.find((x) => x.id === id);
              maj(i, {
                produitId: id,
                prixUnitaire: prixEditable && p ? prixParDefaut(p) : undefined,
              });
            }}
            className={`${cls} flex-1`}
          >
            <option value={0}>-- Produit --</option>
            {produits.map((x) => (
              <option key={x.id} value={x.id}>
                {x.libelle}
              </option>
            ))}
          </select>
          <input
            aria-label={`Quantité ligne ${i + 1}`}
            type="number"
            min={1}
            value={l.quantite}
            onChange={(e) => maj(i, { quantite: Number(e.target.value) })}
            className={`${cls} w-24`}
          />
          {prixEditable && (
            <input
              aria-label={`Prix unitaire HT ligne ${i + 1}`}
              type="number"
              min={0}
              value={l.prixUnitaire ?? ''}
              placeholder="Prix HT"
              onChange={(e) => maj(i, { prixUnitaire: Number(e.target.value) })}
              className={`${cls} w-28`}
            />
          )}
          <span className="w-28 text-right text-sm text-gray-600">{fcfa(ttc(l))}</span>
          <button
            type="button"
            aria-label={`Retirer la ligne ${i + 1}`}
            onClick={() => onChange(lignes.filter((_, j) => j !== i))}
            className="text-red-600 px-2"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      ))}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => onChange([...lignes, { produitId: 0, quantite: 1 }])}
          className="text-theme-1 text-sm inline-flex items-center gap-1"
        >
          <Plus className="w-4 h-4" /> Ajouter un produit
        </button>
        <span className="text-sm font-medium">Total TTC : {fcfa(total)}</span>
      </div>
    </div>
  );
};

export default LignesProduitsEditor;
