# Bonus – Conflits de merge avancés

> **Niveau** : Avancé  
> **Prérequis** : Avoir fait les TPs de base sur les branches et les conflits  
> **Durée estimée** : 1h30

Ce dépôt simule un vrai projet Node.js (`TaskManager`) avec une base de code existante. Tu vas provoquer et résoudre des conflits dans des scénarios réalistes : plusieurs fichiers en conflit simultanément, conflits en cascade, stratégies de résolution différentes.

---

## Contexte

Tu travailles sur une application de gestion de tâches. Deux développeurs ont travaillé en parallèle sur les mêmes fichiers. Tu dois intégrer leur travail sans rien perdre.

---

## Exercice 1 – Conflit multi-fichiers

### Mise en place

```bash
git clone https://github.com/JSurquin/bonus-exercices-merge-conflicts.git
cd bonus-exercices-merge-conflicts
```

### Ce que tu dois faire

**Étape 1** – Crée la branche du dev A :

```bash
git switch -c dev/alice
```

Modifie `src/config.js` :
- Change `port` du serveur de `3000` à `8080`
- Active `notifications: true` dans `features`
- Change `jwtExpiry` de `"7d"` à `"24h"`

Commite : `feat(config): update server port and enable notifications`

**Étape 2** – Reviens sur `main` et crée la branche du dev B :

```bash
git switch main
git switch -c dev/bob
```

Modifie `src/config.js` :
- Change `port` du serveur de `3000` à `4000`
- Active `darkMode: true` dans `features`
- Change `bcryptRounds` de `10` à `12`

Commite : `feat(config): update port and security settings`

**Étape 3** – Merge et résolution :

```bash
git switch main
git merge dev/alice
git merge dev/bob   # → conflit garanti !
```

Résoudre le conflit en **combinant** les deux modifications (pas juste choisir un côté) :
- Port final : `8080` (alice gagne)
- notifications : `true` (alice)
- darkMode : `true` (bob)
- jwtExpiry : `"24h"` (alice)
- bcryptRounds : `12` (bob)

```bash
git add src/config.js
git commit -m "merge: combine alice and bob config changes"
```

---

## Exercice 2 – Conflit sur la logique métier

### Ce que tu dois faire

**Étape 1** – Branche `feature/task-filter` :

```bash
git switch -c feature/task-filter
```

Dans `src/app.js`, **modifie** la méthode `getTasksByPriority` pour qu'elle accepte un tableau de priorités :

```js
getTasksByPriority(priorities) {
  const list = Array.isArray(priorities) ? priorities : [priorities];
  return this.tasks.filter((t) => list.includes(t.priority));
}
```

Ajoute aussi une méthode `getOverdueTasks(deadline)` après `getSummary` :

```js
getOverdueTasks(deadline) {
  return this.tasks.filter(
    (t) => t.status !== "done" && new Date(t.createdAt) < new Date(deadline)
  );
}
```

Commite : `feat(tasks): support multiple priority filter and overdue detection`

**Étape 2** – Reviens sur `main`, crée `feature/task-assign` :

```bash
git switch main
git switch -c feature/task-assign
```

Dans `src/app.js`, **modifie** la méthode `getTasksByPriority` pour filtrer aussi par assignee :

```js
getTasksByPriority(priority, assignee = null) {
  let result = this.tasks.filter((t) => t.priority === priority);
  if (assignee) result = result.filter((t) => t.assignee === assignee);
  return result;
}
```

Ajoute aussi une méthode `reassign(id, newAssignee)` après `getSummary` :

```js
reassign(id, newAssignee) {
  const task = this.tasks.find((t) => t.id === id);
  if (task) task.assignee = newAssignee;
  return task;
}
```

Commite : `feat(tasks): add assignee filter and reassign method`

**Étape 3** – Merge et résolution :

```bash
git switch main
git merge feature/task-filter
git merge feature/task-assign   # → conflit sur getTasksByPriority !
```

Résoudre en **combinant** les deux versions de `getTasksByPriority` :

