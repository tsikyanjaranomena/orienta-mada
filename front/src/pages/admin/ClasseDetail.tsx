import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { classesAPI, elevesAPI, type Classe, type Eleve } from '@/services/api';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';

export default function ClasseDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [classe, setClasse] = useState<Classe | null>(null);
  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [classeData, elevesData] = await Promise.all([
        classesAPI.getById(parseInt(id)),
        elevesAPI.getByClasse(parseInt(id))
      ]);
      setClasse(classeData);
      setEleves(Array.isArray(elevesData) ? elevesData : []);
    } catch (err) {
      toast.error('Erreur lors du chargement de la classe');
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

  if (!classe) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-semibold">Classe introuvable</p>
            <Button className="mt-4" onClick={() => navigate('/admin/classes')}>
              Retour aux classes
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <Button
                variant="default"
                className="bg-blue-500 text-white border border-transparent hover:bg-white hover:text-blue-600 hover:border-white"
                onClick={() => navigate('/admin/classes')}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">{classe.nom}</h1>
                <p className="text-sm sm:text-base opacity-90">
                  {classe.niveau.toUpperCase()} — {classe.annee_scolaire}
                </p>
              </div>
            </div>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Effectif</CardTitle>
              <CardDescription>État des places</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{classe.effectif_actuel}/{classe.effectif_max}</p>
              <p className="text-sm text-muted-foreground">Places disponibles : {classe.places_disponibles}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Statut</CardTitle>
              <CardDescription>Classe active</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant={classe.actif ? 'default' : 'secondary'}>
                {classe.actif ? 'Active' : 'Inactive'}
              </Badge>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Année scolaire</CardTitle>
              <CardDescription>Période</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-semibold">{classe.annee_scolaire}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Élèves</CardTitle>
            <CardDescription>{eleves.length} élève(s)</CardDescription>
          </CardHeader>
          <CardContent>
            {eleves.length === 0 ? (
              <p className="text-muted-foreground text-center py-6">Aucun élève dans cette classe.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Matricule</TableHead>
                      <TableHead>Nom & Prénom</TableHead>
                      <TableHead>Genre</TableHead>
                      <TableHead>Email</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {eleves.map((eleve) => (
                      <TableRow key={eleve.id}>
                        <TableCell className="font-medium">{eleve.matricule}</TableCell>
                        <TableCell>{eleve.nom} {eleve.prenom}</TableCell>
                        <TableCell>{eleve.genre === 'M' ? 'Masculin' : 'Féminin'}</TableCell>
                        <TableCell>{eleve.email}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
