from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import *

router = DefaultRouter()
router.register(r'classes', ClasseViewSet)
router.register(r'eleves', EleveViewSet)
router.register(r'notes-trimestre', NotesTrimestreViewSet)

urlpatterns = [
    # Auth
    path('auth/login/', login_view, name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/register-eleve/', register_eleve_view, name='register_eleve'),
    
    # Dashboard
    path('dashboard/', dashboard_stats, name='dashboard'),
    path('student-dashboard/', student_dashboard, name='student_dashboard'),
    
    # Orientation & Prédiction IA
    path('orientation/predict/', predict_orientation, name='predict_orientation'),
    path('orientation/<int:eleve_id>/', get_orientation_results, name='orientation_results'),
    path('orientation/results/', get_orientation_results, name='orientation_results_student'),
    path('orientation/simulation/', simulate_orientation_targets, name='orientation_simulation'),
    
    # Questionnaire RIASEC
    path('questionnaire/', get_questionnaire, name='questionnaire'),
    path('questionnaire/submit/', submit_questionnaire, name='submit_questionnaire'),
    
    # Router URLs
    path('', include(router.urls)),
]
