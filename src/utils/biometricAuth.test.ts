import { describe, expect, it } from 'vitest';
import { averageFaceDescriptors, computeDescriptorSimilarity } from './biometricAuth';

describe('computeDescriptorSimilarity', () => {
  it('retourne 1 pour deux descripteurs unitaires identiques', () => {
    const d = [1 / Math.sqrt(2), 1 / Math.sqrt(2)];
    expect(computeDescriptorSimilarity(d, d)).toBeCloseTo(1, 10);
  });

  it('retourne 0 pour des descripteurs orthogonaux', () => {
    expect(computeDescriptorSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 10);
  });

  it('retourne 0 si les longueurs diffèrent', () => {
    expect(computeDescriptorSimilarity([1, 0, 0], [1, 0])).toBe(0);
  });

  it('retourne 0 si un descripteur est vide', () => {
    expect(computeDescriptorSimilarity([], [])).toBe(0);
    expect(computeDescriptorSimilarity([], [1, 2])).toBe(0);
  });

  it('est symétrique', () => {
    const a = [0.6, 0.8];
    const b = [0.8, 0.6];
    expect(computeDescriptorSimilarity(a, b)).toBeCloseTo(computeDescriptorSimilarity(b, a), 10);
  });
});

describe('averageFaceDescriptors', () => {
  it('retourne un tableau vide si aucun descripteur', () => {
    expect(averageFaceDescriptors([])).toEqual([]);
  });

  it('renvoie le même vecteur normalisé pour un descripteur unique', () => {
    const result = averageFaceDescriptors([[3, 4]]);
    expect(result).toHaveLength(2);
    expect(result[0]).toBeCloseTo(0.6, 10);
    expect(result[1]).toBeCloseTo(0.8, 10);
  });

  it('produit toujours un vecteur de norme 1', () => {
    const result = averageFaceDescriptors([
      [1, 0],
      [0, 1],
      [1, 1],
    ]);
    const norm = Math.sqrt(result.reduce((acc, v) => acc + v * v, 0));
    expect(norm).toBeCloseTo(1, 10);
  });

  it('moyenne correctement des descripteurs colinéaires', () => {
    const result = averageFaceDescriptors([
      [1, 0],
      [2, 0],
    ]);
    expect(result[0]).toBeCloseTo(1, 10);
    expect(result[1]).toBeCloseTo(0, 10);
  });

  it('ignore les descripteurs de longueur incohérente sans planter', () => {
    const result = averageFaceDescriptors([
      [1, 0],
      [1, 0, 0],
    ]);
    expect(result).toHaveLength(2);
    expect(result[0]).toBeCloseTo(1, 10);
  });

  it('ne divise pas par zéro pour des descripteurs nuls', () => {
    const result = averageFaceDescriptors([
      [0, 0],
      [0, 0],
    ]);
    expect(result).toEqual([0, 0]);
    expect(result.every(Number.isFinite)).toBe(true);
  });
});
