"""
Module de prédiction ML pour l'orientation académique
Utilise le dataset fourni pour prédire les filières recommandées
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import joblib
import os
from pathlib import Path

class OrientationPredictor:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.filieres = [
            'Sciences Exactes',
            'Sciences Expérimentales',
            'Lettres et Philosophie',
            'Sciences Économiques et Gestion',
            'Techniques',
            'Arts',
            'Sport',
        ]
        
    def prepare_features(self, notes_data):
        """
        Prépare les features à partir des notes de l'élève
        notes_data: dict avec les notes de 3e à Tle
        """
        features = []
        
        # Notes 3ème
        features.extend([
            notes_data.get('math_3e', 0),
            notes_data.get('pc_3e', 0),
            notes_data.get('svt_3e', 0),
            notes_data.get('fr_3e', 0),
            notes_data.get('mg_3e', 0),
            notes_data.get('ang_3e', 0),
            notes_data.get('hg_3e', 0),
            notes_data.get('info_3e', 0),
            notes_data.get('eps_3e', 0),
        ])
        
        # Notes 2nde
        features.extend([
            notes_data.get('math_2nde', 0),
            notes_data.get('pc_2nde', 0),
            notes_data.get('svt_2nde', 0),
            notes_data.get('fr_2nde', 0),
            notes_data.get('mg_2nde', 0),
            notes_data.get('ang_2nde', 0),
            notes_data.get('hg_2nde', 0),
            notes_data.get('info_2nde', 0),
            notes_data.get('ses_2nde', 0),
            notes_data.get('eps_2nde', 0),
        ])
        
        # Notes 1ère
        features.extend([
            notes_data.get('math_1ere', 0),
            notes_data.get('pc_1ere', 0),
            notes_data.get('svt_1ere', 0),
            notes_data.get('fr_1ere', 0),
            notes_data.get('mg_1ere', 0),
            notes_data.get('ang_1ere', 0),
            notes_data.get('hg_1ere', 0),
            notes_data.get('philo_1ere', 0),
            notes_data.get('info_1ere', 0),
            notes_data.get('eps_1ere', 0),
        ])
        
        # Notes Tle
        features.extend([
            notes_data.get('math_tle', 0),
            notes_data.get('pc_tle', 0),
            notes_data.get('svt_tle', 0),
            notes_data.get('fr_tle', 0),
            notes_data.get('mg_tle', 0),
            notes_data.get('ang_tle', 0),
            notes_data.get('hg_tle', 0),
            notes_data.get('philo_tle', 0),
            notes_data.get('info_tle', 0),
            notes_data.get('eps_tle', 0),
        ])
        
        # Examens
        features.extend([
            notes_data.get('bepc', 0),
            notes_data.get('bac', 0),
        ])
        
        return np.array(features).reshape(1, -1)
    
    def calculate_scores_by_profile(self, notes_data):
        """
        Calcule les scores de compatibilité pour chaque filière
        basé sur les forces de l'élève dans différentes matières
        """
        scores = {}
        
        # Profil Sciences Exactes (Math, PC, Info)
        math_avg = np.mean([
            notes_data.get('math_3e', 0),
            notes_data.get('math_2nde', 0),
            notes_data.get('math_1ere', 0),
            notes_data.get('math_tle', 0),
        ])
        pc_avg = np.mean([
            notes_data.get('pc_3e', 0),
            notes_data.get('pc_2nde', 0),
            notes_data.get('pc_1ere', 0),
            notes_data.get('pc_tle', 0),
        ])
        info_avg = np.mean([
            notes_data.get('info_3e', 0),
            notes_data.get('info_2nde', 0),
            notes_data.get('info_1ere', 0),
            notes_data.get('info_tle', 0),
        ])
        scores['Sciences Exactes'] = (math_avg * 0.5 + pc_avg * 0.3 + info_avg * 0.2) * 5
        
        # Profil Sciences Expérimentales (SVT, PC, Math)
        svt_avg = np.mean([
            notes_data.get('svt_3e', 0),
            notes_data.get('svt_2nde', 0),
            notes_data.get('svt_1ere', 0),
            notes_data.get('svt_tle', 0),
        ])
        scores['Sciences Expérimentales'] = (svt_avg * 0.4 + pc_avg * 0.3 + math_avg * 0.3) * 5
        
        # Profil Lettres et Philosophie (FR, MG, HG, Philo)
        fr_avg = np.mean([
            notes_data.get('fr_3e', 0),
            notes_data.get('fr_2nde', 0),
            notes_data.get('fr_1ere', 0),
            notes_data.get('fr_tle', 0),
        ])
        mg_avg = np.mean([
            notes_data.get('mg_3e', 0),
            notes_data.get('mg_2nde', 0),
            notes_data.get('mg_1ere', 0),
            notes_data.get('mg_tle', 0),
        ])
        hg_avg = np.mean([
            notes_data.get('hg_3e', 0),
            notes_data.get('hg_2nde', 0),
            notes_data.get('hg_1ere', 0),
            notes_data.get('hg_tle', 0),
        ])
        philo_avg = np.mean([
            notes_data.get('philo_1ere', 0),
            notes_data.get('philo_tle', 0),
        ])
        scores['Lettres et Philosophie'] = (fr_avg * 0.3 + mg_avg * 0.2 + hg_avg * 0.2 + philo_avg * 0.3) * 5
        
        # Profil Sciences Économiques (Math, SES, HG)
        ses_avg = notes_data.get('ses_2nde', 0)
        scores['Sciences Économiques et Gestion'] = (math_avg * 0.4 + ses_avg * 0.4 + hg_avg * 0.2) * 5
        
        # Profil Techniques (Math, PC, Info)
        scores['Techniques'] = (math_avg * 0.3 + pc_avg * 0.3 + info_avg * 0.4) * 5
        
        # Profil Arts (FR, MG, créativité générale)
        ang_avg = np.mean([
            notes_data.get('ang_3e', 0),
            notes_data.get('ang_2nde', 0),
            notes_data.get('ang_1ere', 0),
            notes_data.get('ang_tle', 0),
        ])
        scores['Arts'] = (fr_avg * 0.3 + mg_avg * 0.3 + ang_avg * 0.2 + hg_avg * 0.2) * 5
        
        # Profil Sport (EPS)
        eps_avg = np.mean([
            notes_data.get('eps_3e', 0),
            notes_data.get('eps_2nde', 0),
            notes_data.get('eps_1ere', 0),
            notes_data.get('eps_tle', 0),
        ])
        scores['Sport'] = eps_avg * 5
        
        # Normaliser les scores sur 100
        max_score = max(scores.values()) if scores.values() else 1
        normalized_scores = {k: min(100, (v / max_score) * 100) for k, v in scores.items()}
        
        return normalized_scores
    
    def predict(self, notes_data):
        """
        Prédit les filières recommandées pour un élève
        Retourne un dict avec les scores par filière
        """
        scores = self.calculate_scores_by_profile(notes_data)
        
        # Trier par score décroissant
        sorted_filieres = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        
        return {
            'scores': scores,
            'top_filieres': [
                {'nom': nom, 'score': round(score, 2)}
                for nom, score in sorted_filieres[:5]
            ],
            'filiere_recommandee': sorted_filieres[0][0] if sorted_filieres else None
        }

# Instance globale du prédicteur
predictor = OrientationPredictor()