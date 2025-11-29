import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { authAPI, dashboardAPI, type StudentDashboard as StudentDashboardType } from '@/services/api';
import { 
  BookOpen, ClipboardList, TrendingUp, LogOut, 
  CheckCircle, XCircle, AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState<StudentDashboardType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await dashboardAPI.getStudentDashboard();
      setDashboard(data);
    } catch (err) {
      toast.error('Erreur lors du chargement du dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Erreur de chargement</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Bonjour, {dashboard.eleve.prenom} {dashboard.eleve.nom}
              </h1>
              <p className="text-sm text-muted-foreground">
                {dashboard.eleve.classe || 'Classe non assignée'} • Matricule: {dashboard.eleve.matricule}
              </p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Notes Complètes</CardTitle>
              {dashboard.notes_completes ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dashboard.notes_count}/3
              </div>
              <p className="text-xs text-muted-foreground">
                Trimestres complétés
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Test RIASEC</CardTitle>
              {dashboard.test_riasec_termine ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dashboard.test_riasec_termine ? 'Terminé' : 'À faire'}
              </div>
              <p className="text-xs text-muted-foreground">
                Questionnaire d'orientation
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Prédiction IA</CardTitle>
              {dashboard.prediction_disponible ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-orange-600" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dashboard.prediction_disponible ? 'Disponible' : 'En attente'}
              </div>
              <p className="text-xs text-muted-foreground">
                Lancée par l'admin
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Moyenne Générale */}
        {dashboard.notes_count > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Moyenne Générale</CardTitle>
              <CardDescription>Toutes matières confondues</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-blue-600">
                {dashboard.moyenne_generale?.toFixed(2) || '0.00'}/20
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions disponibles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate('/student/notes')}
          >
            <CardHeader>
              <BookOpen className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Mes Notes</CardTitle>
              <CardDescription>
                Consulter mes notes par trimestre
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant={dashboard.notes_completes ? "default" : "secondary"}>
                {dashboard.notes_count} trimestre(s)
              </Badge>
            </CardContent>
          </Card>

          <Card 
            className={`cursor-pointer hover:shadow-lg transition-shadow ${
              dashboard.test_riasec_termine ? 'opacity-60' : ''
            }`}
            onClick={() => !dashboard.test_riasec_termine && navigate('/student/questionnaire')}
          >
            <CardHeader>
              <ClipboardList className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>Test RIASEC</CardTitle>
              <CardDescription>
                {dashboard.test_riasec_termine 
                  ? 'Test déjà complété' 
                  : 'Passer le test d\'orientation'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant={dashboard.test_riasec_termine ? "default" : "outline"}>
                {dashboard.test_riasec_termine ? 'Terminé' : 'À faire'}
              </Badge>
            </CardContent>
          </Card>

          <Card 
            className={`cursor-pointer hover:shadow-lg transition-shadow ${
              !dashboard.peut_voir_resultats ? 'opacity-60' : ''
            }`}
            onClick={() => dashboard.peut_voir_resultats && navigate('/student/resultats')}
          >
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-purple-600 mb-2" />
              <CardTitle>Mes Résultats</CardTitle>
              <CardDescription>
                {dashboard.peut_voir_resultats
                  ? 'Voir mes recommandations'
                  : 'Prérequis non remplis'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!dashboard.peut_voir_resultats && (
                <div className="text-xs text-muted-foreground space-y-1">
                  {!dashboard.notes_completes && <p>• Notes incomplètes</p>}
                  {!dashboard.test_riasec_termine && <p>• Test RIASEC à faire</p>}
                  {!dashboard.prediction_disponible && <p>• Prédiction en attente</p>}
                </div>
              )}
              {dashboard.peut_voir_resultats && (
                <Badge variant="default">Disponible</Badge>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}