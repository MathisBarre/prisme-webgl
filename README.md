<div align="center">
  <h1>Prisme · Le fil des songes</h1>
  <p>Un visualiseur musical en WebGL 2, dessiné en temps réel dans ton navigateur.</p>
  <p>
    <a href="https://mathisbarre.github.io/prisme-webgl/"><strong>▶ Lancer le voyage</strong></a> &nbsp; · &nbsp;
    <a href="https://github.com/MathisBarre/prisme-webgl/releases/latest/download/Prisme.html">Télécharger la version hors ligne</a> &nbsp; · &nbsp;
    <a href="docs/images/atlas.jpg">Voir les 30 scènes</a>
  </p>
  <a href="https://mathisbarre.github.io/prisme-webgl/">
    <img width="100%" src="docs/images/filaments.webp" alt="Un faisceau de fils multicolores se replie sur lui-même et la caméra glisse à travers la boucle. Ouvrir Prisme.">
  </a>
  <p><sub>Le premier frisson · Extrait à vitesse réelle avec le motif de test silencieux à 120 BPM</sub></p>
</div>

Une ligne se dédouble, se noue et finit par devenir un récif de verre. Plus loin, une planète en vinyle se fend et ses sillons dessinent un soleil sur une ville de papier. Les trente scènes forment une boucle de **douze minutes**. La musique fait vibrer les fils, plie les ailes et déforme le métal. La caméra suit son propre mouvement.

## Première écoute

