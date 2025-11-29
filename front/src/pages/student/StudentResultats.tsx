import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { orientationAPI, type OrientationResult } from '@/services/api';
import { ArrowLeft, TrendingUp, Award } from 'lucide-react';
import { toast } from 'sonner';

export default function StudentResultats() {
  const navigate = useNavigate();
  const [results, setResults] = useState<OrientationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      const data = await orientationAPI.getResults();
      setResults(data);
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      setError(error.response?.data?.detail || 'Erreur lors du chargement');
      toast.error('Impossible de charger les résultats');
      console.error(err);
    } finally {
      setLoading(false);
    }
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

  if (error || !results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate('/student/dashboard')}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">Mes Résultats</h1>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground text-center">{error}</p>
              <Button className="mt-4" onClick={() => navigate('/student/dashboard')}>
                Retour au dashboard
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const scores = results.scores_academiques || results.scores || {};
  const top = Array.isArray(results.top_filieres) ? results.top_filieres : [];
  const riasecScores = results.riasec_scores || {};
  const metiers = Array.isArray(results.metiers_recommandes) ? results.metiers_recommandes : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/student/dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Mes Résultats d'Orientation</h1>
              <p className="text-sm text-muted-foreground">
                Recommandations basées sur vos performances et votre profil
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filière Recommandée */}
        <Card className="mb-8 border-2 border-blue-500">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="h-6 w-6 text-blue-600" />
              <CardTitle className="text-2xl">Filière Recommandée</CardTitle>
            </div>
            <CardDescription>
              Basée sur l'analyse de vos notes et votre profil RIASEC
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6">
              <div className="inline-block px-8 py-4 bg-blue-600 text-white rounded-lg">
                <p className="text-3xl font-bold">{results.filiere_recommandee}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top 5 Filières */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-green-600" />
              <CardTitle>Top 5 des Filières Compatibles</CardTitle>
            </div>
            <CardDescription>
              Scores de compatibilité calculés par l'IA
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {top.map((filiere, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Badge variant={index === 0 ? 'default' : 'outline'}>
                        #{index + 1}
                      </Badge>
                      <span className="font-semibold">{filiere.nom}</span>
                    </div>
                    <span className="text-lg font-bold text-blue-600">
                      {filiere.score.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={filiere.score} className="h-3" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tous les Scores */}
        <Card>
          <CardHeader>
            <CardTitle>Scores Détaillés par Filière</CardTitle>
            <CardDescription>
              Vue complète de votre compatibilité avec toutes les filières
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(scores).map(([filiere, score]) => (
                <div key={filiere} className="p-4 border rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">{filiere}</span>
                    <span className="text-lg font-bold text-blue-600">
                      {Number(score).toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={Number(score)} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Message d'encouragement */}
        <Card className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Ces résultats sont des recommandations basées sur vos performances académiques et votre profil RIASEC.
              N'hésitez pas à discuter avec vos enseignants et conseillers d'orientation pour faire le meilleur choix.
            </p>
          </CardContent>
        </Card>

        {/* Profil RIASEC et métiers recommandés */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Profil RIASEC</CardTitle>
            <CardDescription>Type dominant et métiers associés</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.keys(riasecScores).length === 0 ? (
              <p className="text-muted-foreground text-center">Aucun questionnaire RIASEC trouvé.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-muted-foreground">Type dominant</p>
                    <p className="text-2xl font-bold mt-1">{results.riasec_type}</p>
                  </div>
                  {Object.entries(riasecScores).map(([type, score]) => (
                    <div key={type} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">{type}</span>
                        <span className="text-lg font-bold text-purple-600">{Number(score).toFixed(1)}%</span>
                      </div>
                      <Progress value={Number(score)} className="h-2" />
                    </div>
                  ))}
                </div>

                <div>
                  <p className="font-semibold mb-2">Métiers recommandés :</p>
                  {metiers.length === 0 ? (
                    <p className="text-muted-foreground">Aucun métier recommandé.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {metiers.map((m) => (
                        <div key={m.nom} className="p-4 border rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{m.nom}</span>
                          <Badge variant="outline">{m.type_riasec}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{m.description}</p>
                        {m.filieres?.length ? (
                          <p className="text-sm">
                            Filières : <span className="font-medium">{m.filieres.join(', ')}</span>
                          </p>
                        ) : null}
                        {m.salaire_madagascar ? (
                          <p className="text-sm">
                            Salaire Madagascar :{' '}
                            <span className="font-medium">
                              {m.salaire_madagascar[0].toLocaleString()} - {m.salaire_madagascar[1].toLocaleString()} Ar
                            </span>
                          </p>
                        ) : null}
                        {m.salaire_international ? (
                          <p className="text-sm">
                            Salaire international :{' '}
                            <span className="font-medium">
                              {m.salaire_international[0].toLocaleString()} - {m.salaire_international[1].toLocaleString()} $
                            </span>
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
