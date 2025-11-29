import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { elevesAPI, classesAPI, orientationAPI, type Eleve, type Classe } from '@/services/api';
import { Plus, ArrowLeft, Search, Play, CheckCircle, FileSearch, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import NotFound from '../NotFound';
import AdminLayout from '@/components/layouts/AdminLayout';

export default function ElevesManagement() {
  const navigate = useNavigate();
  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [credentials, setCredentials] = useState({ username: '', password: '', matricule: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClasse, setFilterClasse] = useState<string>('all');
  const [predicting, setPredicting] = useState<number | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);
  const [anneeScolaire, setAnneeScolaire] = useState<string>('');
  
  const [formData, setFormData] = useState({
    matricule: '',
    nom: '',
    prenom: '',
    genre: 'M' as 'M' | 'F',
    date_naissance: '',
    lieu_naissance: '',
    email: '',
    telephone: '',
    adresse: '',
    classe: '',
    nom_pere: '',
    nom_mere: '',
    contact_urgence: '',
  });

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    setAnneeScolaire(`${currentYear}-${currentYear + 1}`);
  }, []);

  useEffect(() => {
    if (anneeScolaire) {
      loadData();
      setFilterClasse('all');
      setFormData((prev) => ({ ...prev, classe: '' }));
    }
  }, [anneeScolaire]);

  const loadData = async () => {
    try {
      const [elevesData, classesData] = await Promise.all([
        elevesAPI.getAll(),
        classesAPI.getAll(anneeScolaire)
      ]);
      setEleves(Array.isArray(elevesData) ? elevesData : []);
      setClasses(Array.isArray(classesData) ? classesData : []);
    } catch (err) {
      const resp = (err as any)?.response;
      if (resp?.status === 401 || resp?.status === 403) {
        setUnauthorized(true);
        return;
      }
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await elevesAPI.register({
        ...formData,
        classe: parseInt(formData.classe)
      });
      
      setCredentials({
        username: response.username,
        password: response.password,
        matricule: response.matricule
      });
      
      toast.success('Élève inscrit avec succès');
      setShowDialog(false);
      setShowCredentials(true);
      loadData();
      resetForm();
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Erreur lors de l\'inscription');
    }
  };

  const handleLaunchPrediction = async (eleveId: number) => {
    setPredicting(eleveId);
    try {
      await orientationAPI.predictManual(eleveId);
      toast.success('Prédiction IA lancée avec succès');
      loadData();
      navigate(`/admin/orientation/${eleveId}`);
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Erreur lors de la prédiction');
    } finally {
      setPredicting(null);
    }
  };

  const resetForm = () => {
    setFormData({
      matricule: '',
      nom: '',
      prenom: '',
      genre: 'M',
      date_naissance: '',
      lieu_naissance: '',
      email: '',
      telephone: '',
      adresse: '',
      classe: '',
      nom_pere: '',
      nom_mere: '',
      contact_urgence: '',
    });
  };

  const handleChangeClasse = async (eleveId: number, newClasseId: number) => {
    try {
      await elevesAPI.changeClasse(eleveId, newClasseId);
      toast.success('Classe mise à jour');
      loadData();
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Erreur lors du changement de classe');
    }
  };

  const filteredEleves = eleves.filter(eleve => {
    const matchesSearch = 
      eleve.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eleve.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eleve.matricule.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesClasse = filterClasse === 'all' || eleve.classe.toString() === filterClasse;
    
    return matchesSearch && matchesClasse;
  });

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

  if (unauthorized) {
    return <NotFound />; // évite un écran blanc si l'admin n'est pas connecté/autorisé
  }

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
                  <h1 className="text-2xl sm:text-3xl font-bold">Gestion des Élèves</h1>
                  <p className="text-sm sm:text-base opacity-90">
                    {eleves.length} élève(s) inscrit(s)
                  </p>
                </div>
              </div>
              <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-white text-blue-700 hover:bg-white/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvel Élève
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Inscrire un nouvel élève</DialogTitle>
                    <DialogDescription>
                      Un nom d'utilisateur et mot de passe seront générés automatiquement
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit}>
                    <div className="space-y-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="matricule">Matricule *</Label>
                          <Input
                            id="matricule"
                            value={formData.matricule}
                            onChange={(e) => setFormData({ ...formData, matricule: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="classe">Classe *</Label>
                          <Select
                            value={formData.classe}
                            onValueChange={(value) => setFormData({ ...formData, classe: value })}
                            required
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner une classe" />
                            </SelectTrigger>
                            <SelectContent>
                              {classes.map((classe) => (
                                <SelectItem key={classe.id} value={classe.id.toString()}>
                                  {classe.nom} ({classe.places_disponibles} places)
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="nom">Nom *</Label>
                          <Input
                            id="nom"
                            value={formData.nom}
                            onChange={(e) => setFormData({ ...formData, nom: e.target.value.toUpperCase() })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="prenom">Prénom *</Label>
                          <Input
                            id="prenom"
                            value={formData.prenom}
                            onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="genre">Genre *</Label>
                          <Select
                            value={formData.genre}
                            onValueChange={(value: 'M' | 'F') => setFormData({ ...formData, genre: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="M">Masculin</SelectItem>
                              <SelectItem value="F">Féminin</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="date_naissance">Date de naissance *</Label>
                          <Input
                            id="date_naissance"
                            type="date"
                            value={formData.date_naissance}
                            onChange={(e) => setFormData({ ...formData, date_naissance: e.target.value })}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lieu_naissance">Lieu de naissance *</Label>
                        <Input
                          id="lieu_naissance"
                          value={formData.lieu_naissance}
                          onChange={(e) => setFormData({ ...formData, lieu_naissance: e.target.value })}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="telephone">Téléphone</Label>
                          <Input
                            id="telephone"
                            value={formData.telephone}
                            onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="adresse">Adresse</Label>
                        <Input
                          id="adresse"
                          value={formData.adresse}
                          onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="nom_pere">Nom du père</Label>
                          <Input
                            id="nom_pere"
                            value={formData.nom_pere}
                            onChange={(e) => setFormData({ ...formData, nom_pere: e.target.value })}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="nom_mere">Nom de la mère</Label>
                          <Input
                            id="nom_mere"
                            value={formData.nom_mere}
                            onChange={(e) => setFormData({ ...formData, nom_mere: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="contact_urgence">Contact d'urgence</Label>
                        <Input
                          id="contact_urgence"
                          value={formData.contact_urgence}
                          onChange={(e) => setFormData({ ...formData, contact_urgence: e.target.value })}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                        Annuler
                      </Button>
                      <Button type="submit">Inscrire</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

      {/* Credentials Dialog */}
      <Dialog open={showCredentials} onOpenChange={setShowCredentials}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Identifiants de l'élève</DialogTitle>
            <DialogDescription>
              Communiquez ces identifiants à l'élève
            </DialogDescription>
          </DialogHeader>
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2 mt-2">
                <div>
                  <strong>Matricule:</strong> {credentials.matricule}
                </div>
                <div>
                  <strong>Nom d'utilisateur:</strong> {credentials.username}
                </div>
                <div>
                  <strong>Mot de passe:</strong> {credentials.password}
                </div>
              </div>
            </AlertDescription>
          </Alert>
          <DialogFooter>
            <Button onClick={() => setShowCredentials(false)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Main Content */}
        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="space-y-2">
                <Label>Année scolaire</Label>
                <Input
                  placeholder="2024-2025"
                  value={anneeScolaire}
                  onChange={(e) => setAnneeScolaire(e.target.value)}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Recherche</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par nom, prénom ou matricule..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Filtrer par classe</Label>
                <Select value={filterClasse} onValueChange={setFilterClasse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filtrer par classe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les classes</SelectItem>
                    {classes.map((classe) => (
                      <SelectItem key={classe.id} value={classe.id.toString()}>
                        {classe.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Eleves Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des élèves</CardTitle>
            <CardDescription>
              {filteredEleves.length} élève(s) trouvé(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Matricule</TableHead>
                  <TableHead>Nom & Prénom</TableHead>
                  <TableHead>Classe</TableHead>
                  <TableHead>Changer de classe</TableHead>
                  <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEleves.length > 0 ? (
                  filteredEleves.map((eleve) => (
                    <TableRow key={eleve.id}>
                      <TableCell className="font-medium">{eleve.matricule}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{eleve.nom}</div>
                          <div className="text-sm text-muted-foreground">{eleve.prenom}</div>
                        </div>
                      </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {classes.find(c => c.id === eleve.classe)?.nom || 'N/A'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={eleve.classe ? eleve.classe.toString() : undefined}
                        onValueChange={(value) => handleChangeClasse(eleve.id, parseInt(value))}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          {classes.map((classe) => (
                            <SelectItem key={classe.id} value={classe.id.toString()}>
                              {classe.nom} ({classe.niveau})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Badge variant={eleve.notes_completes ? 'default' : 'secondary'} className="text-xs">
                          Notes: {eleve.notes_completes ? 'OK' : 'Incomplet'}
                          </Badge>
                          <Badge variant={eleve.test_riasec_termine ? 'default' : 'secondary'} className="text-xs ml-1">
                            RIASEC: {eleve.test_riasec_termine ? 'OK' : 'À faire'}
                          </Badge>
                          <Badge variant={eleve.prediction_disponible ? 'default' : 'secondary'} className="text-xs ml-1">
                            IA: {eleve.prediction_disponible ? 'OK' : 'Attente'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleLaunchPrediction(eleve.id)}
                          disabled={predicting === eleve.id || !eleve.notes_completes}
                          title={!eleve.notes_completes ? 'Notes incomplètes' : 'Lancer la prédiction IA'}
                        >
                          <Play className="h-4 w-4 mr-1" />
                          {predicting === eleve.id ? 'Prédiction...' : 'Prédire'}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="ml-2"
                          onClick={() => navigate(`/admin/orientation/simulation/${eleve.id}`)}
                          title="Simuler un parcours cible"
                        >
                          <Wand2 className="h-4 w-4 mr-1" />
                          Simuler
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-2"
                          onClick={() => navigate(`/admin/orientation/${eleve.id}`)}
                          title="Voir résultat IA"
                        >
                          <FileSearch className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      Aucun élève trouvé
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  </AdminLayout>
  );
}
