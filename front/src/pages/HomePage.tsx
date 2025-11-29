import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, Briefcase, TrendingUp, Users, ArrowRight, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">OrientaMada</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/login')}>
              Connexion
            </Button>
            <Button onClick={() => navigate('/register')}>Inscription</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-5xl font-bold text-gray-900 leading-tight">
            Trouvez Votre Voie Académique et Professionnelle
          </h2>
          <p className="text-xl text-gray-600">
            Plateforme d'orientation intelligente pour les élèves malgaches. Découvrez les filières et métiers qui vous correspondent grâce à l'intelligence artificielle.
          </p>
          <div className="flex gap-4 justify-center pt-6">
            <Button size="lg" onClick={() => navigate('/register')} className="gap-2">
              Commencer Maintenant
              <ArrowRight className="h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/login')}>
              Se Connecter
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-center mb-12">Comment ça marche ?</h3>
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="border-2 hover:border-blue-500 transition-all hover:shadow-lg">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <GraduationCap className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle>1. Analyse Académique</CardTitle>
              <CardDescription>
                Entrez vos notes de la 3e à la Terminale. Notre IA analyse vos performances pour prédire les filières adaptées.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-purple-500 transition-all hover:shadow-lg">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Briefcase className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle>2. Test Professionnel</CardTitle>
              <CardDescription>
                Répondez à un questionnaire RIASEC de 40 questions pour identifier votre profil professionnel et les métiers compatibles.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-green-500 transition-all hover:shadow-lg">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>3. Recommandations</CardTitle>
              <CardDescription>
                Recevez vos top 5 filières et métiers recommandés avec des scores personnalisés et des explications détaillées.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">Pourquoi OrientaMada ?</h3>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="flex gap-4">
              <CheckCircle className="h-6 w-6 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg mb-2">Intelligence Artificielle Avancée</h4>
                <p className="text-blue-100">
                  Modèle IA entraîné sur 15 000 profils d'élèves malgaches pour des prédictions précises.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <CheckCircle className="h-6 w-6 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg mb-2">Test RIASEC Complet</h4>
                <p className="text-blue-100">
                  Questionnaire professionnel validé scientifiquement pour identifier votre personnalité.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <CheckCircle className="h-6 w-6 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg mb-2">Approche Holistique</h4>
                <p className="text-blue-100">
                  Combine performances académiques (60%) et profil professionnel (40%) pour une orientation optimale.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <CheckCircle className="h-6 w-6 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg mb-2">Adapté à Madagascar</h4>
                <p className="text-blue-100">
                  Filières et métiers correspondant au système éducatif et au marché du travail malgache.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-blue-600 mb-2">15,000+</div>
            <div className="text-gray-600">Profils Analysés</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-purple-600 mb-2">6</div>
            <div className="text-gray-600">Filières Universitaires</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-green-600 mb-2">40+</div>
            <div className="text-gray-600">Métiers Référencés</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-orange-600 mb-2">95%</div>
            <div className="text-gray-600">Précision IA</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-2">
          <CardContent className="p-12 text-center">
            <Users className="h-16 w-16 text-blue-600 mx-auto mb-6" />
            <h3 className="text-3xl font-bold mb-4">Prêt à Découvrir Votre Avenir ?</h3>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Rejoignez des milliers d'élèves qui ont trouvé leur voie grâce à OrientaMada.
            </p>
            <Button size="lg" onClick={() => navigate('/register')} className="gap-2">
              Commencer Mon Orientation
              <ArrowRight className="h-5 w-5" />
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2025 OrientaMada. Plateforme d'orientation académique et professionnelle pour Madagascar.</p>
        </div>
      </footer>
    </div>
  );
}