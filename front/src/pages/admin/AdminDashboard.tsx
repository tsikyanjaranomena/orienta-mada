import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { dashboardAPI } from '@/services/api';
import { 
  Users, GraduationCap, BookOpen, TrendingUp, 
  FileText, BarChart3 
} from 'lucide-react';
import AdminLayout from '@/components/layouts/AdminLayout';

interface DashboardStats {
  annee_scolaire: string;
  total_classes: number;
  total_eleves: number;
  classes: ClasseStats[];
}

interface ClasseStats {
  classe_id: number;
  classe_nom: string;
  effectif: number;
  moyenne_classe: number;
  taux_reussite: number;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const currentYear = new Date().getFullYear();
      const data = await dashboardAPI.getStats(currentYear);
      setStats(data);
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Chargement...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 mb-8 shadow-sm">
            <h1 className="text-2xl sm:text-3xl font-bold">Espace Administrateur</h1>
            <p className="text-sm sm:text-base opacity-90">
              Gestion de l'établissement - Année {stats?.annee_scolaire}
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.total_classes || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Classes actives
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Élèves</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.total_eleves || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Élèves inscrits
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Moyenne Générale</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats?.classes && stats.classes.length > 0 
                    ? (stats.classes.reduce((acc, c) => acc + (c.moyenne_classe || 0), 0) / stats.classes.length).toFixed(2)
                    : '0.00'}
                </div>
                <p className="text-xs text-muted-foreground">
                  Toutes classes confondues
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Taux de Réussite</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats?.classes && stats.classes.length > 0
                    ? (stats.classes.reduce((acc, c) => acc + (c.taux_reussite || 0), 0) / stats.classes.length).toFixed(0)
                    : '0'}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Moyenne ≥ 10/20
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate('/admin/classes')}
            >
              <CardHeader>
                <GraduationCap className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Gestion des Classes</CardTitle>
                <CardDescription>Créer et gérer les classes</CardDescription>
              </CardHeader>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate('/admin/eleves')}
            >
              <CardHeader>
                <Users className="h-8 w-8 text-green-600 mb-2" />
                <CardTitle>Gestion des Élèves</CardTitle>
                <CardDescription>Inscrire et gérer les élèves</CardDescription>
              </CardHeader>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate('/admin/notes')}
            >
              <CardHeader>
                <BookOpen className="h-8 w-8 text-purple-600 mb-2" />
                <CardTitle>Saisie des Notes</CardTitle>
                <CardDescription>Saisir les notes par classe</CardDescription>
              </CardHeader>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate('/admin/rapports')}
            >
              <CardHeader>
                <FileText className="h-8 w-8 text-orange-600 mb-2" />
                <CardTitle>Rapports & Exports</CardTitle>
                <CardDescription>Bulletins et statistiques</CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* Classes Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Vue d'ensemble des Classes</CardTitle>
              <CardDescription>Statistiques par classe pour l'année en cours</CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.classes && stats.classes.length > 0 ? (
                <div className="space-y-4">
                  {stats.classes.map((classe) => (
                    <div 
                      key={classe.classe_id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => navigate(`/admin/classes/${classe.classe_id}`)}
                    >
                      <div>
                        <h3 className="font-semibold">{classe.classe_nom}</h3>
                        <p className="text-sm text-muted-foreground">
                          {classe.effectif} élèves
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">
                          {classe.moyenne_classe?.toFixed(2) || '0.00'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Taux: {classe.taux_reussite?.toFixed(0) || '0'}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <GraduationCap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune classe créée pour le moment</p>
                  <Button 
                    className="mt-4"
                    onClick={() => navigate('/admin/classes/new')}
                  >
                    Créer une classe
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </AdminLayout>
  );
}
