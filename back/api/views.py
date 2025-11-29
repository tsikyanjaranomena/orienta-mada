from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.db.models import Avg, Count, Q
from rest_framework_simplejwt.tokens import RefreshToken
from datetime import datetime
from .models import *
from .serializers import *
from .ml_predictor import predictor
import random
import string

# Salaires indicatifs (intervalle) pour quelques métiers clés
SALAIRE_METIERS = {
    "Ingénieur Logiciel": {"mada": (1500000, 4000000), "international": (2000, 6000)},
    "Médecin": {"mada": (1800000, 5000000), "international": (3000, 9000)},
    "Designer UX": {"mada": (1200000, 2500000), "international": (2000, 6000)},
    "Entrepreneur": {"mada": (1000000, 5000000), "international": (3000, 10000)},
    "Enseignant": {"mada": (800000, 1800000), "international": (1500, 4000)},
}

# Suggestions de simulation par filière/domaine
SIMULATION_FILIERES = [
    {
        "id": "sciences-exactes",
        "label": "Sciences Exactes",
        "description": "Mathématiques, Physique-Chimie, Informatique orientés résolution de problèmes.",
        "notes": [
            {"matiere": "Mathématiques", "cible": "15–18", "commentaire": ""},
            {"matiere": "Physique-Chimie", "cible": "14–17", "commentaire": ""},
            {"matiere": "Informatique", "cible": "13–16", "commentaire": ""}
        ],
        "riasec": [
            {"type": "Investigateur (I)", "recommandations": ["Curiosité scientifique", "Expérimentation régulière"]},
            {"type": "Réaliste (R)", "recommandations": ["Projets pratiques", "Clubs sciences/robotique"]}
        ],
        "conseils": ["Participer à un club maths/robotique", "Simuler des sujets de concours régionaux"]
    },
    {
        "id": "sciences-experimentales",
        "label": "Sciences Expérimentales",
        "description": "SVT, Physique-Chimie, Math appliquées.",
        "notes": [
            {"matiere": "SVT", "cible": "14–17", "commentaire": ""},
            {"matiere": "Physique-Chimie", "cible": "13–16", "commentaire": ""},
            {"matiere": "Mathématiques", "cible": "12–15", "commentaire": ""}
        ],
        "riasec": [
            {"type": "Investigateur (I)", "recommandations": ["Observation, rigueur scientifique"]},
            {"type": "Réaliste (R)", "recommandations": ["Manipulations en labo, projets terrain"]}
        ],
        "conseils": ["Faire des comptes-rendus de TP détaillés", "Stages courts en labo/clinique si possible"]
    },
    {
        "id": "economiques",
        "label": "Sciences Économiques",
        "description": "Économie, SES, Math appliquées, Histoire-Géo.",
        "notes": [
            {"matiere": "SES/Éco", "cible": "14–17", "commentaire": ""},
            {"matiere": "Math appliquées", "cible": "13–16", "commentaire": ""},
            {"matiere": "Histoire-Géo", "cible": "13–16", "commentaire": ""}
        ],
        "riasec": [
            {"type": "Entreprenant (E)", "recommandations": ["Leadership, projets collectifs"]},
            {"type": "Investigateur (I)", "recommandations": ["Analyse de données, veille actus"]}
        ],
        "conseils": ["Suivre l’actualité économique", "Exposer oralement des synthèses chaque semaine"]
    },
    {
        "id": "lettres",
        "label": "Lettres & Philosophie",
        "description": "Français, Philosophie, Langues, Culture générale.",
        "notes": [
            {"matiere": "Français", "cible": "14–17", "commentaire": ""},
            {"matiere": "Philosophie", "cible": "13–16", "commentaire": ""},
            {"matiere": "Langues", "cible": "13–16", "commentaire": ""}
        ],
        "riasec": [
            {"type": "Artistique (A)", "recommandations": ["Expression écrite, créativité"]},
            {"type": "Social (S)", "recommandations": ["Débats, clubs de lecture"]}
        ],
        "conseils": ["Lire 1 essai / mois", "S’entraîner en débats structurés"]
    },
    {
        "id": "techniques",
        "label": "Techniques & Informatique",
        "description": "Informatique, Math appliquées, Physique-Chimie.",
        "notes": [
            {"matiere": "Informatique", "cible": "14–17", "commentaire": ""},
            {"matiere": "Math appliquées", "cible": "13–16", "commentaire": ""},
            {"matiere": "Physique-Chimie", "cible": "12–15", "commentaire": ""}
        ],
        "riasec": [
            {"type": "Réaliste (R)", "recommandations": ["Montage/maintenance", "Projets makers"]},
            {"type": "Investigateur (I)", "recommandations": ["Résolution de problèmes techniques"]}
        ],
        "conseils": ["Construire un mini-projet (site, app, capteur)", "Contribuer à un club tech"]
    },
    {
        "id": "arts",
        "label": "Arts & Langues",
        "description": "Expression créative, langues, culture générale.",
        "notes": [
            {"matiere": "Français", "cible": "13–16", "commentaire": ""},
            {"matiere": "Langues (ANG/MG)", "cible": "13–16", "commentaire": ""},
            {"matiere": "Culture/Hist-Géo", "cible": "12–15", "commentaire": ""}
        ],
        "riasec": [
            {"type": "Artistique (A)", "recommandations": ["Création (écriture, design)"]},
            {"type": "Social (S)", "recommandations": ["Scène, présentation orale"]}
        ],
        "conseils": ["Portfolio créatif (textes, vidéos)", "Participer à des concours de création"]
    },
    {
        "id": "sport",
        "label": "Sport",
        "description": "Performance physique et régularité.",
        "notes": [
            {"matiere": "EPS", "cible": "15–18", "commentaire": ""},
            {"matiere": "Sciences (SVT)", "cible": "12–15", "commentaire": ""}
        ],
        "riasec": [
            {"type": "Réaliste (R)", "recommandations": ["Discipline, entraînement régulier"]},
            {"type": "Social (S)", "recommandations": ["Travail d’équipe, coaching"]}
        ],
        "conseils": ["Programme hebdo (cardio/renfo)", "Tenir un journal de progression"]
    }
]