```js
getTasksByPriority(priorities, assignee = null) {
  const list = Array.isArray(priorities) ? priorities : [priorities];
  let result = this.tasks.filter((t) => list.includes(t.priority));
  if (assignee) result = result.filter((t) => t.assignee === assignee);
  return result;
}
```

Conserver **toutes** les nouvelles méthodes (`getOverdueTasks` ET `reassign`).

```bash
git add src/app.js
git commit -m "merge: combine priority filter and assignee features"
```

---

## Exercice 3 – Conflit en cascade (3 branches)

### Ce que tu dois faire

À partir de `main`, crée **3 branches** qui modifient toutes `src/utils.js` :

```bash
# Branche 1
git switch -c feature/utils-validation
```
Ajoute cette fonction à la fin de `src/utils.js` (avant `module.exports`) :
```js
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
```
Ajoute `validateEmail` dans `module.exports`.  
Commite : `feat(utils): add email validation`

```bash
git switch main
git switch -c feature/utils-truncate
```
Ajoute cette fonction à la fin de `src/utils.js` (avant `module.exports`) :
```js
function truncate(text, maxLength = 50) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}
```
Modifie aussi `formatDate` pour accepter un format :
```js
function formatDate(date, locale = "fr-FR") {
  return new Date(date).toLocaleDateString(locale);
}
```
Ajoute `truncate` dans `module.exports`.  
Commite : `feat(utils): add truncate and improve formatDate`

```bash
git switch main
git switch -c feature/utils-sort
```
Ajoute cette fonction à la fin de `src/utils.js` (avant `module.exports`) :
```js
function sortByKey(array, key, order = "asc") {
  return [...array].sort((a, b) => {
    if (order === "desc") return a[key] < b[key] ? 1 : -1;
    return a[key] > b[key] ? 1 : -1;
  });
}
```
Ajoute `sortByKey` dans `module.exports`.  
Commite : `feat(utils): add sortByKey helper`

### Merge en cascade

```bash
git switch main
git merge feature/utils-validation
git merge feature/utils-truncate   # → conflit probable sur module.exports et formatDate
git merge feature/utils-sort       # → conflit probable sur module.exports
```

À chaque conflit : résoudre en **gardant tout** (toutes les fonctions, toutes les exportations).

---

## Exercice 4 – Utiliser `git mergetool` ou `--strategy-option`

### Exploration des outils

```bash
# Voir les options de stratégie disponibles
git merge --help

# Merger en choisissant systématiquement "notre" version (ours)
git merge -X ours feature/ma-branche

# Merger en choisissant systématiquement "leur" version (theirs)
git merge -X theirs feature/ma-branche

# Lister les fichiers en conflit
git diff --name-only --diff-filter=U

# Prendre notre version sur un fichier spécifique
git checkout --ours src/config.js

# Prendre leur version sur un fichier spécifique
git checkout --theirs src/config.js
```

### À faire

1. Recrée le scénario de l'exercice 1 sur une nouvelle branche
2. Lors du merge, utilise `-X theirs` pour résoudre automatiquement
3. Vérifie le résultat et comprends ce qui a été gardé / perdu
4. Refais le même merge avec `-X ours` et compare

---

## Points de validation

- [ ] Exercice 1 : `git log --oneline main` montre un commit de merge avec les configs combinées
- [ ] Exercice 2 : `src/app.js` contient `getOverdueTasks`, `reassign` et la signature combinée de `getTasksByPriority`
- [ ] Exercice 3 : `src/utils.js` exporte `formatDate`, `slugify`, `paginate`, `deepMerge`, `validateEmail`, `truncate`, `sortByKey`
- [ ] Exercice 4 : tu sais utiliser `-X ours` et `-X theirs` et tu comprends la différence

## Commandes utiles en cas de blocage

```bash
git merge --abort          # annuler un merge en cours
git status                 # voir les fichiers en conflit
git diff                   # voir les marqueurs de conflit
git log --graph --oneline --all   # visualiser l'historique
```
