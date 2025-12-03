from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.db import transaction
import random

from api.models import (
    Classe,
    Eleve,
    NotesTrimestre,
    QuestionnaireReponses,
    Filiere,
    Metier,
    ResultatOrientation,
)
from api.ml_predictor import predictor


class Command(BaseCommand):
    help = "Seed de données de démo (admin, classes, élèves, notes, RIASEC, filières, métiers)"

    @transaction.atomic
    def handle(self, *args, **options):
        created = {
            "admins": 0,
            "classes": 0,
            "eleves": 0,
            "notes": 0,
            "filieres": 0,
            "metiers": 0,
            "riasec": 0,
            "predictions": 0,
        }

        # Purge des données existantes pour repartir propre
        ResultatOrientation.objects.all().delete()
        QuestionnaireReponses.objects.all().delete()
        NotesTrimestre.objects.all().delete()
        Eleve.objects.all().delete()
        Classe.objects.all().delete()
        Metier.objects.all().delete()
        Filiere.objects.all().delete()

        # Admin
        admin, admin_created = User.objects.get_or_create(
            username="admin",
            defaults={"email": "admin@example.com", "is_staff": True, "is_superuser": True},
        )
        if admin_created:
            admin.set_password("admin1234")
            admin.save()
            created["admins"] += 1

        # Classes (années décalées pour simuler le parcours 3e -> Tle)
        current_year = 2025  # fixe pour la démo
        classes_data = [
            {"nom": "3ème A", "niveau": "3e", "annee_scolaire": f"{current_year-3}-{current_year-2}"},
            {"nom": "Seconde A", "niveau": "2nde", "annee_scolaire": f"{current_year-2}-{current_year-1}"},
            {"nom": "Première A", "niveau": "1ere", "annee_scolaire": f"{current_year-1}-{current_year}"},
            {"nom": "Terminale A", "niveau": "tle", "annee_scolaire": f"{current_year}-{current_year + 1}"},
        ]
        classes = {}
        for data in classes_data:
            cls, was_created = Classe.objects.get_or_create(
                nom=data["nom"],
                annee_scolaire=data["annee_scolaire"],
                defaults={
                    "niveau": data["niveau"],
                    "effectif_max": 40,
                    "actif": True,
                },
            )
            classes[data["niveau"]] = cls
            created["classes"] += int(was_created)

        # Filières et métiers
        filieres_data = [
            {"nom": "Sciences Exactes", "description": "Math, PC, Info", "matieres_principales": ["math", "pc", "info"], "debouches": "Ingénierie, informatique, recherche"},
            {"nom": "Sciences Expérimentales", "description": "SVT, PC, Math", "matieres_principales": ["svt", "pc", "math"], "debouches": "Médecine, biologie, environnement"},
            {"nom": "Lettres et Philosophie", "description": "Français, Histoire-Géo, Philosophie", "matieres_principales": ["fr", "hg", "philo"], "debouches": "Enseignement, journalisme, droit"},
            {"nom": "Sciences Économiques et Gestion", "description": "Math, SES, HG", "matieres_principales": ["math", "ses", "hg"], "debouches": "Gestion, finance, commerce"},
            {"nom": "Techniques", "description": "Math, PC, Info", "matieres_principales": ["math", "pc", "info"], "debouches": "Industrie, maintenance, réseaux"},
            {"nom": "Arts", "description": "Expression artistique", "matieres_principales": ["fr", "mg", "ang"], "debouches": "Design, musique, audiovisuel"},
            {"nom": "Sport", "description": "Activité physique", "matieres_principales": ["eps"], "debouches": "Sport, éducation physique, coaching"},
        ]
        filieres = {}
        for f in filieres_data:
            filiere, was_created = Filiere.objects.get_or_create(
                nom=f["nom"],
                defaults={
                    "description": f["description"],
                    "matieres_principales": f["matieres_principales"],
                    "debouches": f["debouches"],
                },
            )
            filieres[f["nom"]] = filiere
            created["filieres"] += int(was_created)

        metiers_data = [
            ("Ingénieur Logiciel", "I", ["Techniques", "Sciences Exactes"]),
            ("Médecin", "S", ["Sciences Expérimentales"]),
            ("Designer UX", "A", ["Arts"]),
            ("Entrepreneur", "E", ["Sciences Économiques et Gestion"]),
            ("Enseignant", "S", ["Lettres et Philosophie"]),
        ]
        for nom, type_riasec, filiere_noms in metiers_data:
            metier, was_created = Metier.objects.get_or_create(
                nom=nom,
                defaults={"description": nom, "type_riasec": type_riasec},
            )
            for filiere_nom in filiere_noms:
                filiere = filieres.get(filiere_nom)
                if filiere:
                    metier.filieres.add(filiere)
            created["metiers"] += int(was_created)

        # Élèves de démo
        eleves_seed = [
            {"username": "eleve1", "password": "demo1234", "matricule": "MAT001", "nom": "Ranaivo", "prenom": "Tiana", "genre": "M"},
            {"username": "eleve2", "password": "demo1234", "matricule": "MAT002", "nom": "Razan", "prenom": "Mia", "genre": "F"},
            {"username": "eleve3", "password": "demo1234", "matricule": "MAT003", "nom": "Ando", "prenom": "Lova", "genre": "M"},
            {"username": "eleve4", "password": "demo1234", "matricule": "MAT004", "nom": "Rabe", "prenom": "Fanja", "genre": "F"},
            {"username": "eleve5", "password": "demo1234", "matricule": "MAT005", "nom": "Randria", "prenom": "Hery", "genre": "M"},
            {"username": "eleve6", "password": "demo1234", "matricule": "MAT006", "nom": "Raharin", "prenom": "Sariaka", "genre": "F"},
            {"username": "eleve7", "password": "demo1234", "matricule": "MAT007", "nom": "Rasolo", "prenom": "Mahery", "genre": "M"},
            {"username": "eleve8", "password": "demo1234", "matricule": "MAT008", "nom": "Rakot", "prenom": "Tahina", "genre": "F"},
        ]

        for idx, seed in enumerate(eleves_seed):
            user, user_created = User.objects.get_or_create(
                username=seed["username"],
                defaults={
                    "email": f"{seed['username']}@example.com",
                    "first_name": seed["prenom"],
                    "last_name": seed["nom"],
                },
            )
            if user_created:
                user.set_password(seed["password"])
                user.save()

            # Classe courante = Terminale
            eleve, eleve_created = Eleve.objects.get_or_create(
                matricule=seed["matricule"],
                defaults={
                    "user": user,
                    "nom": seed["nom"],
                    "prenom": seed["prenom"],
                    "genre": seed["genre"],
                    "date_naissance": "2007-01-01",
                    "lieu_naissance": "Antananarivo",
                    "email": f"{seed['username']}@example.com",
                    "classe": classes.get("tle"),
                    "actif": True,
                },
            )
            if not eleve.user_id:
                eleve.user = user
                eleve.save(update_fields=["user"])

            created["eleves"] += int(eleve_created)

            # Notes sur 3 trimestres pour chaque niveau (3e, 2nde, 1ere, tle) entre 7 et 17
            variation_eleve = (idx % 3) * 0.5  # petite variation
            for niveau, classe_cible in classes.items():
                for trimestre in [1, 2, 3]:
                    notes_vals = self._random_notes(variation_eleve)
                    note_obj, note_created = NotesTrimestre.objects.update_or_create(
                        eleve=eleve,
                        classe=classe_cible,
                        trimestre=trimestre,
                        annee_scolaire=classe_cible.annee_scolaire,
                        defaults=notes_vals,
                    )
                    note_obj.calculer_moyenne()
                    created["notes"] += int(note_created)

            eleve.verifier_notes_completes()

            # Marquer un test RIASEC pour tous sauf deux élèves
            if idx >= 2:
                scores_riasec = self._random_riasec_scores()
                QuestionnaireReponses.objects.get_or_create(
                    eleve=eleve,
                    defaults={
                        "reponses": [random.randint(2, 5) for _ in range(40)],
                        "scores_riasec": scores_riasec,
                        "type_dominant": max(scores_riasec, key=scores_riasec.get),
                    },
                )
                eleve.test_riasec_termine = True
                created["riasec"] += 1
            else:
                eleve.test_riasec_termine = False
            eleve.save(update_fields=["test_riasec_termine"])

            # Résultat d'orientation (IA ou fallback réaliste par filière)
            prediction = None
            try:
                prediction = predictor.predict(self._notes_to_predictor_input(eleve))
            except Exception:
                prediction = None

            scores_academiques, top_filieres, filiere_recommandee, confiance = self._build_orientation_scores(
                filieres_data, prediction
            )

            ResultatOrientation.objects.update_or_create(
                eleve=eleve,
                defaults={
                    "scores_academiques": scores_academiques,
                    "top_filieres": top_filieres,
                    "filiere_recommandee": filiere_recommandee,
                    "confiance": confiance,
                    "lancee_par": admin,
                },
            )
            eleve.prediction_disponible = True
            eleve.save(update_fields=["prediction_disponible"])
            created["predictions"] += 1

        self.stdout.write(self.style.SUCCESS("Seed terminé :"))
        for key, value in created.items():
            self.stdout.write(f"- {key}: {value}")

    def _notes_to_predictor_input(self, eleve):
        """
        Agrège les notes trimestrielles par niveau pour alimenter le prédicteur.
        Calque le comportement de predict_orientation dans views.py.
        """
        notes_data = {}
        notes_trimestres = NotesTrimestre.objects.filter(eleve=eleve)
        for note in notes_trimestres:
            niveau_suffix = ''
            if note.classe.niveau == '3e':
                niveau_suffix = '3e'
            elif note.classe.niveau == '2nde':
                niveau_suffix = '2nde'
            elif note.classe.niveau == '1ere':
                niveau_suffix = '1ere'
            elif note.classe.niveau == 'tle':
                niveau_suffix = 'tle'

            for matiere in ['math', 'pc', 'svt', 'fr', 'mg', 'ang', 'hg', 'info', 'eps']:
                key = f"{matiere}_{niveau_suffix}"
                current_value = float(getattr(note, matiere, 0))
                if key in notes_data:
                    notes_data[key] = (notes_data[key] + current_value) / 2
                else:
                    notes_data[key] = current_value
        return notes_data

    def _random_notes(self, variation=0.0):
        """Génère des notes réalistes entre 7 et 17 avec une petite variation."""
        def clamp(val):
            return max(7, min(17, val))

        base = {
            "math": clamp(random.uniform(9, 16) + variation),
            "pc": clamp(random.uniform(8, 15) + variation),
            "svt": clamp(random.uniform(8, 15) + variation),
            "fr": clamp(random.uniform(9, 16) + variation),
            "mg": clamp(random.uniform(9, 16) + variation),
            "ang": clamp(random.uniform(9, 16) + variation),
            "hg": clamp(random.uniform(8, 15) + variation),
            "info": clamp(random.uniform(9, 16) + variation),
            "eps": clamp(random.uniform(10, 17) + variation),
        }
        return {k: round(v, 2) for k, v in base.items()}

    def _random_riasec_scores(self):
        """Scores RIASEC normalisés sur 100, réalistes."""
        raw = {k: random.uniform(40, 90) for k in ["R", "I", "A", "S", "E", "C"]}
        max_val = max(raw.values()) if raw else 1
        return {k: round((v / max_val) * 100, 2) for k, v in raw.items()}

    def _build_orientation_scores(self, filieres_data, prediction):
        """
        Construit des scores de filière réalistes (partitionnés sur toutes les filières),
        en utilisant le modèle si disponible, sinon un fallback aléatoire cohérent.
        """
        scores = {}
        if prediction and prediction.get("scores"):
            scores = {k: min(91.5, float(v)) for k, v in prediction["scores"].items()}
        else:
            base_score = 88  # plafond réaliste
            step = 4.5
            filieres_shuffled = filieres_data[:]
            random.shuffle(filieres_shuffled)
            for idx, filiere in enumerate(filieres_shuffled):
                jitter = random.uniform(-3, 3)
                raw = base_score - idx * step + jitter
                scores[filiere["nom"]] = round(max(52, min(91.5, raw)), 2)

        top_filieres = sorted(
            [{"nom": nom, "score": sc} for nom, sc in scores.items()],
            key=lambda x: x["score"],
            reverse=True,
        )
        filiere_recommandee = top_filieres[0]["nom"] if top_filieres else None
        confiance = top_filieres[0]["score"] if top_filieres else 0
        return scores, top_filieres[:5], filiere_recommandee, confiance