# Questionnaire RIASEC complet
RIASEC_QUESTIONNAIRE = {
    "titre": "Questionnaire d'Orientation Professionnelle RIASEC",
    "description": "Ce questionnaire vous aide à identifier votre type de personnalité professionnelle selon le modèle RIASEC de Holland. Répondez honnêtement à chaque question sur une échelle de 1 (pas du tout d'accord) à 5 (tout à fait d'accord).",
    "instructions": "Pour chaque affirmation, indiquez dans quelle mesure elle vous correspond : 1 = Pas du tout, 2 = Peu, 3 = Moyennement, 4 = Beaucoup, 5 = Énormément",
    "questions": [
        {"id": 1, "type": "R", "question": "J'aime travailler avec mes mains et utiliser des outils"},
        {"id": 2, "type": "I", "question": "J'aime résoudre des problèmes complexes et faire des recherches"},
        {"id": 3, "type": "A", "question": "J'aime créer des œuvres artistiques ou exprimer ma créativité"},
        {"id": 4, "type": "S", "question": "J'aime aider les autres et travailler en équipe"},
        {"id": 5, "type": "E", "question": "J'aime diriger des projets et prendre des décisions importantes"},
        {"id": 6, "type": "C", "question": "J'aime organiser des données et suivre des procédures établies"},
        {"id": 7, "type": "R", "question": "Je préfère les activités physiques aux activités intellectuelles"},
        {"id": 8, "type": "I", "question": "J'aime analyser des données et comprendre comment les choses fonctionnent"},
        {"id": 9, "type": "A", "question": "J'aime m'exprimer à travers la musique, l'art ou l'écriture"},
        {"id": 10, "type": "S", "question": "J'aime enseigner ou former les autres"},
        {"id": 11, "type": "E", "question": "J'aime convaincre les gens et négocier"},
        {"id": 12, "type": "C", "question": "J'aime travailler avec des chiffres et tenir des registres précis"},
        {"id": 13, "type": "R", "question": "Je me sens à l'aise avec les machines et les équipements techniques"},
        {"id": 14, "type": "I", "question": "J'aime mener des expériences et tester des hypothèses"},
        {"id": 15, "type": "A", "question": "J'aime concevoir des choses nouvelles et originales"},
        {"id": 16, "type": "S", "question": "J'aime écouter les problèmes des autres et les conseiller"},
        {"id": 17, "type": "E", "question": "J'aime prendre des risques calculés pour atteindre mes objectifs"},
        {"id": 18, "type": "C", "question": "J'aime suivre des instructions détaillées et respecter les règles"},
        {"id": 19, "type": "R", "question": "Je préfère travailler à l'extérieur plutôt qu'au bureau"},
        {"id": 20, "type": "I", "question": "J'aime lire des articles scientifiques et me tenir informé des découvertes"},
        {"id": 21, "type": "A", "question": "J'aime improviser et trouver des solutions créatives"},
        {"id": 22, "type": "S", "question": "J'aime travailler avec des enfants ou des personnes vulnérables"},
        {"id": 23, "type": "E", "question": "J'aime organiser des événements et gérer des budgets"},
        {"id": 24, "type": "C", "question": "J'aime classer et archiver des documents de manière méthodique"},
        {"id": 25, "type": "R", "question": "Je suis habile de mes mains pour réparer ou construire des choses"},
        {"id": 26, "type": "I", "question": "J'aime poser des questions et chercher des réponses logiques"},
        {"id": 27, "type": "A", "question": "J'aime décorer des espaces ou créer des ambiances"},
        {"id": 28, "type": "S", "question": "J'aime participer à des activités communautaires ou bénévoles"},
        {"id": 29, "type": "E", "question": "J'aime vendre des produits ou des idées"},
        {"id": 30, "type": "C", "question": "J'aime vérifier l'exactitude des informations et des calculs"},
        {"id": 31, "type": "R", "question": "Je préfère les tâches concrètes aux discussions abstraites"},
        {"id": 32, "type": "I", "question": "J'aime étudier les phénomènes naturels et scientifiques"},
        {"id": 33, "type": "A", "question": "J'aime photographier, filmer ou créer du contenu visuel"},
        {"id": 34, "type": "S", "question": "J'aime organiser des activités pour rassembler les gens"},
        {"id": 35, "type": "E", "question": "J'aime fixer des objectifs ambitieux et motiver les équipes"},
        {"id": 36, "type": "C", "question": "J'aime gérer des inventaires et suivre des stocks"},
        {"id": 37, "type": "R", "question": "Je suis attiré par les métiers de l'agriculture, de la construction ou de la mécanique"},
        {"id": 38, "type": "I", "question": "Je suis attiré par les métiers de la recherche, de la médecine ou de l'ingénierie"},
        {"id": 39, "type": "A", "question": "Je suis attiré par les métiers du design, de l'art ou du spectacle"},
        {"id": 40, "type": "S", "question": "Je suis attiré par les métiers de l'éducation, de la santé ou du social"},
    ],
    "types_riasec": {
        "R": {
            "nom": "Réaliste",
            "description": "Préfère les activités physiques et concrètes, aime travailler avec des outils et des machines",
            "metiers_types": ["Ingénieur", "Technicien", "Agriculteur", "Mécanicien", "Électricien"]
        },
        "I": {
            "nom": "Investigateur",
            "description": "Aime observer, analyser et résoudre des problèmes, orienté vers la science et la recherche",
            "metiers_types": ["Chercheur", "Médecin", "Biologiste", "Informaticien", "Analyste"]
        },
        "A": {
            "nom": "Artistique",
            "description": "Créatif et expressif, aime les activités artistiques et l'innovation",
            "metiers_types": ["Designer", "Artiste", "Architecte", "Musicien", "Écrivain"]
        },
        "S": {
            "nom": "Social",
            "description": "Aime aider, enseigner et travailler avec les autres, orienté vers les relations humaines",
            "metiers_types": ["Enseignant", "Infirmier", "Psychologue", "Travailleur social", "Conseiller"]
        },
        "E": {
            "nom": "Entreprenant",
            "description": "Aime diriger, persuader et prendre des décisions, orienté vers le business et le leadership",
            "metiers_types": ["Manager", "Entrepreneur", "Avocat", "Commercial", "Directeur"]
        },
        "C": {
            "nom": "Conventionnel",
            "description": "Aime l'ordre, la précision et suivre des procédures, orienté vers l'organisation et la gestion",
            "metiers_types": ["Comptable", "Administrateur", "Secrétaire", "Banquier", "Contrôleur"]
        }
    }
}
# ============================================================================
# AUTHENTICATION
# ============================================================================