1. [Ouvre Prisme](https://mathisbarre.github.io/prisme-webgl/) dans un navigateur compatible WebGL 2. Le voyage démarre en silence.
2. Appuie sur **L** pour choisir un ou plusieurs morceaux locaux. Pour une musique déjà en lecture dans un autre onglet, appuie sur **O**, choisis l’onglet et coche le partage de l’audio.
3. Passe en plein écran avec **F**. Au bout de trois secondes, les commandes s’effacent. Les touches **←** et **→** permettent de changer de scène sans les réveiller.

Tu peux aussi essayer **B**. Le motif de test fait réagir les formes sans produire de son.

## Six portes d’entrée

Chaque image ouvre le voyage à l’instant de la capture. À partir de là, la traversée continue.

| [![Une gerbe de points roses et bleus dessine des ailes](docs/images/52.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=52) | [![Une graine orange au cœur d’une corolle de soie bleue](docs/images/150.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=150) | [![Des reflets verts et bleus glissent sur une surface de métal liquide](docs/images/272.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=272) |
| :---: | :---: | :---: |
| **00:52** · Poussière de papillon | **02:30** · La graine | **04:32** · Mercure liquide |
| [![Une planète striée de sillons multicolores s’ouvre en deux](docs/images/368.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=368) | [![Un soleil rayé au-dessus de montagnes en accordéon](docs/images/488.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=488) | [![Des éclats de papier coloré se déploient dans le ciel](docs/images/638.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=638) |
| **06:08** · Une planète en vinyle | **08:08** · La ville de papier | **10:38** · Les cerfs-volants |

Pour partager un instant précis, ajoute sa position en secondes à l’adresse. [`#t=416`](https://mathisbarre.github.io/prisme-webgl/#t=416) t’emmène au cœur de la foudre à 6 min 56 s.

## Commandes

| Touches | Action |
| --- | --- |
| **←** / **→** | Glisser au repère précédent ou suivant |
| **R** puis **01** à **30** | Rejoindre un passage. Les touches **1** à **9** fonctionnent aussi directement. |
| **↑** / **↓**, **V**, **0** | Régler la vitesse entre 0,25 et 3 ×, ouvrir le curseur ou revenir à 1 × |
| **A** | Suspendre le trajet. Le son et le mouvement des matières continuent. |
| **G** | Parcourir la boucle en galerie, à raison de 15 secondes par scène |
| **F** ou double-clic | Basculer le plein écran |
| **Échap** | Fermer le panneau actif |
| **P**, **E** | Régler la qualité et voir le débit d’images, ou maintenir l’écran allumé |
| **I**, **L**, **O**, **M** | Ouvrir les sources, lire des fichiers, écouter le partage ou le micro |
| **B**, **S** | Lancer le test silencieux à 120 BPM ou arrêter et libérer la source |
| **+** / **−** | Renforcer ou atténuer la réaction aux graves |
| **D**, **H**, **C** | Ouvrir le labo, figer ou reprendre le graphe, comparer A et B |
| Dans le labo, **Maj + R**, **Maj + C**, **Maj + V** | Réinitialiser les cinq réglages audio, copier ou importer le profil JSON v1 avec la vitesse |

## Comment Prisme écoute

Un AudioWorklet mesure les graves toutes les 5 ms. Pour distinguer un coup de grosse caisse d’une note tenue, le détecteur compare une enveloppe de 28 ms à une référence de 220 ms. Chaque attaque retenue déclenche une onde qui se propage dans la géométrie. Le labo affiche les six dernières secondes et le délai de cette onde à mi-course sur la matière.

<details>
<summary><strong>Expérience · faire apparaître une dixième frappe</strong></summary>

1. Ouvre **D**, rétablis les valeurs par défaut avec **Maj + R**, puis démarre **B**.
2. Entre 5,6 et 6 secondes, appuie sur **C**. Survole le graphe vers 5,1 secondes. Le second coup du doublet dépasse le seuil, mais tombe dans les 170 ms de verrouillage.
3. Réduis l’intervalle à 60 ms. B compte alors dix impacts et A en garde neuf. Les deux calculs utilisent les mêmes mesures. Le gain règle la force de l’onde et la décroissance sa durée.
4. Appuie sur **H** pour retrouver le direct. **Maj + R** restaure les cinq réglages et **S** coupe le test.

</details>

### Audio et vie privée

Prisme analyse le son sur ton appareil. L’application n’enregistre et ne transmet ni audio ni vidéo. Le micro et le partage ne sont jamais renvoyés dans les haut-parleurs. Le partage d’onglet peut demander une piste vidéo, que Prisme désactive. Sans piste audio, la capture est libérée.

Les fichiers s’enchaînent une seule fois dans l’ordre fourni par le navigateur. Les préférences sont mémorisées localement quand le navigateur le permet. Chaque ouverture démarre en silence.

### Compatibilité

- Active l’accélération graphique pour WebGL 2. Le mode **Auto** adapte la définition pour viser 60 images/s. Le menu **P** indique le débit réellement obtenu.
- La capture audio et le maintien de l’écran allumé dépendent du navigateur, du système et des autorisations. Pour tester ces fonctions, privilégie la [version HTTPS](https://mathisbarre.github.io/prisme-webgl/) ou localhost.
- [Prisme.html](https://github.com/MathisBarre/prisme-webgl/releases/latest/download/Prisme.html) contient le code, les shaders et l’analyseur audio. Tu peux l’ouvrir hors connexion. Si une fonction audio est bloquée sur disque, utilise la version HTTPS.

## Développement

Prévoir Node.js ≥ 22.13 et pnpm 10.34.3. L’intégration continue utilise Node.js 24.

```sh
git clone https://github.com/MathisBarre/prisme-webgl.git
cd prisme-webgl
pnpm install --frozen-lockfile
pnpm dev
```

| Commande | Résultat |
| --- | --- |
| `pnpm test` | Détection des attaques, cycle de vie des sources, navigation, raccords, profils et veille |
| `pnpm build` | Vérification TypeScript, compilation Vite et assemblage autonome dans `dist/Prisme.html` |
| `pnpm preview` | Prévisualisation locale de la compilation de production |

### Repères dans le code

- [Partition](src/score.ts) — ordre des scènes, palettes et familles de matières.
- [Caméra](src/world/path.ts) et [navigation](src/travel.ts) — 120 points de passage, interpolation du regard et changements de sens.
- [Rendu](src/world/renderer.ts) — programmes GLSL, maillages instanciés et transparence. Three.js fournit les matrices et la caméra.
- [Audio](src/audio/) et [laboratoire](src/lab/) — analyse en temps réel, signal synthétique et comparaison de deux réglages.
- [Commandes](src/ui/) — navigation clavier, infobulles, plein écran et veille.

### Déploiement

[GitHub Actions](https://github.com/MathisBarre/prisme-webgl/actions/workflows/pages.yml) vérifie les pull requests. Chaque envoi sur `main` qui passe les tests et la compilation publie `dist/` sur GitHub Pages. Pour un fork, sélectionne **GitHub Actions** dans **Settings → Pages** et remplace les liens publics dans le README, les métadonnées HTML et `package.json`.

Les [mentions de Three.js, Lucide et Feather](public/NOTICE.txt) sont incluses dans les versions web et autonome.
