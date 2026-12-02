# Backend — Covoit’Campus

API REST Spring Boot organisée selon MVC :

- `controller` reçoit les requêtes HTTP et retourne des DTO JSON ;
- `service` applique les règles métier et les transactions ;
- `repository` accède aux données via Spring Data JPA ;
- `model` contient les entités et les statuts métier ;
- `dto` valide les entrées et structure les réponses ;
- `config` configure CORS pour Angular.

## Prérequis

Java 21 et Maven 3.6.3+. Docker Desktop est nécessaire uniquement si tu choisis PostgreSQL au lieu de la base H2 locale.

## Démarrer en local

Ton terminal est peut-être dans le dossier parent `C:\Users\Aymen Ben Abdallah\Downloads\sakai-ng-master`. Le vrai projet est dans son sous-dossier `sakai-ng-master`.

Dans un premier terminal PowerShell, depuis le dossier parent :

```powershell
cd .\sakai-ng-master\backend
$jwtBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($jwtBytes)
$rng.Dispose()
$env:JWT_SECRET = [Convert]::ToBase64String($jwtBytes)
mvn spring-boot:run
```

### Créer le premier compte administrateur

L’inscription publique ne permet pas de choisir le rôle administrateur. Pour créer le premier compte, définis ces variables dans le terminal backend **avant le premier démarrage**. Choisis une adresse qui n’est pas déjà utilisée et un mot de passe d’au moins 12 caractères :

```powershell
$env:ADMIN_BOOTSTRAP_EMAIL = "admin@covoit-campus.local"
$env:ADMIN_BOOTSTRAP_PASSWORD = "RemplaceAvecUnMotDePasseLong"
mvn spring-boot:run
```

Le backend enregistre le mot de passe sous forme hachée. Après le message `Compte administrateur initial créé`, arrête le serveur avec `Ctrl+C`, retire les deux variables puis redémarre normalement :

```powershell
Remove-Item Env:ADMIN_BOOTSTRAP_EMAIL
Remove-Item Env:ADMIN_BOOTSTRAP_PASSWORD
mvn spring-boot:run
```

Connecte-toi ensuite depuis la page **Sign In** avec cette adresse et ce mot de passe. Si tu veux faire le bootstrap et le lancement ensemble, garde aussi `JWT_SECRET` défini dans ce même terminal.

Si l’adresse existe déjà mais que le mot de passe est perdu, définis aussi `$env:ADMIN_BOOTSTRAP_FORCE = "true"` avant le démarrage. Le compte portant cette adresse sera promu administrateur et son mot de passe sera remplacé. Retire cette variable avec les deux autres après le démarrage.

La configuration locale utilise H2 sur disque ; Docker n’est pas nécessaire pour lancer l’API. Les données sont enregistrées sous `backend/data`.

Pour utiliser PostgreSQL, démarre Docker Desktop puis, depuis `backend`, lance `docker compose up -d postgres`. Avant `mvn spring-boot:run`, définis aussi `$env:SPRING_PROFILES_ACTIVE = "postgres"` dans le même terminal.

Si tu es déjà dans le dossier du vrai projet, utilise `cd .\backend` à la place de la première commande. Laisse le terminal backend ouvert.

Dans un deuxième terminal PowerShell, depuis le dossier parent, démarre Angular :

```powershell
cd .\sakai-ng-master
npm start
```

Si ton terminal est déjà dans le dossier du vrai projet, lance simplement `npm start`.

L’API écoute sur `http://localhost:8081`. Angular peut l’appeler via `/api` grâce au proxy configuré dans `proxy.conf.json` (`npm start`).

Le profil PostgreSQL local utilise la base `covoit_campus`, utilisateur `postgres`, mot de passe `postgres`. Ces valeurs ne sont destinées qu’au développement. Pour les remplacer, définir `DB_URL`, `DB_USERNAME` et `DB_PASSWORD`. L’origine autorisée pour CORS se règle avec `FRONTEND_ORIGIN`.

## Endpoints disponibles

| Méthode | Route | Description |
|---|---|---|
| `POST` | `/api/auth/signup` | Créer un compte passager ou conducteur et recevoir un JWT. |
| `POST` | `/api/auth/signin` | Se connecter et recevoir un JWT. |
| `GET` | `/api/auth/me` | Consulter son profil avec un JWT valide. |
| `GET` | `/api/users/{id}` | Consulter un profil. |
| `GET` | `/api/rides?departure=&destination=&date=YYYY-MM-DD` | Rechercher les trajets publiés. |
| `POST` | `/api/rides` | Publier un trajet. |
| `GET` | `/api/rides/{id}` | Consulter un trajet. |
| `DELETE` | `/api/rides/{id}` | Annuler un trajet. |
| `POST` | `/api/rides/{id}/bookings` | Demander des places. |
| `GET` | `/api/bookings/passenger/{userId}` | Consulter les demandes d’un passager. |
| `GET` | `/api/bookings/driver/{userId}` | Consulter les demandes reçues par un conducteur. |
| `PATCH` | `/api/bookings/{id}/status` | Accepter, refuser ou annuler une réservation. |

Exemple de profil :

```json
{
  "fullName": "Sami Ben Ali",
  "email": "sami@example.tn",
  "password": "mot-de-passe-solide",
  "phone": "+216 20 000 000",
  "institution": "Université de Tunis",
  "role": "CONDUCTEUR"
}
```

Après la connexion, le token doit être transmis dans les endpoints protégés avec `Authorization: Bearer <accessToken>`. Le client Angular ajoute cet en-tête automatiquement.

Exemple de trajet :

```json
{
  "departure": "Tunis",
  "destination": "Campus El Manar",
  "departureAt": "2030-06-15T08:00:00",
  "totalSeats": 3,
  "pricePerSeat": 2.50,
  "notes": "Départ près de la station de métro",
  "recurring": false
}
```

Pour demander une place, envoyer `POST /api/rides/{id}/bookings` avec `{"seats":1}`. Pour accepter une réservation : `PATCH /api/bookings/{id}/status` avec `{"status":"ACCEPTED"}`. Les statuts disponibles sont `PENDING`, `ACCEPTED`, `REJECTED` et `CANCELLED`. Les places sont décomptées à l’acceptation et restituées si une réservation acceptée est annulée.

## Authentification et périmètre

Les mots de passe sont hachés avec BCrypt. L’API émet des JWT Bearer de durée limitée ; les routes de publication et de réservation vérifient les rôles, et les opérations sensibles contrôlent aussi la propriété du trajet ou de la réservation. Les routes `POST /api/auth/signup` et `POST /api/auth/signin` sont publiques. L’inscription n’autorise pas le rôle administrateur.

`JWT_SECRET` est obligatoire et doit être une clé Base64 aléatoire d’au moins 32 octets. La commande de démarrage ci-dessus en génère une temporaire pour le terminal local. Les jetons sont conservés côté navigateur jusqu’à la déconnexion ou leur expiration ; la déconnexion Angular efface la session locale. Pour une production, définir le secret dans un gestionnaire de secrets, utiliser HTTPS, ajouter une procédure de renouvellement/révocation des jetons et protéger la création du premier compte administrateur.

La gestion des rôles est désormais appliquée par l’API. Les pages de carte, paiement, notifications et autres extensions restent des interfaces à connecter à leurs services métier.
