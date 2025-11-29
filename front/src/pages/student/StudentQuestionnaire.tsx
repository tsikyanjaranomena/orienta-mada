import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { questionnaireAPI } from '@/services/api';
import { ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Question {
  id: number;
  question: string;
  type: string;
}

export default function StudentQuestionnaire() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reponses, setReponses] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadQuestionnaire();
  }, []);

  const loadQuestionnaire = async () => {
    try {
      const data = await questionnaireAPI.getQuestionnaire();
      setQuestions(data.questions);
      setReponses(new Array(data.questions.length).fill(0));
    } catch (err) {
      toast.error('Erreur lors du chargement du questionnaire');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReponse = (value: string) => {
    const newReponses = [...reponses];
    newReponses[currentIndex] = parseInt(value);
    setReponses(newReponses);
  };

  const handleNext = () => {
    if (reponses[currentIndex] === 0) {
      toast.error('Veuillez répondre à la question');
      return;
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = async () => {
    if (reponses.some(r => r === 0)) {
      toast.error('Veuillez répondre à toutes les questions');
      return;
    }

    setSubmitting(true);
    try {
      await questionnaireAPI.submitReponses(reponses);
      toast.success('Test RIASEC terminé avec succès !');
      navigate('/student/dashboard');
    } catch (err) {
      toast.error('Erreur lors de la soumission');
      console.error(err);
    } finally {
      setSubmitting(false);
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

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/student/dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">Test RIASEC</h1>
              <p className="text-sm text-muted-foreground">
                Question {currentIndex + 1} sur {questions.length}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Progress value={progress} className="h-2" />
          <p className="text-sm text-muted-foreground mt-2 text-center">
            {Math.round(progress)}% complété
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              {currentQuestion?.question}
            </CardTitle>
            <CardDescription>
              Évaluez votre niveau d'intérêt pour cette activité
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={reponses[currentIndex]?.toString() || ''}
              onValueChange={handleReponse}
            >
              <div className="space-y-3">
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="1" id="r1" />
                  <Label htmlFor="r1" className="flex-1 cursor-pointer">
                    Pas du tout intéressé
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="2" id="r2" />
                  <Label htmlFor="r2" className="flex-1 cursor-pointer">
                    Peu intéressé
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="3" id="r3" />
                  <Label htmlFor="r3" className="flex-1 cursor-pointer">
                    Moyennement intéressé
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="4" id="r4" />
                  <Label htmlFor="r4" className="flex-1 cursor-pointer">
                    Intéressé
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="5" id="r5" />
                  <Label htmlFor="r5" className="flex-1 cursor-pointer">
                    Très intéressé
                  </Label>
                </div>
              </div>
            </RadioGroup>

            <div className="flex justify-between mt-6">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentIndex === 0}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Précédent
              </Button>

              {isLastQuestion ? (
                <Button onClick={handleSubmit} disabled={submitting}>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  {submitting ? 'Envoi...' : 'Terminer'}
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  Suivant
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}