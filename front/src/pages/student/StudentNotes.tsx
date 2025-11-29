import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { notesAPI, type NotesTrimestre } from '@/services/api';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function StudentNotes() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState<NotesTrimestre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const data = await notesAPI.getByEleve();
      setNotes(data);
    } catch (err) {
      toast.error('Erreur lors du chargement des notes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const matieres = [
    { code: 'math', nom: 'Mathématiques' },
    { code: 'pc', nom: 'Physique-Chimie' },
    { code: 'svt', nom: 'SVT' },
    { code: 'fr', nom: 'Français' },
    { code: 'mg', nom: 'Malgache' },
    { code: 'ang', nom: 'Anglais' },
    { code: 'hg', nom: 'Histoire-Géo' },
    { code: 'info', nom: 'Informatique' },
    { code: 'eps', nom: 'EPS' },
  ];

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/student/dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Mes Notes</h1>
              <p className="text-sm text-muted-foreground">
                Consultation de mes résultats par trimestre
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {notes.length > 0 ? (
          <div className="space-y-6">
            {[1, 2, 3].map((trimestre) => {
              const notesTrimestre = notes.find(n => n.trimestre === trimestre);
              
              return (
                <Card key={trimestre}>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle>Trimestre {trimestre}</CardTitle>
                        <CardDescription>
                          {notesTrimestre ? notesTrimestre.annee_scolaire : 'Pas encore de notes'}
                        </CardDescription>
                      </div>
                      {notesTrimestre && (
                        <div className="text-right">
                          <div className="text-3xl font-bold text-blue-600">
                            {notesTrimestre.moyenne_generale}/20
                          </div>
                          <p className="text-sm text-muted-foreground">Moyenne générale</p>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {notesTrimestre ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Matière</TableHead>
                            <TableHead className="text-right">Note</TableHead>
                            <TableHead className="text-right">Appréciation</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {matieres.map((matiere) => {
                            const note = Number(notesTrimestre[matiere.code as keyof NotesTrimestre]);
                            let appreciation = '';
                            let badgeVariant: 'default' | 'secondary' | 'destructive' = 'default';
                            
                            if (note >= 16) {
                              appreciation = 'Excellent';
                              badgeVariant = 'default';
                            } else if (note >= 14) {
                              appreciation = 'Très bien';
                              badgeVariant = 'default';
                            } else if (note >= 12) {
                              appreciation = 'Bien';
                              badgeVariant = 'default';
                            } else if (note >= 10) {
                              appreciation = 'Assez bien';
                              badgeVariant = 'secondary';
                            } else {
                              appreciation = 'Insuffisant';
                              badgeVariant = 'destructive';
                            }
                            
                            return (
                              <TableRow key={matiere.code}>
                                <TableCell className="font-medium">{matiere.nom}</TableCell>
                                <TableCell className="text-right text-lg font-semibold">
                                  {note.toFixed(2)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <Badge variant={badgeVariant}>{appreciation}</Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>Aucune note pour ce trimestre</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">Aucune note disponible pour le moment</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}