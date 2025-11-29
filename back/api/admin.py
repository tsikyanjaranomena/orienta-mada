"""
Configuration de l'interface d'administration Django
"""

from django.contrib import admin
from .models import (
    Classe, Eleve, NotesTrimestre,
    QuestionnaireReponses, Filiere, Metier, ResultatOrientation
)


@admin.register(Classe)
class ClasseAdmin(admin.ModelAdmin):
    list_display = ['nom', 'niveau', 'annee_scolaire', 'effectif_actuel', 'effectif_max', 'date_creation']
    list_filter = ['niveau', 'annee_scolaire']
    search_fields = ['nom', 'niveau']
    ordering = ['niveau', 'nom']


@admin.register(Eleve)
class EleveAdmin(admin.ModelAdmin):
    list_display = ['matricule', 'nom', 'prenom', 'genre', 'classe', 'email', 'actif']
    list_filter = ['genre', 'classe', 'actif']
    search_fields = ['matricule', 'nom', 'prenom', 'email']
    ordering = ['nom', 'prenom']
    readonly_fields = ['date_inscription']


@admin.register(NotesTrimestre)
class NotesTrimestreAdmin(admin.ModelAdmin):
    list_display = ['eleve', 'classe', 'trimestre', 'annee_scolaire', 'moyenne_generale', 'rang_classe']
    list_filter = ['trimestre', 'annee_scolaire', 'classe']
    search_fields = ['eleve__nom', 'eleve__prenom', 'eleve__matricule']
    ordering = ['annee_scolaire', 'trimestre', 'classe', 'eleve']
    readonly_fields = ['date_saisie', 'moyenne_generale', 'rang_classe']


@admin.register(QuestionnaireReponses)
class QuestionnaireReponsesAdmin(admin.ModelAdmin):
    list_display = ['eleve', 'type_dominant', 'date_completion']
    list_filter = ['type_dominant', 'date_completion']
    search_fields = ['eleve__nom', 'eleve__prenom']
    ordering = ['-date_completion']


@admin.register(Filiere)
class FiliereAdmin(admin.ModelAdmin):
    list_display = ['nom']
    search_fields = ['nom']
    ordering = ['nom']


@admin.register(Metier)
class MetierAdmin(admin.ModelAdmin):
    list_display = ['nom', 'type_riasec']
    list_filter = ['type_riasec']
    search_fields = ['nom']
    ordering = ['nom']
    filter_horizontal = ['filieres']


@admin.register(ResultatOrientation)
class ResultatOrientationAdmin(admin.ModelAdmin):
    list_display = ['eleve', 'date_prediction']
    list_filter = ['date_prediction']
    search_fields = ['eleve__nom', 'eleve__prenom']
    ordering = ['-date_prediction']
