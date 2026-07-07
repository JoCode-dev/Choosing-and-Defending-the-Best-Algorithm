# Choosing and Defending the Best Algorithm — Task Scheduling

Optimisation du backend d'une plateforme de livraison : sélectionner le **nombre
maximum de tâches non chevauchantes** qu'un seul livreur peut effectuer.

C'est le problème classique de la **sélection d'activités** (Activity Selection).

## Contenu du projet

| Fichier             | Rôle                                                             |
| ------------------- | --------------------------------------------------------------- |
| `taskScheduler.js`  | Implémentation des deux algorithmes (brute-force + greedy)      |
| `benchmark.js`      | Mesure des temps d'exécution sur de grandes entrées             |
| `stressTest.js`     | Cas limites (bonus)                                             |

## Comment exécuter

```bash
node taskScheduler.js   # validation sur l'échantillon fourni
node benchmark.js       # comparaison de performance
node stressTest.js      # cas limites
```

---

## 1. Les deux algorithmes

### Brute-force

Énumère les `2^n` sous-ensembles possibles des tâches, garde ceux qui sont
valides (aucun chevauchement) et retourne le plus grand.

- **Temps :** `O(2^n · n²)`
- **Espace :** `O(n)`
- Garantit l'optimum mais inutilisable au-delà de ~20 tâches.

### Greedy (glouton)

Trie les tâches par **heure de fin la plus précoce**, puis les parcourt une
seule fois en prenant chaque tâche qui commence après la fin de la dernière
tâche sélectionnée.

- **Temps :** `O(n log n)` (dominé par le tri)
- **Espace :** `O(n)`
- Prouvé **optimal** pour ce problème : libérer le livreur au plus tôt laisse
  toujours le maximum de place pour les tâches suivantes.

---

## 2. Résultats d'exécution

### Échantillon fourni (6 tâches)

Les deux algorithmes retournent **4 tâches** :
`{1-3}, {4-6}, {6-7}, {8-10}` — résultats identiques ✅

### Benchmark (valeurs mesurées, Node v24)

| n            | Brute-force | Greedy     |
| ------------ | ----------- | ---------- |
| 10           | ~0,5 ms     | < 0,1 ms   |
| 15           | ~2,9 ms     | < 0,1 ms   |
| 18           | ~22 ms      | ~0,1 ms    |
| 20           | ~95 ms      | —          |
| 22           | ~350 ms     | —          |
| 10 000       | impossible  | ~2 ms      |
| 100 000      | impossible  | ~25 ms     |
| 1 000 000    | impossible  | ~410 ms    |

Le brute-force **double son temps à chaque tâche ajoutée** : à 22 tâches il est
déjà plus lent que le greedy sur **1 million** de tâches.

---

## 3. Comparaison des deux approches

**Rapidité sur grandes entrées.** Le greedy est incomparablement plus rapide.
En `O(n log n)` il traite 10 000 tâches en ~2 ms et 1 million en ~0,4 s. Le
brute-force est en `O(2^n)` : chaque tâche supplémentaire double le travail, ce
qui le rend physiquement impossible dès quelques dizaines de tâches (2^10000
dépasse le nombre d'atomes de l'univers). Pour un système temps réel qui traite
des milliers de tâches par seconde, seul le greedy tient.

**Maintenabilité et montée en charge.** Le greedy est aussi le plus simple :
un tri suivi d'une boucle unique, faciles à lire, tester et faire évoluer (par
exemple ajouter des priorités ou plusieurs livreurs). Le brute-force manipule
des masques de bits et une explosion combinatoire — plus difficile à faire
évoluer et impossible à paralléliser utilement.

**Compromis mémoire.** Les deux sont en `O(n)`. Le greedy garde une copie triée
plus la liste résultat. Le brute-force ne stocke qu'un sous-ensemble courant,
mais son coût réel est le **temps**, pas la mémoire : il « meurt » par explosion
temporelle bien avant tout problème de RAM.

---

## 4. Recommandation

**On retient le greedy (glouton) pour le système final.**

Il est à la fois **optimal** (il donne exactement le même résultat que le
brute-force sur tous nos tests et cas limites), **rapide** (`O(n log n)`,
compatible avec le temps réel et des milliers de tâches par seconde),
**économe** en mémoire et **simple** à maintenir. C'est le seul choix viable à
l'échelle demandée.

**Quand le brute-force reste-t-il pertinent ?** Uniquement comme **oracle de
test** : sur de très petites entrées (n ≤ ~20) il sert à vérifier que le greedy
renvoie bien la solution optimale (ce qu'on exploite dans `stressTest.js`). Il
peut aussi servir de référence pédagogique, ou si le problème changeait pour une
variante où le glouton n'est plus optimal (contraintes supplémentaires,
pondérations complexes) — auquel cas on passerait plutôt à la programmation
dynamique.

---

## 5. Bonus — Stress test

Tous les cas limites passent, et le greedy concorde avec le brute-force partout
où ce dernier peut tourner :

| Cas                          | Attendu | Greedy | Brute-force |
| ---------------------------- | ------- | ------ | ----------- |
| Toutes chevauchantes         | 1       | 1 ✅   | 1 ✅        |
| Toutes disjointes            | n       | n ✅   | n ✅        |
| Même heure de début          | 1       | 1 ✅   | 1 ✅        |
| Même heure de fin            | 1       | 1 ✅   | 1 ✅        |
| Entrée vide                  | 0       | 0 ✅   | 0 ✅        |
| Une seule tâche              | 1       | 1 ✅   | 1 ✅        |
| Tâches de durée nulle        | n       | n ✅   | n ✅        |
| 50 000 chevauchantes         | 1       | 1 ✅   | ignoré (explose) |

**Conclusion du stress test :** le greedy ne casse ni ne ralentit sur aucun cas,
y compris 50 000 tâches toutes chevauchantes. Le brute-force, lui, ne franchit
pas la barre des ~22 tâches — il ne monte pas en charge.
