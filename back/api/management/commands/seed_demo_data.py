from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.db import transaction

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
        # Profils de notes par niveau (base)
        notes_par_niveau = {
            "3e": {
                1: {"math": 12, "pc": 11, "svt": 12, "fr": 13, "mg": 14, "ang": 12, "hg": 13, "info": 15, "eps": 15},
                2: {"math": 13, "pc": 12, "svt": 13, "fr": 13, "mg": 14, "ang": 13, "hg": 13, "info": 16, "eps": 15},
                3: {"math": 14, "pc": 13, "svt": 13, "fr": 14, "mg": 15, "ang": 13, "hg": 14, "info": 16, "eps": 16},
            },
            "2nde": {
                1: {"math": 13, "pc": 12, "svt": 11, "fr": 14, "mg": 13, "ang": 14, "hg": 12, "info": 15, "eps": 14},
                2: {"math": 14, "pc": 13, "svt": 12, "fr": 14, "mg": 13, "ang": 14, "hg": 13, "info": 15, "eps": 14},
                3: {"math": 14, "pc": 13, "svt": 12, "fr": 15, "mg": 14, "ang": 15, "hg": 13, "info": 16, "eps": 15},
            },
            "1ere": {
                1: {"math": 15, "pc": 14, "svt": 13, "fr": 15, "mg": 14, "ang": 15, "hg": 13, "info": 16, "eps": 15},
                2: {"math": 16, "pc": 15, "svt": 14, "fr": 15, "mg": 14, "ang": 15, "hg": 14, "info": 16, "eps": 15},
                3: {"math": 16, "pc": 15, "svt": 14, "fr": 16, "mg": 15, "ang": 16, "hg": 14, "info": 17, "eps": 16},
            },
            "tle": {
                1: {"math": 16, "pc": 15, "svt": 14, "fr": 15, "mg": 14, "ang": 15, "hg": 14, "info": 17, "eps": 15},
                2: {"math": 17, "pc": 15, "svt": 15, "fr": 16, "mg": 15, "ang": 16, "hg": 15, "info": 17, "eps": 15},
                3: {"math": 17, "pc": 16, "svt": 15, "fr": 16, "mg": 15, "ang": 16, "hg": 15, "info": 18, "eps": 16},
            },
        }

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

            # Notes sur 3 trimestres pour l'année courante
            # Notes sur 3 trimestres pour chaque niveau (3e, 2nde, 1ere, tle)
            # On ajoute une petite variation par élève pour éviter des séries identiques
            variation = (idx % 3)  # 0,1,2
            for niveau, notes_profile in notes_par_niveau.items():
                classe_cible = classes.get(niveau)
                if not classe_cible:
                    continue
                for trimestre, notes_vals in notes_profile.items():
                    notes_with_variation = {k: min(20, v + variation) for k, v in notes_vals.items()}
                    note_obj, note_created = NotesTrimestre.objects.update_or_create(
                        eleve=eleve,
                        classe=classe_cible,
                        trimestre=trimestre,
                        annee_scolaire=classe_cible.annee_scolaire,
                        defaults=notes_with_variation,
                    )
                    note_obj.calculer_moyenne()
                    created["notes"] += int(note_created)

            eleve.verifier_notes_completes()

            # Marquer un test RIASEC et résultat d'orientation de base
            scores_riasec = {"R": 60, "I": 70, "A": 55, "S": 65, "E": 50, "C": 60}
            QuestionnaireReponses.objects.get_or_create(
                eleve=eleve,
                defaults={
                    "reponses": [4] * 40,
                    "scores_riasec": scores_riasec,
                    "type_dominant": max(scores_riasec, key=scores_riasec.get),
                },
            )
            eleve.test_riasec_termine = True
            eleve.save(update_fields=["test_riasec_termine"])
            created["riasec"] += 1

            # Prédiction IA de base
            prediction = predictor.predict(self._notes_to_predictor_input(eleve))
            ResultatOrientation.objects.update_or_create(
                eleve=eleve,
                defaults={
                    "scores_academiques": prediction["scores"],
                    "top_filieres": prediction["top_filieres"],
                    "filiere_recommandee": prediction["filiere_recommandee"],
                    "confiance": prediction["top_filieres"][0]["score"] if prediction["top_filieres"] else 0,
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
