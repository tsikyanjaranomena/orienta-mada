from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator
from datetime import datetime

class Classe(models.Model):
    """Modèle pour les classes"""
    NIVEAUX = [
        ('3e', '3ème'),
        ('2nde', 'Seconde'),
        ('1ere', 'Première'),
        ('tle', 'Terminale'),
    ]
    
    nom = models.CharField(max_length=50)
    niveau = models.CharField(max_length=10, choices=NIVEAUX)
    annee_scolaire = models.CharField(max_length=20)
    effectif_max = models.IntegerField(default=40)
    actif = models.BooleanField(default=True)
    date_creation = models.DateTimeField(auto_now_add=True)
    
    @property
    def effectif_actuel(self):
        return self.eleves.filter(actif=True).count()
    
    @property
    def places_disponibles(self):
        return self.effectif_max - self.effectif_actuel
    
    class Meta:
        ordering = ['niveau', 'nom']
        unique_together = ['nom', 'annee_scolaire']
    
    def __str__(self):
        return f"{self.nom} - {self.annee_scolaire}"


class Eleve(models.Model):
    """Modèle pour les élèves - lié à un User"""
    GENRES = [
        ('M', 'Masculin'),
        ('F', 'Féminin'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='eleve_profile')
    matricule = models.CharField(max_length=20, unique=True)
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    genre = models.CharField(max_length=1, choices=GENRES)
    date_naissance = models.DateField()
    lieu_naissance = models.CharField(max_length=100)
    email = models.EmailField(blank=True, null=True)
    telephone = models.CharField(max_length=20, blank=True, null=True)
    adresse = models.TextField(blank=True, null=True)
    
    # Classe actuelle
    classe = models.ForeignKey(Classe, on_delete=models.SET_NULL, null=True, related_name='eleves')
    
    # Informations parents/tuteurs
    nom_pere = models.CharField(max_length=100, blank=True, null=True)
    nom_mere = models.CharField(max_length=100, blank=True, null=True)
    contact_urgence = models.CharField(max_length=20, blank=True, null=True)
    
    # Statut
    actif = models.BooleanField(default=True)
    date_inscription = models.DateTimeField(auto_now_add=True)
    
    # Flags pour le système d'orientation
    notes_completes = models.BooleanField(default=False)
    test_riasec_termine = models.BooleanField(default=False)
    prediction_disponible = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['nom', 'prenom']
    
    def __str__(self):
        return f"{self.matricule} - {self.nom} {self.prenom}"
    
    def verifier_notes_completes(self):
        """Vérifie si l'élève a des notes complètes sur tout le parcours (3e, 2nde, 1ere, Tle)"""
        niveaux_requis = {'3e', '2nde', '1ere', 'tle'}
        notes = self.notes_trimestre.all()
        
        # Un niveau est valide si l'on a au moins 3 trimestres saisis pour ce niveau
        niveaux_valides = set()
        for niveau in niveaux_requis:
            if notes.filter(classe__niveau=niveau).count() >= 3:
                niveaux_valides.add(niveau)
        
        self.notes_completes = niveaux_valides == niveaux_requis
        self.save(update_fields=['notes_completes'])
        return self.notes_completes


class NotesTrimestre(models.Model):
    """Notes d'un élève pour un trimestre"""
    eleve = models.ForeignKey(Eleve, on_delete=models.CASCADE, related_name='notes_trimestre')
    classe = models.ForeignKey(Classe, on_delete=models.CASCADE)
    trimestre = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(3)])
    annee_scolaire = models.CharField(max_length=20)
    
    # Notes par matière (sur 20)
    math = models.DecimalField(max_digits=4, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(20)])
    pc = models.DecimalField(max_digits=4, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(20)])
    svt = models.DecimalField(max_digits=4, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(20)])
    fr = models.DecimalField(max_digits=4, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(20)])
    mg = models.DecimalField(max_digits=4, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(20)])
    ang = models.DecimalField(max_digits=4, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(20)])
    hg = models.DecimalField(max_digits=4, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(20)])
    info = models.DecimalField(max_digits=4, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(20)])
    eps = models.DecimalField(max_digits=4, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(20)])
    
    # Moyenne générale
    moyenne_generale = models.DecimalField(max_digits=4, decimal_places=2, default=0)
    rang_classe = models.IntegerField(null=True, blank=True)
    
    date_saisie = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['eleve', 'classe', 'trimestre', 'annee_scolaire']
        ordering = ['eleve', 'trimestre']
    
    def __str__(self):
        return f"{self.eleve.matricule} - T{self.trimestre} - {self.moyenne_generale}"
    
    def calculer_moyenne(self):
        """Calcule la moyenne générale avec coefficients"""
        coefficients = {
            'math': 4, 'pc': 3, 'svt': 3, 'fr': 4, 'mg': 3,
            'ang': 2, 'hg': 2, 'info': 2, 'eps': 1
        }
        
        total_points = 0
        total_coef = 0
        
        for matiere, coef in coefficients.items():
            note = getattr(self, matiere, 0)
            total_points += float(note) * coef
            total_coef += coef
        
        self.moyenne_generale = round(total_points / total_coef, 2) if total_coef > 0 else 0
        self.save()
        
        # Vérifier si les notes sont complètes
        self.eleve.verifier_notes_completes()
        
        return self.moyenne_generale


class QuestionnaireReponses(models.Model):
    """Réponses au questionnaire RIASEC"""
    eleve = models.ForeignKey(Eleve, on_delete=models.CASCADE, related_name='questionnaires')
    reponses = models.JSONField()  # Liste des réponses (1-5 pour chaque question)
    scores_riasec = models.JSONField()  # Scores pour R, I, A, S, E, C
    type_dominant = models.CharField(max_length=1)  # R, I, A, S, E, ou C
    date_completion = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-date_completion']
    
    def __str__(self):
        return f"{self.eleve.matricule} - RIASEC {self.type_dominant}"


class ResultatOrientation(models.Model):
    """Résultats de l'orientation académique (prédiction IA)"""
    eleve = models.OneToOneField(Eleve, on_delete=models.CASCADE, related_name='resultat_orientation')
    
    # Scores par filière (0-100)
    scores_academiques = models.JSONField()
    
    # Top 5 filières recommandées
    top_filieres = models.JSONField()
    
    # Filière principale recommandée
    filiere_recommandee = models.CharField(max_length=100)
    
    # Niveau de confiance (0-100)
    confiance = models.DecimalField(max_digits=5, decimal_places=2)
    
    # Métadonnées
    date_prediction = models.DateTimeField(auto_now_add=True)
    lancee_par = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='predictions_lancees')
    
    class Meta:
        ordering = ['-date_prediction']
    
    def __str__(self):
        return f"{self.eleve.matricule} - {self.filiere_recommandee}"


class Filiere(models.Model):
    """Modèle pour les filières académiques"""
    nom = models.CharField(max_length=100, unique=True)
    description = models.TextField()
    matieres_principales = models.JSONField()  # Liste des matières importantes
    debouches = models.TextField()  # Débouchés professionnels
    
    def __str__(self):
        return self.nom


class Metier(models.Model):
    """Modèle pour les métiers"""
    nom = models.CharField(max_length=100)
    description = models.TextField()
    type_riasec = models.CharField(max_length=1)  # R, I, A, S, E, ou C
    filieres = models.ManyToManyField(Filiere, related_name='metiers')
    
    def __str__(self):
        return f"{self.nom} ({self.type_riasec})"