@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """Authentification utilisateur - Admin ou Étudiant"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(username=username, password=password)
    if user:
        refresh = RefreshToken.for_user(user)
        
        # Déterminer le rôle
        is_admin = user.is_staff or user.is_superuser
        eleve_profile = None
        
        if not is_admin:
            try:
                eleve_profile = Eleve.objects.get(user=user)
            except Eleve.DoesNotExist:
                return Response({
                    'detail': 'Profil élève non trouvé'
                }, status=status.HTTP_404_NOT_FOUND)
        
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'is_admin': is_admin,
                'eleve_id': eleve_profile.id if eleve_profile else None,
                'eleve_nom': f"{eleve_profile.nom} {eleve_profile.prenom}" if eleve_profile else None,
            }
        })
    return Response({'detail': 'Identifiants invalides'}, status=status.HTTP_401_UNAUTHORIZED)


def generer_mot_de_passe(longueur=8):
    """Génère un mot de passe aléatoire"""
    caracteres = string.ascii_letters + string.digits
    return ''.join(random.choice(caracteres) for _ in range(longueur))


@csrf_exempt
@api_view(['POST'])
@permission_classes([IsAdminUser])
def register_eleve_view(request):
    """Inscription d'un élève par l'administrateur"""
    try:
        # Générer un nom d'utilisateur et mot de passe
        matricule = request.data.get('matricule')
        username = matricule.lower()
        password = generer_mot_de_passe()
        
        # Créer l'utilisateur
        user = User.objects.create_user(
            username=username,
            password=password,
            first_name=request.data.get('prenom', ''),
            last_name=request.data.get('nom', ''),
            email=request.data.get('email', '')
        )
        
        # Créer le profil élève
        eleve = Eleve.objects.create(
            user=user,
            matricule=matricule,
            nom=request.data.get('nom'),
            prenom=request.data.get('prenom'),
            genre=request.data.get('genre'),
            date_naissance=request.data.get('date_naissance'),
            lieu_naissance=request.data.get('lieu_naissance'),
            email=request.data.get('email', ''),
            telephone=request.data.get('telephone', ''),
            adresse=request.data.get('adresse', ''),
            classe_id=request.data.get('classe'),
            nom_pere=request.data.get('nom_pere', ''),
            nom_mere=request.data.get('nom_mere', ''),
            contact_urgence=request.data.get('contact_urgence', ''),
        )
        
        return Response({
            'message': 'Élève inscrit avec succès',
            'eleve_id': eleve.id,
            'username': username,
            'password': password,  # À communiquer à l'élève
            'matricule': matricule
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({
            'detail': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# DASHBOARD
# ============================================================================

@api_view(['GET'])
@permission_classes([IsAdminUser])
def dashboard_stats(request):
    """Statistiques du dashboard administrateur"""
    # request.GET renvoie toujours des chaînes, on force en int pour éviter les concat str/int
    try:
        annee = int(request.GET.get('annee', datetime.now().year))
    except (TypeError, ValueError):
        annee = datetime.now().year
    
    total_classes = Classe.objects.filter(actif=True).count()
    total_eleves = Eleve.objects.filter(actif=True).count()
    
    # Stats par classe
    classes_stats = []
    for classe in Classe.objects.filter(actif=True):
        notes = NotesTrimestre.objects.filter(classe=classe)
        if notes.exists():
            moyenne_classe = notes.aggregate(Avg('moyenne_generale'))['moyenne_generale__avg']
            eleves_reussis = notes.filter(moyenne_generale__gte=10).values('eleve').distinct().count()
            total_eleves_classe = notes.values('eleve').distinct().count()
            taux_reussite = (eleves_reussis / total_eleves_classe * 100) if total_eleves_classe > 0 else 0
        else:
            moyenne_classe = 0
            taux_reussite = 0
        
        classes_stats.append({
            'classe_id': classe.id,
            'classe_nom': classe.nom,
            'effectif': classe.effectif_actuel,
            'moyenne_classe': round(moyenne_classe, 2) if moyenne_classe else 0,
            'taux_reussite': round(taux_reussite, 2)
        })
    
    return Response({
        'annee_scolaire': f"{annee}-{annee+1}",
        'total_classes': total_classes,
        'total_eleves': total_eleves,
        'classes': classes_stats
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def student_dashboard(request):
    """Dashboard pour l'étudiant"""
    try:
        eleve = Eleve.objects.get(user=request.user)
        
        # Récupérer les notes
        notes = NotesTrimestre.objects.filter(eleve=eleve).order_by('trimestre')
        
        # Vérifier les prérequis pour voir les résultats
        peut_voir_resultats = (
            eleve.notes_completes and 
            eleve.test_riasec_termine and 
            eleve.prediction_disponible
        )
        
        return Response({
            'eleve': {
                'id': eleve.id,
                'matricule': eleve.matricule,
                'nom': eleve.nom,
                'prenom': eleve.prenom,
                'classe': eleve.classe.nom if eleve.classe else None,
            },
            'notes_count': notes.count(),
            'notes_completes': eleve.notes_completes,
            'test_riasec_termine': eleve.test_riasec_termine,
            'prediction_disponible': eleve.prediction_disponible,
            'peut_voir_resultats': peut_voir_resultats,
            'moyenne_generale': notes.aggregate(Avg('moyenne_generale'))['moyenne_generale__avg'] if notes.exists() else 0
        })
        
    except Eleve.DoesNotExist:
        return Response({
            'detail': 'Profil élève non trouvé'
        }, status=status.HTTP_404_NOT_FOUND)


