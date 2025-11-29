import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { classesAPI, elevesAPI, notesAPI, type Classe, type Eleve } from '@/services/api';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';

interface NotesRecord {
  [key: string]: {
    [key: string]: number;
  };
}

export default function NotesManagement() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Classe[]>([]);
  const [selectedClasse, setSelectedClasse] = useState<string>('');
  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [trimestre, setTrimestre] = useState<'1' | '2' | '3'>('1');
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState<NotesRecord>({});
  const [anneeScolaire, setAnneeScolaire] = useState<string>('');

  const matieres = [
    { code: 'math', nom: 'Mathématiques', coef: 4 },
    { code: 'pc', nom: 'Physique-Chimie', coef: 3 },
    { code: 'svt', nom: 'SVT', coef: 3 },
    { code: 'fr', nom: 'Français', coef: 4 },
    { code: 'mg', nom: 'Malgache', coef: 3 },
    { code: 'ang', nom: 'Anglais', coef: 2 },
    { code: 'hg', nom: 'Histoire-Géo', coef: 2 },
    { code: 'info', nom: 'Informatique', coef: 2 },
    { code: 'eps', nom: 'EPS', coef: 1 },
  ];

  useEffect(() => {
    // Default year range
    const currentYear = new Date().getFullYear();
    setAnneeScolaire(`${currentYear}-${currentYear + 1}`);
  }, []);

  useEffect(() => {
    if (anneeScolaire) {
      loadClasses();
      setSelectedClasse('');
      setEleves([]);
      setNotes({});
    }
  }, [anneeScolaire]);

  useEffect(() => {
    if (selectedClasse) {
      loadEleves();
    }
  }, [selectedClasse]);

  const loadClasses = async () => {
    try {
      const data = await classesAPI.getAll(anneeScolaire);
      setClasses(data);
    } catch (err) {
      toast.error('Erreur lors du chargement des classes');
    }
  };

  const loadEleves = async () => {
    try {
      const data = await elevesAPI.getByClasse(parseInt(selectedClasse));
      setEleves(data);
      
      // Initialize notes object
      const initialNotes: NotesRecord = {};
      data.forEach((eleve: Eleve) => {
        initialNotes[eleve.id] = {};
        matieres.forEach((matiere) => {
          initialNotes[eleve.id][matiere.code] = 0;
        });
      });
      setNotes(initialNotes);
    } catch (err) {
      toast.error('Erreur lors du chargement des élèves');
    }
  };

  const handleNoteChange = (eleveId: number, matiere: string, value: string) => {
    const noteValue = parseFloat(value) || 0;
    if (noteValue >= 0 && noteValue <= 20) {
      setNotes(prev => ({
        ...prev,
        [eleveId]: {
          ...prev[eleveId],
          [matiere]: noteValue
        }
      }));
    }
  };

  const calculateMoyenne = (eleveId: number) => {
    const eleveNotes = notes[eleveId];
    if (!eleveNotes) return 0;

    let totalPoints = 0;
    let totalCoef = 0;

    matieres.forEach((matiere) => {
      const note = eleveNotes[matiere.code] || 0;
      totalPoints += note * matiere.coef;
      totalCoef += matiere.coef;
    });

    return totalCoef > 0 ? (totalPoints / totalCoef).toFixed(2) : '0.00';
  };

  const handleSaveNotes = async () => {
    if (!selectedClasse) {
      toast.error('Veuillez sélectionner une classe');
      return;
    }

    setLoading(true);
    try {
      const notesData = Object.entries(notes).map(([eleveId, matiereNotes]) => ({
        eleve: parseInt(eleveId),
        classe: parseInt(selectedClasse),
        trimestre: parseInt(trimestre),
        ...matiereNotes,
        moyenne_generale: parseFloat(calculateMoyenne(parseInt(eleveId)))
      }));

      await notesAPI.bulkCreate(notesData);
      toast.success('Notes enregistrées avec succès');
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Erreur lors de l\'enregistrement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 mb-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <Button
                  variant="default"
                  className="bg-blue-500 text-white border border-transparent hover:bg-white hover:text-blue-600 hover:border-white"
                  onClick={() => navigate('/admin/dashboard')}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold">Saisie des Notes</h1>
                  <p className="text-sm sm:text-base opacity-90">
                    Saisie groupée par classe et trimestre
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button 
                  variant="outline" 
                  className="text-white border-white/60 hover:bg-white/10"
                  onClick={() => navigate('/admin/notes/view')}
                >
                  Consulter les notes
                </Button>
                <Button 
                  className="bg-white text-blue-700 hover:bg-white/90"
                  onClick={handleSaveNotes} 
                  disabled={loading || !selectedClasse}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Enregistrement...' : 'Enregistrer'}
                </Button>
              </div>
            </div>
          </div>

        {/* Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Sélection</CardTitle>
            <CardDescription>Choisissez la classe et le trimestre</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="annee_scolaire">Année scolaire</Label>
                <Input
                  id="annee_scolaire"
                  placeholder="2024-2025"
                  value={anneeScolaire}
                  onChange={(e) => setAnneeScolaire(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="classe_select">Classe</Label>
                <Select value={selectedClasse} onValueChange={setSelectedClasse}>
                  <SelectTrigger id="classe_select">
                    <SelectValue placeholder="Sélectionner une classe" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((classe) => (
                      <SelectItem key={classe.id} value={classe.id.toString()}>
                        {classe.nom} ({classe.effectif_actuel} élèves)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="trimestre_select">Trimestre</Label>
                <Select value={trimestre} onValueChange={(v: '1' | '2' | '3') => setTrimestre(v)}>
                  <SelectTrigger id="trimestre_select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1er Trimestre</SelectItem>
                    <SelectItem value="2">2ème Trimestre</SelectItem>
                    <SelectItem value="3">3ème Trimestre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes Table */}
        {selectedClasse && eleves.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Saisie des notes</CardTitle>
              <CardDescription>
                {eleves.length} élève(s) - Trimestre {trimestre}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[200px] sticky left-0 bg-white z-10">
                        Élève
                      </TableHead>
                      {matieres.map((matiere) => (
                        <TableHead key={matiere.code} className="text-center">
                          <div>{matiere.nom}</div>
                          <div className="text-xs text-muted-foreground">Coef {matiere.coef}</div>
                        </TableHead>
                      ))}
                      <TableHead className="text-center font-bold">Moyenne</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {eleves.map((eleve) => (
                      <TableRow key={eleve.id}>
                        <TableCell className="font-medium sticky left-0 bg-white">
                          <div>{eleve.nom}</div>
                          <div className="text-sm text-muted-foreground">{eleve.prenom}</div>
                        </TableCell>
                        {matieres.map((matiere) => (
                          <TableCell key={matiere.code} className="p-2">
                            <Input
                              type="number"
                              min="0"
                              max="20"
                              step="0.5"
                              value={notes[eleve.id]?.[matiere.code] || ''}
                              onChange={(e) => handleNoteChange(eleve.id, matiere.code, e.target.value)}
                              className="w-20 text-center"
                            />
                          </TableCell>
                        ))}
                        <TableCell className="text-center font-bold text-lg">
                          {calculateMoyenne(eleve.id)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ) : selectedClasse ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">Aucun élève dans cette classe</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">Sélectionnez une classe pour commencer</p>
            </CardContent>
          </Card>
        )}
        </div>
      </div>
    </AdminLayout>
  );
}
