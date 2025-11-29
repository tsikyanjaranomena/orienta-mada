# OrientaMada - Backend Django

Backend complet pour le système de gestion scolaire et d'orientation académique OrientaMada.

## 🎯 Fonctionnalités

### 1. Gestion Administrative
- **Classes** : Création et gestion des classes (3ème, 2nde, 1ère, Terminale)
- **Élèves** : Inscription et gestion complète des élèves
- **Notes** : Saisie groupée des notes par classe et trimestre
- **Statistiques** : Dashboard avec moyennes, taux de réussite, classements

### 2. Prédiction IA - Orientation Académique
- **Modèle ML** : Analyse des notes de la 3ème à la Terminale
- **7 Filières** : Sciences Exactes, Sciences Expérimentales, Lettres, Économie, Techniques, Arts, Sport
- **Scores personnalisés** : Calcul basé sur les performances par matière
- **Recommandations** : Top 5 filières avec scores de compatibilité

### 3. Test RIASEC
- **40 questions** : Questionnaire d'orientation professionnelle
- **6 types** : Réaliste, Investigateur, Artistique, Social, Entreprenant, Conventionnel
- **Métiers recommandés** : Basés sur le profil RIASEC

## 📊 Modèles de Données

### Classe
- Nom, niveau, année scolaire
- Effectif maximum (40 par défaut)
- Suivi des places disponibles

### Eleve
- Informations personnelles complètes
- Coordonnées parents/tuteurs
- Contact d'urgence
- Affectation à une classe

### NotesTrimestre
- 9 matières avec coefficients
- Calcul automatique de la moyenne
- Rang de classe
- 3 trimestres par année

### ResultatOrientation
- Scores par filière (0-100)
- Filière recommandée
- Niveau de confiance
- Historique des prédictions

## 🚀 Installation

### Prérequis
```bash
Python 3.8+
pip
virtualenv (recommandé)
```

### Installation des dépendances
```bash
cd /workspace/backend_complet
pip install -r requirements.txt
```

### Configuration de la base de données
```bash
python manage.py makemigrations
python manage.py migrate
```

### Créer un superutilisateur
```bash
python manage.py createsuperuser
```

### Lancer le serveur
```bash
python manage.py runserver
```

Le backend sera accessible sur `http://localhost:8000`

## 📡 API Endpoints

### Authentification
- `POST /api/auth/login/` - Connexion
- `POST /api/auth/register/` - Inscription

### Dashboard
- `GET /api/dashboard/` - Statistiques générales

### Classes
- `GET /api/classes/` - Liste des classes
- `POST /api/classes/` - Créer une classe
- `GET /api/classes/{id}/` - Détails d'une classe
- `GET /api/classes/{id}/statistiques/` - Stats de la classe

### Élèves
- `GET /api/eleves/` - Liste des élèves
- `POST /api/eleves/` - Inscrire un élève
- `GET /api/eleves/{id}/` - Détails d'un élève
- `GET /api/eleves/?classe={id}` - Élèves d'une classe

### Notes
- `POST /api/notes-trimestre/saisie_classe/` - Saisie groupée
- `GET /api/notes-trimestre/?eleve={id}` - Notes d'un élève
- `GET /api/notes-trimestre/?classe={id}&trimestre={n}` - Notes d'une classe

### Orientation & Prédiction IA
- `POST /api/orientation/predict/` - Prédiction des filières
  ```json
  {
    "eleve_id": 1
  }
  ```
  Retourne:
  ```json
  {
    "scores": {
      "Sciences Exactes": 85.5,
      "Sciences Expérimentales": 78.2,
      ...
    },
    "top_filieres": [
      {"nom": "Sciences Exactes", "score": 85.5},
      ...
    ],
    "filiere_recommandee": "Sciences Exactes"
  }
  ```

- `GET /api/orientation/{eleve_id}/` - Résultats sauvegardés

### Questionnaire RIASEC
- `GET /api/questionnaire/` - Obtenir le questionnaire
- `POST /api/questionnaire/submit/` - Soumettre les réponses

## 🤖 Algorithme de Prédiction

### Principe
Le modèle analyse les performances de l'élève dans différentes matières pour calculer un score de compatibilité avec chaque filière.

### Calcul des Scores

**Sciences Exactes** (Math 50%, PC 30%, Info 20%)
- Forte pondération sur les mathématiques
- Importance de la physique-chimie
- Compétences en informatique

**Sciences Expérimentales** (SVT 40%, PC 30%, Math 30%)
- Focus sur les sciences de la vie
- Expérimentation et observation
- Base mathématique solide

**Lettres et Philosophie** (FR 30%, Philo 30%, MG 20%, HG 20%)
- Maîtrise de la langue française
- Capacité d'analyse philosophique
- Culture générale et langues

**Sciences Économiques** (Math 40%, SES 40%, HG 20%)
- Mathématiques appliquées
- Compréhension économique
- Contexte historique et géographique

**Techniques** (Info 40%, Math 30%, PC 30%)
- Compétences techniques et informatiques
- Application pratique des sciences

**Arts** (FR 30%, MG 30%, ANG 20%, HG 20%)
- Expression créative
- Maîtrise des langues
- Culture générale

**Sport** (EPS 100%)
- Performance physique
- Capacités sportives

### Normalisation
Les scores sont normalisés sur une échelle de 0 à 100 pour faciliter la comparaison.

## 🔐 Sécurité

- **JWT Authentication** : Tokens d'accès et de rafraîchissement
- **CSRF Protection** : Désactivé pour les endpoints API (dev)
- **CORS** : Configuré pour accepter les requêtes du frontend
- **Permissions** : IsAuthenticated par défaut

## 📝 Notes de Développement

### CORS Configuration
Pour le développement, CORS est configuré de manière permissive :
```python
CORS_ALLOW_ALL_ORIGINS = True
```

En production, configurez les origines autorisées :
```python
CORS_ALLOWED_ORIGINS = [
    "https://votre-domaine.com",
]
```

### Variables d'Environnement
Créez un fichier `.env` pour les configurations sensibles :
```
SECRET_KEY=votre-clé-secrète
DEBUG=False
DATABASE_URL=postgresql://...
ALLOWED_HOSTS=votre-domaine.com
```

## 🧪 Tests

```bash
python manage.py test
```

## 📦 Structure du Projet

```
backend_complet/
├── api/
│   ├── models.py          # Modèles de données
│   ├── serializers.py     # Serializers REST
│   ├── views.py           # ViewSets et endpoints
│   ├── urls.py            # Routes API
│   ├── admin.py           # Interface admin Django
│   └── ml_predictor.py    # Modèle de prédiction IA
├── config/
│   ├── settings.py        # Configuration Django
│   └── urls.py            # URLs principales
├── manage.py
├── requirements.txt
└── README.md
```

## 🤝 Contribution

Ce projet est développé pour OrientaMada Madagascar.

## 📄 Licence

Propriétaire - OrientaMada © 2024