# ============================================================================
# CLASSES
# ============================================================================

@method_decorator(csrf_exempt, name='dispatch')
class ClasseViewSet(viewsets.ModelViewSet):
    queryset = Classe.objects.all()
    serializer_class = ClasseSerializer
    permission_classes = [IsAdminUser]
    pagination_class = None  # return full list for admin UI (frontend expects array)

    def get_queryset(self):
        qs = super().get_queryset()
        annee = self.request.GET.get('annee_scolaire') or self.request.GET.get('annee')
        if annee:
            qs = qs.filter(annee_scolaire=annee)
        return qs

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ClasseDetailSerializer
        return super().get_serializer_class()
    
    @action(detail=True, methods=['get'])
    def statistiques(self, request, pk=None):
        classe = self.get_object()
        trimestre = request.GET.get('trimestre')
        
        notes_query = NotesTrimestre.objects.filter(classe=classe)
        if trimestre:
            notes_query = notes_query.filter(trimestre=trimestre)
        
        if notes_query.exists():
            stats = {
                'moyenne_generale': notes_query.aggregate(Avg('moyenne_generale'))['moyenne_generale__avg'],
                'moyenne_math': notes_query.aggregate(Avg('math'))['math__avg'],
                'moyenne_pc': notes_query.aggregate(Avg('pc'))['pc__avg'],
                'moyenne_svt': notes_query.aggregate(Avg('svt'))['svt__avg'],
                'moyenne_fr': notes_query.aggregate(Avg('fr'))['fr__avg'],
                'taux_reussite': notes_query.filter(moyenne_generale__gte=10).count() / notes_query.count() * 100,
                'effectif': notes_query.values('eleve').distinct().count()
            }
        else:
            stats = {'moyenne_generale': 0, 'effectif': 0, 'taux_reussite': 0}
        print(stats)
        return Response(stats)


