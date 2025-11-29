import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { classesAPI, type Classe } from '@/services/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, ArrowLeft, Users, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';

export default function ClassesManagement() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    niveau: '3e' as '3e' | '2nde' | '1ere' | 'tle',
    annee_scolaire: '',
    effectif_max: 40,
  });

  useEffect(() => {
    loadClasses();
    // Set default school year
    const currentYear = new Date().getFullYear();
    setFormData(prev => ({
      ...prev,
      annee_scolaire: `${currentYear}-${currentYear + 1}`
    }));
  }, []);

  const loadClasses = async () => {
    try {
      const data = await classesAPI.getAll();
      setClasses(data);
    } catch (err) {
      toast.error('Erreur lors du chargement des classes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await classesAPI.create(formData);
      toast.success('Classe créée avec succès');
      setShowDialog(false);
      loadClasses();
      // Reset form
      setFormData({
        nom: '',
        niveau: '3e',
        annee_scolaire: formData.annee_scolaire,
        effectif_max: 40,
      });
    } catch (err) {
      toast.error('Erreur lors de la création de la classe');
    }
  };

  const getNiveauLabel = (niveau: string) => {
    const labels: Record<string, string> = {
      '3e': '3ème',
      '2nde': 'Seconde',
      '1ere': 'Première',
      'tle': 'Terminale'
    };
    return labels[niveau] || niveau;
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
                  <h1 className="text-2xl sm:text-3xl font-bold">Gestion des Classes</h1>
                  <p className="text-sm sm:text-base opacity-90">
                    {classes.length} classe(s) créée(s)
                  </p>
                </div>
              </div>
              <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-white text-blue-700 hover:bg-white/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvelle Classe
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Créer une nouvelle classe</DialogTitle>
                    <DialogDescription>
                      Remplissez les informations de la classe
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit}>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="nom">Nom de la classe *</Label>
                        <Input
                          id="nom"
                          placeholder="Ex: 3ème A"
                          value={formData.nom}
                          onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="niveau">Niveau *</Label>
                        <Select
                          value={formData.niveau}
                          onValueChange={(value: '3e' | '2nde' | '1ere' | 'tle') => setFormData({ ...formData, niveau: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="3e">3ème</SelectItem>
                            <SelectItem value="2nde">Seconde</SelectItem>
                            <SelectItem value="1ere">Première</SelectItem>
                            <SelectItem value="tle">Terminale</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="annee_scolaire">Année scolaire *</Label>
                        <Input
                          id="annee_scolaire"
                          placeholder="Ex: 2024-2025"
                          value={formData.annee_scolaire}
                          onChange={(e) => setFormData({ ...formData, annee_scolaire: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="effectif_max">Effectif maximum *</Label>
                        <Input
                          id="effectif_max"
                          type="number"
                          min="1"
                          max="50"
                          value={formData.effectif_max}
                          onChange={(e) => setFormData({ ...formData, effectif_max: parseInt(e.target.value) })}
                          required
                        />
                        <p className="text-sm text-muted-foreground">
                          Nombre maximum d'élèves (recommandé: 40)
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                        Annuler
                      </Button>
                      <Button type="submit">Créer</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {classes.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {classes.map((classe) => (
                  <Card 
                    key={classe.id}
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => navigate(`/admin/classes/${classe.id}`)}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>{classe.nom}</span>
                        <span className="text-sm font-normal text-muted-foreground">
                          {getNiveauLabel(classe.niveau)}
                        </span>
                      </CardTitle>
                      <CardDescription>{classe.annee_scolaire}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">Effectif</span>
                          </div>
                          <span className="font-semibold">
                            {classe.effectif_actuel}/{classe.effectif_max}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">Places disponibles</span>
                          </div>
                          <span className="font-semibold text-green-600">
                            {classe.places_disponibles}
                          </span>
                        </div>

                        <div className="pt-2">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ 
                                width: `${classe.effectif_max ? (classe.effectif_actuel / classe.effectif_max) * 100 : 0}%` 
                              }}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 text-center">
                            {classe.effectif_max ? ((classe.effectif_actuel / classe.effectif_max) * 100).toFixed(0) : 0}% rempli
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="mt-10">
                <CardHeader>
                  <CardTitle>Liste des classes</CardTitle>
                  <CardDescription>Vue tabulaire des classes existantes</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nom</TableHead>
                        <TableHead>Niveau</TableHead>
                        <TableHead>Année scolaire</TableHead>
                        <TableHead className="text-right">Effectif</TableHead>
                        <TableHead className="text-right">Places dispo.</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {classes.map((classe) => (
                        <TableRow 
                          key={classe.id}
                          className="cursor-pointer"
                          onClick={() => navigate(`/admin/classes/${classe.id}`)}
                        >
                          <TableCell className="font-medium">{classe.nom}</TableCell>
                          <TableCell>{getNiveauLabel(classe.niveau)}</TableCell>
                          <TableCell>{classe.annee_scolaire}</TableCell>
                          <TableCell className="text-right">{classe.effectif_actuel}/{classe.effectif_max}</TableCell>
                          <TableCell className="text-right">{classe.places_disponibles}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune classe créée</h3>
                <p className="text-muted-foreground mb-4">
                  Commencez par créer votre première classe
                </p>
                <Button onClick={() => setShowDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Créer une classe
                </Button>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </AdminLayout>
  );
}
