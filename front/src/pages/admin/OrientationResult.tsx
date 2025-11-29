import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { orientationAPI, type OrientationResult } from '@/services/api';
import { ArrowLeft, TrendingUp, Award, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';

export default function OrientationResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [result, setResult] = useState<OrientationResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResult();
  }, [id]);

  const loadResult = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await orientationAPI.getResults(parseInt(id));
      setResult(data);
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 404 || status === 403) {
        toast.error("Résultat non disponible pour cet élève");
      } else {
        toast.error("Erreur lors du chargement du résultat");
      }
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

  if (!result) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center space-y-4">
            <p className="text-lg font-semibold">Aucun résultat disponible</p>
            <Button onClick={() => navigate('/admin/eleves')}>
              Retour à la gestion des élèves
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const scores = result.scores_academiques || result.scores || {};
  const top = Array.isArray(result.top_filieres) ? result.top_filieres : [];
  const riasecScores = result.riasec_scores || {};
  const metiers = Array.isArray(result.metiers_recommandes) ? result.metiers_recommandes : [];

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <Button
                variant="default"
                className="bg-blue-500 text-white border border-transparent hover:bg-white hover:text-blue-600 hover:border-white"
                onClick={() => navigate('/admin/eleves')}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Résultat d'orientation</h1>
                <p className="text-sm sm:text-base opacity-90">
                  Filière recommandée : <span className="font-semibold">{result.filiere_recommandee || 'N/A'}</span> ({result.confiance ?? 0}%)
                </p>
              </div>
            </div>
          </div>

      <main className="space-y-6">
        {/* Filière recommandée */}
        <Card className="border-2 border-blue-500">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="h-6 w-6 text-blue-600" />
              <CardTitle className="text-2xl">Filière recommandée</CardTitle>
            </div>
            <CardDescription>Basée sur les notes et le profil RIASEC</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6">
              <div className="inline-block px-8 py-4 bg-blue-600 text-white rounded-lg">
                <p className="text-3xl font-bold">{result.filiere_recommandee || 'N/A'}</p>
                <p className="text-sm text-blue-50 mt-2">
                  Confiance : {result.confiance ?? 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top filières */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-green-600" />
              <CardTitle>Top 5 des filières</CardTitle>
            </div>
            <CardDescription>Scores de compatibilité</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {top.length === 0 ? (
                <p className="text-muted-foreground text-center">Aucun résultat</p>
              ) : (
                top.map((filiere, index) => (
                  <div key={`${filiere.nom}-${index}`} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Badge variant={index === 0 ? 'default' : 'outline'}>#{index + 1}</Badge>
                        <span className="font-semibold">{filiere.nom}</span>
                      </div>
                      <span className="text-lg font-bold text-blue-600">
                        {Number(filiere.score).toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={Number(filiere.score)} className="h-3" />
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tous les scores */}
        <Card>
          <CardHeader>
            <CardTitle>Scores détaillés par filière</CardTitle>
            <CardDescription>Compatibilité (0-100)</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(scores).length === 0 ? (
              <p className="text-center text-muted-foreground py-4">Aucun score</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(scores).map(([nom, score]) => (
                  <div key={nom} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{nom}</span>
                      <span className="text-lg font-bold text-blue-600">
                        {Number(score).toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={Number(score)} className="h-2" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Profil RIASEC */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <CardTitle>Profil RIASEC</CardTitle>
            </div>
            <CardDescription>Type dominant et scores</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(riasecScores).length === 0 ? (
              <p className="text-muted-foreground">Aucun questionnaire RIASEC trouvé</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Type dominant</p>
                  <p className="text-2xl font-bold mt-1">{result.riasec_type}</p>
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
            )}
          </CardContent>
        </Card>

        {/* Métiers recommandés */}
        <Card>
          <CardHeader>
            <CardTitle>Métiers recommandés</CardTitle>
            <CardDescription>Basés sur le type RIASEC dominant</CardDescription>
          </CardHeader>
          <CardContent>
            {metiers.length === 0 ? (
              <p className="text-muted-foreground">Aucun métier recommandé.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {metiers.map((m) => (
                  <div key={m.nom} className="p-4 border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{m.nom}</p>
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
          </CardContent>
        </Card>
      </main>
        </div>
      </div>
    </AdminLayout>
  );
}