# ============================================================================
# ÉLÈVES
# ============================================================================

@method_decorator(csrf_exempt, name='dispatch')
class EleveViewSet(viewsets.ModelViewSet):
    queryset = Eleve.objects.all()
    serializer_class = EleveSerializer
    permission_classes = [IsAdminUser]
    pagination_class = None  # return full list for admin UI
    
    def get_queryset(self):
        queryset = Eleve.objects.all()
        classe_id = self.request.GET.get('classe')
        if classe_id:
            queryset = queryset.filter(classe_id=classe_id)
        return queryset

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def changer_classe(self, request, pk=None):
        """Permet de changer rapidement la classe d'un élève sans le recréer"""
        eleve = self.get_object()
        nouvelle_classe_id = request.data.get('classe')
        if not nouvelle_classe_id:
            return Response({'detail': 'Paramètre "classe" requis'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            nouvelle_classe = Classe.objects.get(id=nouvelle_classe_id)
        except Classe.DoesNotExist:
            return Response({'detail': 'Classe introuvable'}, status=status.HTTP_404_NOT_FOUND)

        eleve.classe = nouvelle_classe
        eleve.save(update_fields=['classe'])

        # Retourner les infos mises à jour
        serializer = self.get_serializer(eleve)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ============================================================================
# NOTES
# ============================================================================

@method_decorator(csrf_exempt, name='dispatch')
class NotesTrimestreViewSet(viewsets.ModelViewSet):
    queryset = NotesTrimestre.objects.all()
    serializer_class = NotesTrimestreSerializer
    pagination_class = None  # return full list; frontend expects array
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update', 'saisie_classe']:
            return NotesTrimestreCreateSerializer
        return super().get_serializer_class()
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAdminUser()]
    
    def get_queryset(self):
        queryset = NotesTrimestre.objects.all()
        
        # Si l'utilisateur est un élève, ne montrer que ses notes
        if not self.request.user.is_staff:
            try:
                eleve = Eleve.objects.get(user=self.request.user)
                queryset = queryset.filter(eleve=eleve)
            except Eleve.DoesNotExist:
                queryset = queryset.none()
        else:
            # Admin peut filtrer par élève ou classe
            eleve_id = self.request.GET.get('eleve')
            classe_id = self.request.GET.get('classe')
            trimestre = self.request.GET.get('trimestre')
            
            if eleve_id:
                queryset = queryset.filter(eleve_id=eleve_id)
            if classe_id:
                queryset = queryset.filter(classe_id=classe_id)
            if trimestre:
                queryset = queryset.filter(trimestre=trimestre)
        
        return queryset
    
    @action(detail=False, methods=['post'], permission_classes=[IsAdminUser])
    def saisie_classe(self, request):
        """Saisie groupée des notes pour une classe"""
        notes_data = request.data.get('notes', [])
        
        created_notes = []
        for note_data in notes_data:
            # Nettoyer les champs non attendus
            note_data.pop('moyenne_generale', None)
            # Si l'année scolaire n'est pas fournie, utiliser celle de la classe ou l'année courante
            if not note_data.get('annee_scolaire'):
                classe_obj = Classe.objects.filter(id=note_data.get('classe')).first()
                if classe_obj:
                    note_data['annee_scolaire'] = classe_obj.annee_scolaire
                else:
                    year = datetime.now().year
                    note_data['annee_scolaire'] = f"{year}-{year+1}"
            serializer = self.get_serializer(data=note_data)
            if serializer.is_valid():
                note = serializer.save()
                note.calculer_moyenne()
                created_notes.append(serializer.data)
            else:
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        return Response({
            'message': f'{len(created_notes)} notes enregistrées',
            'notes': created_notes
        }, status=status.HTTP_201_CREATED)


# ============================================================================
# ORIENTATION - PRÉDICTION IA
# ============================================================================

@api_view(['POST'])
@permission_classes([IsAdminUser])
def predict_orientation(request):
    """Prédiction manuelle lancée par l'admin pour un élève"""
    try:
        eleve_id = request.data.get('eleve_id')
        eleve = Eleve.objects.get(id=eleve_id)
        
        # Vérifier que l'élève a des notes
        notes_trimestres = NotesTrimestre.objects.filter(eleve=eleve).order_by('trimestre')
        
        if not notes_trimestres.exists():
            return Response({
                'detail': 'Aucune note trouvée pour cet élève'
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Agréger les notes par niveau
        notes_data = {}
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
        
        # Prédiction avec le modèle ML
        prediction = predictor.predict(notes_data)
        
        # Sauvegarder le résultat
        resultat, created = ResultatOrientation.objects.update_or_create(
            eleve=eleve,
            defaults={
                'scores_academiques': prediction['scores'],
                'top_filieres': prediction['top_filieres'],
                'filiere_recommandee': prediction['filiere_recommandee'],
                'confiance': prediction['top_filieres'][0]['score'] if prediction['top_filieres'] else 0,
                'lancee_par': request.user
            }
        )
        
        # Marquer la prédiction comme disponible
        eleve.prediction_disponible = True
        eleve.save()
        
        return Response({
            'message': 'Prédiction lancée avec succès',
            'scores': prediction['scores'],
            'top_filieres': prediction['top_filieres'],
            'filiere_recommandee': prediction['filiere_recommandee'],
            'resultat_id': resultat.id
        })
        
    except Eleve.DoesNotExist:
        return Response({
            'detail': 'Élève non trouvé'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'detail': f'Erreur lors de la prédiction: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_orientation_results(request, eleve_id=None):
    """Récupérer les résultats d'orientation"""
    try:
        # Si élève, utiliser son propre ID
        if not request.user.is_staff:
            eleve = Eleve.objects.get(user=request.user)
            
            # Vérifier les prérequis
            if not (eleve.notes_completes and eleve.test_riasec_termine and eleve.prediction_disponible):
                return Response({
                    'detail': 'Résultats non disponibles',
                    'notes_completes': eleve.notes_completes,
                    'test_riasec_termine': eleve.test_riasec_termine,
                    'prediction_disponible': eleve.prediction_disponible
                }, status=status.HTTP_403_FORBIDDEN)
        else:
            # Admin peut voir n'importe quel élève
            eleve = Eleve.objects.get(id=eleve_id)
        
        resultat = ResultatOrientation.objects.get(eleve=eleve)
        serializer = ResultatOrientationSerializer(resultat)

        # Compléter avec le profil RIASEC et les métiers associés
        extra = {}
        questionnaire = QuestionnaireReponses.objects.filter(eleve=eleve).order_by('-date_completion').first()
        if questionnaire:
            extra['riasec_type'] = questionnaire.type_dominant
            extra['riasec_scores'] = questionnaire.scores_riasec
            metiers_principaux = list(Metier.objects.filter(type_riasec=questionnaire.type_dominant).prefetch_related('filieres')[:3])
            # Compléter si moins de 3 métiers en prenant d'autres types
            if len(metiers_principaux) < 3:
                autres_metiers = Metier.objects.exclude(id__in=[m.id for m in metiers_principaux]).prefetch_related('filieres')[: 3 - len(metiers_principaux)]
                metiers_principaux.extend(list(autres_metiers))

            metiers_recommandes = []
            for m in metiers_principaux:
                salaire = SALAIRE_METIERS.get(m.nom, {"mada": (0, 0), "international": (0, 0)})
                metiers_recommandes.append({
                    'nom': m.nom,
                    'type_riasec': m.type_riasec,
                    'filieres': [f.nom for f in m.filieres.all()],
                    'description': m.description,
                    'salaire_madagascar': salaire["mada"],
                    'salaire_international': salaire["international"],
                })
            extra['metiers_recommandes'] = metiers_recommandes

        data = serializer.data
        data.update(extra)
        return Response(data)
        
    except Eleve.DoesNotExist:
        return Response({'detail': 'Élève non trouvé'}, status=status.HTTP_404_NOT_FOUND)
    except ResultatOrientation.DoesNotExist:
        return Response({'detail': 'Aucun résultat d\'orientation trouvé'}, status=status.HTTP_404_NOT_FOUND)


# ============================================================================
# ORIENTATION - SIMULATION INVERSE (notes/RIASCEC cibles par filière choisie)
# ============================================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def simulate_orientation_targets(request):
    """
    Retourne les suggestions de notes et recommandations RIASEC pour une filière choisie.
    Pour l'instant statique, mais peut être relié à un moteur plus riche plus tard.
    """
    filiere_id = request.GET.get('filiere')
    eleve_id = request.GET.get('eleve')

    # Récupérer les notes actuelles de l'élève pour enrichir la simulation
    current_notes = {}
    if eleve_id:
        try:
            notes_queryset = NotesTrimestre.objects.filter(eleve_id=eleve_id)
            if notes_queryset.exists():
                # Moyenne par matière sur l'ensemble des trimestres saisis
                aggregates = notes_queryset.aggregate(
                    math_avg=Avg('math'),
                    pc_avg=Avg('pc'),
                    svt_avg=Avg('svt'),
                    fr_avg=Avg('fr'),
                    mg_avg=Avg('mg'),
                    ang_avg=Avg('ang'),
                    hg_avg=Avg('hg'),
                    info_avg=Avg('info'),
                    eps_avg=Avg('eps'),
                )
                current_notes = {
                    'math': aggregates.get('math_avg') or 0,
                    'pc': aggregates.get('pc_avg') or 0,
                    'svt': aggregates.get('svt_avg') or 0,
                    'fr': aggregates.get('fr_avg') or 0,
                    'mg': aggregates.get('mg_avg') or 0,
                    'ang': aggregates.get('ang_avg') or 0,
                    'hg': aggregates.get('hg_avg') or 0,
                    'info': aggregates.get('info_avg') or 0,
                    'eps': aggregates.get('eps_avg') or 0,
                }
        except Exception:
            current_notes = {}

    def parse_range(cible_str):
        if not cible_str:
            return None, None, None
        s = str(cible_str).replace('–', '-')
        parts = s.split('-')
        try:
            if len(parts) == 2:
                low = float(parts[0])
                high = float(parts[1])
                mid = (low + high) / 2
                return low, high, mid
            val = float(parts[0])
            return val, val, val
        except Exception:
            return None, None, None

    def enrich_filiere(f):
        matiere_map = {
            'mathématiques': 'math',
            'math': 'math',
            'physique-chimie': 'pc',
            'pc': 'pc',
            'svt': 'svt',
            'français': 'fr',
            'fr': 'fr',
            'malgache': 'mg',
            'mg': 'mg',
            'anglais': 'ang',
            'ang': 'ang',
            'histoire-géo': 'hg',
            'histoire': 'hg',
            'hg': 'hg',
            'informatique': 'info',
            'info': 'info',
            'eps': 'eps',
        }
        notes_details = []
        for note in f.get('notes', []):
            cible_str = note.get('cible')
            low, high, mid = parse_range(cible_str)
            mat_key = matiere_map.get(note.get('matiere', '').lower(), None)
            current = current_notes.get(mat_key, None) if mat_key else None
            delta = None
            if low is not None and current is not None:
                delta = round(max(low - float(current), 0), 2)
            notes_details.append({
                **note,
                'cible_min': low,
                'cible_max': high,
                'cible_mid': mid,
                'note_actuelle': round(float(current), 2) if current is not None else None,
                'delta_min': delta,
            })
        enriched = dict(f)
        enriched['notes'] = notes_details
        return enriched

    if filiere_id:
        filiere = next((f for f in SIMULATION_FILIERES if f["id"] == filiere_id), None)
        if not filiere:
            return Response({'detail': 'Filière inconnue'}, status=status.HTTP_404_NOT_FOUND)
        return Response(enrich_filiere(filiere))

    return Response([enrich_filiere(f) for f in SIMULATION_FILIERES])


# ============================================================================
# QUESTIONNAIRE RIASEC
# ============================================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_questionnaire(request):
    """Retourne le questionnaire RIASEC complet"""
    return Response(RIASEC_QUESTIONNAIRE)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_questionnaire(request):
    """Soumettre les réponses au questionnaire RIASEC"""
    try:
        eleve = Eleve.objects.get(user=request.user)
        reponses = request.data.get('reponses', [])
        questions_def = RIASEC_QUESTIONNAIRE["questions"]
        
        # Calculer les scores RIASEC à partir des types des questions fournies
        scores = {'R': 0, 'I': 0, 'A': 0, 'S': 0, 'E': 0, 'C': 0}
        for idx, reponse in enumerate(reponses):
            if idx >= len(questions_def):
                break
            type_question = questions_def[idx].get("type")
            if type_question in scores:
                scores[type_question] += reponse
        
        # Normaliser sur 100
        max_score = max(scores.values()) if scores.values() else 1
        normalized_scores = {k: round((v / max_score) * 100, 2) for k, v in scores.items()}
        type_dominant = max(normalized_scores, key=normalized_scores.get)
        
        # Sauvegarder
        QuestionnaireReponses.objects.create(
            eleve=eleve,
            reponses=reponses,
            scores_riasec=normalized_scores,
            type_dominant=type_dominant
        )
        
        # Marquer le test comme terminé
        eleve.test_riasec_termine = True
        eleve.save()
        
        return Response({
            'message': 'Test RIASEC terminé avec succès',
            'scores_riasec': normalized_scores,
            'type_dominant': type_dominant
        })
        
    except Eleve.DoesNotExist:
        return Response({'detail': 'Profil élève non trouvé'}, status=status.HTTP_404_NOT_FOUND)
