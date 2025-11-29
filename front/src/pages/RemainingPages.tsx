/**
 * Pages restantes: Questionnaire, Résultats, Recommandations, Dashboard
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { 
  GraduationCap, Briefcase, TrendingUp, Home, LogOut, 
  ChevronRight, ChevronLeft, Award, Target, BookOpen, 
  Users, BarChart3, Trophy, Star, CheckCircle
} from 'lucide-react';
import { 
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  Legend, ResponsiveContainer, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

import { authAPI, questionnaireAPI, orientationAPI } from '@/services/api';

interface ErrorResponse {
  response?: {
    data?: {
      detail?: string;
      message?: string;
      error?: string;
    };
  };
}

interface Filiere {
  nom: string;
  score: number;
}

interface Metier {
  nom: string;
  score: number;
  description: string;
}

interface ScoresAcademiques {
  scores: { [key: string]: number };
  top_filieres: Filiere[];
}

interface ScoresProfessionnels {
  scores_riasec: {
    R: number;
    I: number;
    A: number;
    S: number;
    E: number;
    C: number;
  };
  type_dominant: string;
  metiers_recommandes: Metier[];
}

interface Recommandations {
  scores_finaux: { [key: string]: number };
  top_filieres: Filiere[];
  top_metiers: Metier[];
  explication: string;
}

// ============================================================================
// QUESTIONNAIRE PAGE
// ============================================================================

export function QuestionnairePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [reponses, setReponses] = useState<number[]>(new Array(40).fill(0));

  // Questions RIASEC statiques
  const questions = [
    { id: 1, question: "J'aime réparer des objets", type: "R" },
    { id: 2, question: "J'aime résoudre des problèmes complexes", type: "I" },
    { id: 3, question: "J'aime créer des œuvres d'art", type: "A" },
    { id: 4, question: "J'aime aider les autres", type: "S" },
    { id: 5, question: "J'aime diriger des projets", type: "E" },
    { id: 6, question: "J'aime organiser des données", type: "C" },
    { id: 7, question: "J'aime travailler avec mes mains", type: "R" },
    { id: 8, question: "J'aime faire des expériences scientifiques", type: "I" },
    { id: 9, question: "J'aime jouer d'un instrument de musique", type: "A" },
    { id: 10, question: "J'aime enseigner aux autres", type: "S" },
    { id: 11, question: "J'aime vendre des produits", type: "E" },
    { id: 12, question: "J'aime tenir des registres précis", type: "C" },
    { id: 13, question: "J'aime construire des choses", type: "R" },
    { id: 14, question: "J'aime analyser des données", type: "I" },
    { id: 15, question: "J'aime dessiner ou peindre", type: "A" },
    { id: 16, question: "J'aime conseiller les gens", type: "S" },
    { id: 17, question: "J'aime convaincre les autres", type: "E" },
    { id: 18, question: "J'aime suivre des procédures établies", type: "C" },
    { id: 19, question: "J'aime travailler en plein air", type: "R" },
    { id: 20, question: "J'aime étudier les sciences", type: "I" },
    { id: 21, question: "J'aime écrire des histoires", type: "A" },
    { id: 22, question: "J'aime prendre soin des malades", type: "S" },
    { id: 23, question: "J'aime gérer une entreprise", type: "E" },
    { id: 24, question: "J'aime travailler avec des chiffres", type: "C" },
    { id: 25, question: "J'aime utiliser des outils", type: "R" },
    { id: 26, question: "J'aime faire de la recherche", type: "I" },
    { id: 27, question: "J'aime la photographie", type: "A" },
    { id: 28, question: "J'aime travailler avec des enfants", type: "S" },
    { id: 29, question: "J'aime négocier des contrats", type: "E" },
    { id: 30, question: "J'aime classer des documents", type: "C" },
    { id: 31, question: "J'aime conduire des véhicules", type: "R" },
    { id: 32, question: "J'aime comprendre comment les choses fonctionnent", type: "I" },
    { id: 33, question: "J'aime la danse ou le théâtre", type: "A" },
    { id: 34, question: "J'aime écouter les problèmes des autres", type: "S" },
    { id: 35, question: "J'aime prendre des décisions importantes", type: "E" },
    { id: 36, question: "J'aime vérifier des comptes", type: "C" },
    { id: 37, question: "J'aime assembler des pièces", type: "R" },
    { id: 38, question: "J'aime lire des articles scientifiques", type: "I" },
    { id: 39, question: "J'aime concevoir des vêtements", type: "A" },
    { id: 40, question: "J'aime organiser des événements communautaires", type: "S" },
  ];

  const handleReponse = (value: number) => {
    const newReponses = [...reponses];
    newReponses[currentQuestion] = value;
    setReponses(newReponses);
  };

  const handleSubmit = async () => {
    if (reponses.some((r) => r === 0)) {
      toast.error('Veuillez répondre à toutes les questions');
      return;
    }

    setLoading(true);
    try {
      // Calculer les scores RIASEC
      const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
      questions.forEach((q, index) => {
        scores[q.type as keyof typeof scores] += reponses[index];
      });

      // Normaliser les scores sur 100
      Object.keys(scores).forEach((key) => {
        scores[key as keyof typeof scores] = Math.round((scores[key as keyof typeof scores] / 50) * 100);
      });

      const result = {
        scores_riasec: scores,
        type_dominant: Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0],
        metiers_recommandes: [
          { nom: 'Ingénieur', score: 85, description: 'Conception et développement de solutions techniques' },
          { nom: 'Chercheur', score: 80, description: 'Recherche scientifique et innovation' },
          { nom: 'Enseignant', score: 75, description: 'Transmission de connaissances' },
        ]
      };

      localStorage.setItem('scores_professionnels', JSON.stringify(result));
      toast.success('Test professionnel terminé !');
      navigate('/resultats-professionnels');
    } catch (error) {
      toast.error('Erreur lors de l\'analyse');
    } finally {
      setLoading(false);
    }
  };

  const progress = ((currentQuestion + 1) / 40) * 100;
  const question = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Briefcase className="h-8 w-8 text-purple-600" />
            <h1 className="text-2xl font-bold">Questionnaire Professionnel</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>
            <Home className="h-4 w-4 mr-2" />
            Tableau de bord
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Étape 2 : Test RIASEC</CardTitle>
            <CardDescription>
              Question {currentQuestion + 1} sur 40
            </CardDescription>
            <Progress value={progress} className="mt-4" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{question.question}</h3>
              <RadioGroup value={reponses[currentQuestion].toString()} onValueChange={(v) => handleReponse(parseInt(v))}>
                <div className="space-y-3">
                  {[
                    { value: '1', label: 'Pas du tout d\'accord' },
                    { value: '2', label: 'Peu d\'accord' },
                    { value: '3', label: 'Moyennement d\'accord' },
                    { value: '4', label: 'Beaucoup d\'accord' },
                    { value: '5', label: 'Tout à fait d\'accord' },
                  ].map((option) => (
                    <div key={option.value} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                      <RadioGroupItem value={option.value} id={`option-${option.value}`} />
                      <Label htmlFor={`option-${option.value}`} className="flex-1 cursor-pointer">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                disabled={currentQuestion === 0}
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Précédent
              </Button>
              {currentQuestion === 39 ? (
                <Button onClick={handleSubmit} disabled={loading || reponses.some((r) => r === 0)}>
                  {loading ? 'Analyse en cours...' : 'Terminer le test'}
                  <CheckCircle className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={() => setCurrentQuestion(Math.min(39, currentQuestion + 1))}
                  disabled={reponses[currentQuestion] === 0}
                >
                  Suivant
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================================
// RESULTATS ACADEMIQUES PAGE
// ============================================================================

export function ResultatsAcademiquesPage() {
  const navigate = useNavigate();
  const [scores, setScores] = useState<ScoresAcademiques | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = localStorage.getItem('scores_academiques');
    if (data) {
      setScores(JSON.parse(data) as ScoresAcademiques);
    } else {
      // Pas de données : on n'affiche pas un écran blanc
      setScores(null);
    }
    setLoading(false);
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <p className="text-muted-foreground">Chargement des résultats...</p>
      </div>
    );
  }

  if (!scores) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center px-4">
        <Card className="max-w-lg w-full">
          <CardHeader>
            <CardTitle className="text-lg">Aucune donnée académique trouvée</CardTitle>
            <CardDescription>
              Entrez vos notes pour générer les résultats académiques.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <Button onClick={() => navigate('/notes')}>Aller à la saisie des notes</Button>
              <Button variant="outline" onClick={() => navigate('/dashboard')}>
                Retour au tableau de bord
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const chartData = scores.top_filieres.map((f: Filiere) => ({
    name: f.nom.substring(0, 20) + '...',
    score: f.score,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold">Résultats Académiques</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>
            <Home className="h-4 w-4 mr-2" />
            Tableau de bord
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-6 w-6 text-blue-600" />
              Vos Filières Recommandées
            </CardTitle>
            <CardDescription>
              Basé sur l'analyse de vos notes de la 3ème à la Terminale
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {scores.top_filieres.map((filiere: Filiere, index: number) => (
                  <Card key={index} className="border-2">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant={index === 0 ? 'default' : 'secondary'}>
                              #{index + 1}
                            </Badge>
                            <h3 className="font-semibold text-sm">{filiere.nom}</h3>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">{filiere.score}%</div>
                        </div>
                      </div>
                      <Progress value={filiere.score} className="h-2" />
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="score" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="flex justify-center">
              <Button onClick={() => navigate('/questionnaire')} size="lg">
                Continuer vers le Test Professionnel
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================================
// RESULTATS PROFESSIONNELS PAGE
// ============================================================================

export function ResultatsProfessionnelsPage() {
  const navigate = useNavigate();
  const [scores, setScores] = useState<ScoresProfessionnels | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = localStorage.getItem('scores_professionnels');
    if (data) {
      setScores(JSON.parse(data) as ScoresProfessionnels);
    } else {
      setScores(null);
    }
    setLoading(false);
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <p className="text-muted-foreground">Chargement des résultats...</p>
      </div>
    );
  }

  if (!scores) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center px-4">
        <Card className="max-w-lg w-full">
          <CardHeader>
            <CardTitle className="text-lg">Aucun résultat professionnel trouvé</CardTitle>
            <CardDescription>
              Passez le questionnaire pour générer vos résultats RIASEC.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <Button onClick={() => navigate('/questionnaire')}>Faire le questionnaire</Button>
              <Button variant="outline" onClick={() => navigate('/dashboard')}>
                Retour au tableau de bord
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const radarData = Object.entries(scores.scores_riasec).map(([type, score]) => ({
    type,
    score,
  }));

  const typeLabels: { [key: string]: string } = {
    R: 'Réaliste',
    I: 'Investigateur',
    A: 'Artistique',
    S: 'Social',
    E: 'Entreprenant',
    C: 'Conventionnel',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Briefcase className="h-8 w-8 text-purple-600" />
            <h1 className="text-2xl font-bold">Résultats Professionnels</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>
            <Home className="h-4 w-4 mr-2" />
            Tableau de bord
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-6 w-6 text-purple-600" />
              Votre Profil RIASEC
            </CardTitle>
            <CardDescription>
              Type dominant : <Badge variant="default" className="ml-2">{typeLabels[scores.type_dominant]}</Badge>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="type" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar name="Score" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                    <RechartsTooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                {Object.entries(scores.scores_riasec).map(([type, score]: [string, number]) => (
                  <div key={type}>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium">{typeLabels[type]}</span>
                      <span className="text-purple-600 font-semibold">{score}%</span>
                    </div>
                    <Progress value={score} className="h-2" />
                  </div>
                ))}
              </div>
            </div>

            <Separator className="my-6" />

            <div>
              <h3 className="font-semibold text-lg mb-4">Métiers Recommandés</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {scores.metiers_recommandes.slice(0, 6).map((metier: Metier, index: number) => (
                  <Card key={index} className="border">
                    <CardContent className="p-4">
                      <h4 className="font-semibold mb-2">{metier.nom}</h4>
                      <p className="text-sm text-gray-600">{metier.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Separator className="my-6" />

            <div className="flex justify-center">
              <Button
                onClick={() => navigate('/recommandations')}
                size="lg"
              >
                Voir Mes Recommandations Finales
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================================
// RECOMMANDATIONS PAGE
// ============================================================================

export function RecommandationsPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Trophy className="h-8 w-8 text-green-600" />
            <h1 className="text-2xl font-bold">Recommandations Finales</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>
            <Home className="h-4 w-4 mr-2" />
            Tableau de bord
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Card>
          <CardHeader>
            <CardTitle>Recommandations</CardTitle>
            <CardDescription>Vos recommandations personnalisées</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground">
              Fonctionnalité en cours de développement
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================================
// DASHBOARD PAGE
// ============================================================================

export function DashboardPage() {
  const navigate = useNavigate();

  const handleLogout = () => {
    authAPI.logout();
    toast.success('Déconnexion réussie');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold">Tableau de Bord</h1>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Déconnexion
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Bienvenue sur OrientaMada</h2>
          <p className="text-gray-600">Suivez votre parcours d'orientation en 3 étapes simples</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/notes')}>
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <GraduationCap className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle>1. Analyse Académique</CardTitle>
              <CardDescription>Entrez vos notes scolaires pour une analyse IA</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Commencer</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/questionnaire')}>
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Briefcase className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle>2. Test Professionnel</CardTitle>
              <CardDescription>Questionnaire RIASEC de 40 questions</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" variant="outline">
                Commencer
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/recommandations')}>
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Trophy className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>3. Recommandations</CardTitle>
              <CardDescription>Découvrez vos filières et métiers idéaux</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" variant="outline">
                Voir Résultats
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Mes Résultats</CardTitle>
            <CardDescription>Historique de vos analyses d'orientation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>Aucun résultat pour le moment</p>
              <p className="text-sm">Commencez votre analyse pour voir vos résultats ici</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export { QuestionnairePage as default };
