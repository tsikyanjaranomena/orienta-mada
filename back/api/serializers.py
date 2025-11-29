"""
Serializers pour l'API REST
"""

from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    Classe, Eleve, NotesTrimestre,
    QuestionnaireReponses, Filiere, Metier, ResultatOrientation
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        extra_kwargs = {'password': {'write_only': True}}


class ClasseSerializer(serializers.ModelSerializer):
    effectif_actuel = serializers.ReadOnlyField()
    places_disponibles = serializers.ReadOnlyField()
    
    class Meta:
        model = Classe
        fields = [
            'id', 'nom', 'niveau', 'annee_scolaire', 'effectif_max',
            'effectif_actuel', 'places_disponibles', 'date_creation'
        ]


class ClasseDetailSerializer(serializers.ModelSerializer):
    effectif_actuel = serializers.ReadOnlyField()
    places_disponibles = serializers.ReadOnlyField()
    eleves = serializers.SerializerMethodField()
    
    class Meta:
        model = Classe
        fields = [
            'id', 'nom', 'niveau', 'annee_scolaire', 'effectif_max',
            'effectif_actuel', 'places_disponibles', 'date_creation', 'eleves'
        ]
    
    def get_eleves(self, obj):
        eleves = obj.eleves.filter(actif=True)
        return EleveListSerializer(eleves, many=True).data


class EleveSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    classe_nom = serializers.CharField(source='classe.nom', read_only=True)
    nom_complet = serializers.ReadOnlyField()
    notes_completes = serializers.SerializerMethodField()
    test_riasec_termine = serializers.SerializerMethodField()
    
    class Meta:
        model = Eleve
        fields = [
            'id', 'user', 'matricule', 'nom', 'prenom', 'nom_complet',
            'genre', 'date_naissance', 'lieu_naissance', 'email', 'telephone',
            'adresse', 'classe', 'classe_nom', 'notes_completes',
            'test_riasec_termine', 'prediction_disponible',
            'date_inscription', 'actif'
        ]

    def get_notes_completes(self, obj):
        # Recalcule et met à jour le flag pour refléter l'état réel
        return obj.verifier_notes_completes()

    def get_test_riasec_termine(self, obj):
        # Considère le test comme terminé s'il existe au moins une réponse de questionnaire
        has_questionnaire = obj.questionnaires.exists()
        if has_questionnaire and not obj.test_riasec_termine:
            obj.test_riasec_termine = True
            obj.save(update_fields=['test_riasec_termine'])
        return has_questionnaire or obj.test_riasec_termine


class EleveListSerializer(serializers.ModelSerializer):
    classe_nom = serializers.CharField(source='classe.nom', read_only=True)
    nom_complet = serializers.ReadOnlyField()
    
    class Meta:
        model = Eleve
        fields = [
            'id', 'matricule', 'nom', 'prenom', 'nom_complet',
            'genre', 'email', 'classe', 'classe_nom', 'actif'
        ]


class EleveCreateSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True)
    
    class Meta:
        model = Eleve
        fields = [
            'username', 'password', 'matricule', 'nom', 'prenom',
            'genre', 'date_naissance', 'lieu_naissance', 'email',
            'telephone', 'adresse', 'classe'
        ]
    
    def create(self, validated_data):
        username = validated_data.pop('username')
        password = validated_data.pop('password')
        
        # Créer l'utilisateur
        user = User.objects.create_user(
            username=username,
            email=validated_data['email'],
            password=password,
            first_name=validated_data['prenom'],
            last_name=validated_data['nom']
        )
        
        # Créer l'élève
        eleve = Eleve.objects.create(user=user, **validated_data)
        return eleve


class NotesTrimestreSerializer(serializers.ModelSerializer):
    eleve_nom = serializers.SerializerMethodField()
    classe_nom = serializers.CharField(source='classe.nom', read_only=True)
    moyenne_generale = serializers.ReadOnlyField()
    rang_classe = serializers.ReadOnlyField()
    
    class Meta:
        model = NotesTrimestre
        fields = [
            'id', 'eleve', 'eleve_nom', 'classe', 'classe_nom',
            'trimestre', 'annee_scolaire',
            'math', 'pc', 'svt', 'fr', 'mg', 'ang', 'hg', 'info', 'eps',
            'moyenne_generale', 'rang_classe', 'date_saisie'
        ]

    def get_eleve_nom(self, obj):
        eleve = getattr(obj, 'eleve', None)
        if eleve:
            return f"{eleve.nom} {eleve.prenom}"
        return None


class NotesTrimestreCreateSerializer(serializers.ModelSerializer):
    moyenne_generale = serializers.DecimalField(max_digits=4, decimal_places=2, required=False, read_only=True)

    class Meta:
        model = NotesTrimestre
        fields = [
            'eleve', 'classe', 'trimestre', 'annee_scolaire',
            'math', 'pc', 'svt', 'fr', 'mg', 'ang', 'hg', 'info', 'eps',
            'moyenne_generale'
        ]
    
    def validate(self, data):
        # Vérifier que l'élève appartient à la classe
        if data['eleve'].classe != data['classe']:
            raise serializers.ValidationError(
                "L'élève n'appartient pas à cette classe"
            )
        return data


class QuestionnaireReponsesSerializer(serializers.ModelSerializer):
    eleve_nom = serializers.CharField(source='eleve.nom_complet', read_only=True)
    
    class Meta:
        model = QuestionnaireReponses
        fields = [
            'id', 'eleve', 'eleve_nom', 'reponses', 'scores_riasec',
            'type_dominant', 'date_completion'
        ]


class FiliereSerializer(serializers.ModelSerializer):
    class Meta:
        model = Filiere
        fields = ['id', 'nom', 'code', 'description', 'domaines', 'debouches']


class MetierSerializer(serializers.ModelSerializer):
    filieres = FiliereSerializer(many=True, read_only=True)
    type_riasec_display = serializers.CharField(source='get_type_riasec_display', read_only=True)
    
    class Meta:
        model = Metier
        fields = [
            'id', 'nom', 'type_riasec', 'type_riasec_display',
            'description', 'competences', 'filieres'
        ]


class ResultatOrientationSerializer(serializers.ModelSerializer):
    eleve_nom = serializers.CharField(source='eleve.nom_complet', read_only=True)
    
    class Meta:
        model = ResultatOrientation
        fields = [
            'id', 'eleve', 'eleve_nom',
            'scores_academiques', 'top_filieres',
            'filiere_recommandee', 'confiance',
            'date_prediction'
        ]


# Serializers pour les statistiques et rapports

class StatistiquesClasseSerializer(serializers.Serializer):
    classe_id = serializers.IntegerField()
    classe_nom = serializers.CharField()
    effectif = serializers.IntegerField()
    moyenne_classe = serializers.FloatField()
    meilleure_moyenne = serializers.FloatField()
    moins_bonne_moyenne = serializers.FloatField()
    taux_reussite = serializers.FloatField()


class RapportEleveSerializer(serializers.Serializer):
    eleve_id = serializers.IntegerField()
    nom_complet = serializers.CharField()
    classe = serializers.CharField()
    trimestre_1 = serializers.DictField()
    trimestre_2 = serializers.DictField()
    trimestre_3 = serializers.DictField()
    moyenne_annuelle = serializers.FloatField()
    rang_classe = serializers.IntegerField()
    evolution = serializers.CharField()
