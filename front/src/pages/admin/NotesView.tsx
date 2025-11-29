import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { classesAPI, notesAPI, elevesAPI, type Classe, type NotesTrimestre } from '@/services/api';
import { ArrowLeft, FileText } from 'lucide-react';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';

export default function NotesView() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Classe[]>([]);
  const [selectedClasse, setSelectedClasse] = useState<string>('');
  const [trimestre, setTrimestre] = useState<string>('all');
  const [selectedEleve, setSelectedEleve] = useState<string>('all');
  const [notes, setNotes] = useState<NotesTrimestre[]>([]);
  const [loading, setLoading] = useState(false);
  const [anneeScolaire, setAnneeScolaire] = useState<string>('');
  const [eleves, setEleves] = useState<{ id: number; nom: string; prenom: string; classe: number }[]>([]);

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    setAnneeScolaire(`${currentYear}-${currentYear + 1}`);
  }, []);

  useEffect(() => {
    if (anneeScolaire) {
      loadClasses();
      setSelectedClasse('');
      setNotes([]);
    }
  }, [anneeScolaire]);

  useEffect(() => {
    if (selectedClasse) {
      loadNotes();
      loadEleves();
    } else {
      setNotes([]);
      setEleves([]);
    }
  }, [selectedClasse, trimestre, selectedEleve]);

  const loadClasses = async () => {
    try {
      const data = await classesAPI.getAll(anneeScolaire);
      setClasses(data);
    } catch (err) {
      toast.error('Erreur lors du chargement des classes');
    }
  };

  const loadNotes = async () => {
    if (!selectedClasse) return;
    setLoading(true);
    try {
      const data = await notesAPI.getByClasse(
        parseInt(selectedClasse),
        trimestre !== 'all' ? parseInt(trimestre) : undefined,
        selectedEleve !== 'all' ? parseInt(selectedEleve) : undefined
      );
      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error('Erreur lors du chargement des notes');
    } finally {
      setLoading(false);
    }
  };

  const loadEleves = async () => {
    try {
      const data = await elevesAPI.getByClasse(parseInt(selectedClasse));
      setEleves(
        Array.isArray(data)
          ? data.map((e) => ({ id: e.id, nom: e.nom, prenom: e.prenom, classe: e.classe }))
          : []
      );
    } catch (err) {
      toast.error('Erreur lors du chargement des élèves');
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
                  <h1 className="text-2xl sm:text-3xl font-bold">Notes par classe</h1>
                  <p className="text-sm sm:text-base opacity-90">Consulter les notes déjà saisies</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                className="text-white border-white/60 hover:bg-white/10"
                onClick={() => navigate('/admin/notes')}
              >
                <FileText className="h-4 w-4 mr-2" />
                Saisie des notes
              </Button>
            </div>
          </div>

      <main className="space-y-6">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filtres</CardTitle>
            <CardDescription>Sélectionnez une classe et un trimestre</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="annee_scolaire_view">Année scolaire</label>
                <Input
                  id="annee_scolaire_view"
                  placeholder="2024-2025"
                  value={anneeScolaire}
                  onChange={(e) => setAnneeScolaire(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="classe_view">Classe</label>
                <Select value={selectedClasse} onValueChange={(value) => { setSelectedClasse(value); setSelectedEleve('all'); }}>
                  <SelectTrigger id="classe_view">
                    <SelectValue placeholder="Sélectionner une classe" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((classe) => (
                      <SelectItem key={classe.id} value={classe.id.toString()}>
                        {classe.nom} ({classe.niveau})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="trimestre_view">Trimestre</label>
                <Select value={trimestre} onValueChange={setTrimestre}>
                  <SelectTrigger id="trimestre_view">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="1">1er Trimestre</SelectItem>
                    <SelectItem value="2">2ème Trimestre</SelectItem>
                    <SelectItem value="3">3ème Trimestre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="eleve_view">Élève</label>
                <Select value={selectedEleve} onValueChange={setSelectedEleve}>
                  <SelectTrigger id="eleve_view">
                    <SelectValue placeholder="Tous les élèves" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    {eleves.map((e) => (
                      <SelectItem key={e.id} value={e.id.toString()}>
                        {e.nom} {e.prenom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notes enregistrées</CardTitle>
            <CardDescription>
              {selectedClasse ? `${notes.length} enregistrement(s)` : 'Sélectionnez une classe pour afficher les notes'}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 text-center text-muted-foreground">Chargement...</div>
            ) : notes.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">Aucune note trouvée</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Classe</TableHead>
                      <TableHead>Élève</TableHead>
                      <TableHead>Trimestre</TableHead>
                      <TableHead>Année</TableHead>
                      <TableHead>Math</TableHead>
                      <TableHead>PC</TableHead>
                      <TableHead>SVT</TableHead>
                      <TableHead>FR</TableHead>
                      <TableHead>MG</TableHead>
                      <TableHead>ANG</TableHead>
                      <TableHead>HG</TableHead>
                      <TableHead>INFO</TableHead>
                      <TableHead>EPS</TableHead>
                      <TableHead>Moyenne</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {notes.map((note) => (
                      <TableRow key={note.id}>
                        <TableCell className="font-medium">
                          {note.classe_nom || note.classe}
                        </TableCell>
                        <TableCell className="font-medium">
                          {note.eleve_nom || note.eleve}
                        </TableCell>
                        <TableCell>{note.trimestre}</TableCell>
                        <TableCell>{note.annee_scolaire}</TableCell>
                        <TableCell>{note.math}</TableCell>
                        <TableCell>{note.pc}</TableCell>
                        <TableCell>{note.svt}</TableCell>
                        <TableCell>{note.fr}</TableCell>
                        <TableCell>{note.mg}</TableCell>
                        <TableCell>{note.ang}</TableCell>
                        <TableCell>{note.hg}</TableCell>
                        <TableCell>{note.info}</TableCell>
                        <TableCell>{note.eps}</TableCell>
                        <TableCell className="font-semibold">{note.moyenne_generale}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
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
