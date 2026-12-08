# Viens bosser

Une application de révision pour ton téléphone : tu ajoutes un cours (PDF ou photo), et l’IA le transforme en leçon, flashcards, QCM, carte mentale, podcast et exercices.

Tout est en français, sans compte, sans publicité et sans abonnement. Tes révisions sont enregistrées dans Chrome, sur ton appareil.

L’application est prévue pour être publiée sur GitHub Pages : **https://legorille39-netizen.github.io/viens-bosser/**

## Lancer l’application en local

L’aperçu tourne ici :

**http://localhost:4173/viens-bosser/**

Ouvre cette adresse dans Chrome sur ton téléphone. Garde Termux ouvert pendant que tu utilises l’app.

Pour la relancer plus tard :

```bash
cd ~/viens-bosser
npm run build
npm run preview
```

Puis retourne sur **http://localhost:4173/viens-bosser/**. Pour arrêter le serveur, appuie sur `Ctrl+C` dans Termux.

> Si le port 4173 est déjà utilisé, c’est probablement que l’app tourne déjà : recharge simplement la page dans Chrome.

## Mettre en ligne sur GitHub Pages

Le dépôt est **https://github.com/legorille39-netizen/viens-bosser**.

Pour publier une mise à jour :

```bash
cd ~/viens-bosser
npm run deploy
```

La commande construit l’app puis envoie le dossier `dist/` sur la branche `gh-pages`.

À la première publication, va dans **Settings → Pages** du dépôt GitHub, choisis **Deploy from a branch**, puis la branche **gh-pages** et le dossier **/ (root)**. L’adresse publique sera alors **https://legorille39-netizen.github.io/viens-bosser/**.

Les liens internes utilisent un `#`, par exemple `https://legorille39-netizen.github.io/viens-bosser/#/reviser`. C’est normal : GitHub Pages n’a pas besoin de règle de réécriture et les rechargements de page fonctionnent.

## Première utilisation

Au premier lancement, tu peux :

- **Découvrir avec un exemple** : charge un jeu de révisions complet pour tester l’app.
- **Je commence** : part de zéro avec tes propres cours.

L’accueil **Aujourd’hui** montre les cartes à réviser, les examens proches et ta progression.

## Ajouter la clé Gemini gratuite

L’IA a besoin d’une clé Gemini gratuite. Elle se configure en une minute :

1. Va dans **Profil → Ajouter ma clé gratuite** (ou clique sur la bannière de l’accueil).
2. Crée une clé sur [Google AI Studio](https://aistudio.google.com/api-keys). Aucune carte bancaire n’est demandée.
3. Colle la clé dans l’app, puis appuie sur **Enregistrer**.
4. Le bouton **Tester la connexion** permet de vérifier que tout fonctionne.

Le modèle Flash gratuit est sélectionné par défaut. Tu peux changer son nom dans le même écran si Google met à jour les modèles.

Ta clé reste dans le stockage local de Chrome. Elle est envoyée uniquement à Google Gemini, avec le document que tu importes.

## Importer un cours

1. Appuie sur le bouton central **Importer**.
2. Choisis une matière.
3. Ajoute un **PDF** (jusqu’à 15 Mo) ou une **photo** de cours. Les photos sont compressées automatiquement.
4. Appuie sur **Créer mon chapitre**.

L’IA prépare ensuite la leçon, les flashcards, les QCM corrigés, la carte mentale, le script du podcast, les fiches et les exercices. Une connexion internet est nécessaire pour cette étape.

Si l’import échoue, l’app affiche une explication et propose de réessayer. Tu peux aussi ajouter des cartes ou des exercices à la main.

## Réviser

L’onglet **Réviser** contient trois espaces :

- **Ma séance** : les cartes du jour et les raccourcis vers les révisions.
- **Explorer** : leçons, QCM, flashcards, podcasts, cartes mentales, examens et exercices.
- **Mon cerveau** : statistiques, série de jours, progression et aperçu de la semaine.

Les flashcards utilisent la répétition espacée : note ta réponse **À revoir**, **Bien** ou **Facile**, et l’app choisit la prochaine date de rappel. Les erreurs de QCM sont ajoutées automatiquement aux cartes à revoir.

Pour l’oral, **Feynman** utilise le micro de Chrome. Le podcast utilise la voix française du téléphone : tu peux mettre en pause, changer la vitesse et relire un passage.

## Installer l’app sur l’écran d’accueil

1. Ouvre **https://legorille39-netizen.github.io/viens-bosser/** dans Chrome.
2. Appuie sur le menu **⋮** de Chrome.
3. Choisis **Installer l’application** ou **Ajouter à l’écran d’accueil**.
4. Confirme.

L’app s’ouvre alors comme une application. Après la première visite, elle fonctionne hors ligne pour consulter et réviser. La génération IA et les retours Feynman nécessitent une connexion.

## Sauvegarde et restauration

Va dans **Profil → Sauvegarde JSON**.

- **Exporter** crée un fichier `.json` avec tes matières, chapitres, cartes et activités.
- **Importer** restaure ce fichier sur le même téléphone ou sur un autre appareil.
- La clé API n’est pas incluse par défaut. Une option permet de l’inclure si tu le souhaites.
- **Tout effacer** supprime les données de l’app après confirmation.

Pense à exporter régulièrement : vider les données de Chrome, désinstaller Chrome ou changer de navigateur peut effacer tes révisions.

## Problèmes fréquents

**La page ne s’ouvre pas en local**
Vérifie que Termux affiche toujours le serveur, puis relance `npm run preview`. Utilise toujours la même adresse, `http://localhost:4173/viens-bosser/` : `127.0.0.1:4173` est considéré comme un autre stockage par Chrome.

**La mise à jour GitHub Pages n’apparaît pas**
Attends une minute, recharge la page, puis ferme et rouvre l’app installée. Si besoin, vide le cache du site dans Chrome. Vérifie aussi que la branche `gh-pages` est bien publiée dans **Settings → Pages**.

**Erreur de quota Gemini (429)**
Le service gratuit limite le nombre de requêtes. Attends une minute, puis réessaie. Si le quota du jour est épuisé, reviens le lendemain. Tu peux aussi créer une autre clé gratuite dans Google AI Studio.

**Erreur de clé ou de modèle (400 / 403)**
Vérifie la clé dans **Profil → Gérer ma clé API**, puis teste la connexion. Essaie un modèle proposé dans la liste, par exemple `gemini-flash-latest`.

**Le PDF est refusé**
La limite est de 15 Mo pour un envoi direct. Essaie un PDF plus léger ou importe une photo des pages.

**L’installation PWA n’apparaît pas**
Attends le chargement complet, puis rouvre le menu Chrome. L’installation fonctionne sur `localhost` ou en HTTPS, pas en navigation privée.

**Les notifications ne s’affichent pas**
Autorise les notifications pour Chrome dans les réglages Android, puis active-les dans **Profil**. Le rappel est facultatif.

## Bon à savoir

- Aucun serveur ne stocke tes révisions : elles restent dans IndexedDB, dans Chrome.
- Les documents importés sont envoyés à l’API Gemini avec ta clé pour l’analyse.
- L’IA peut se tromper. Garde toujours ton cours officiel comme référence.
- L’app est gratuite et n’utilise aucun service payant.

Bonne révision. 💜
