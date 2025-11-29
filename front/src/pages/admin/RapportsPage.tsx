import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { classesAPI, elevesAPI, notesAPI, type Classe } from '@/services/api';
import { ArrowLeft, Download, FileText, Table as TableIcon } from 'lucide-react';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';

export default function RapportsPage() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Classe[]>([]);
  const [selectedClasse, setSelectedClasse] = useState<string>('');
  const [trimestre, setTrimestre] = useState<string>('1');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      const data = await classesAPI.getAll();
      setClasses(data);
    } catch (err) {
      toast.error('Erreur lors du chargement des classes');
    }
  };

  const handleExportExcel = async () => {
    if (!selectedClasse) {
      toast.error('Veuillez sélectionner une classe');
      return;
    }

    setLoading(true);
    try {
      // Call export API endpoint
      toast.success('Export Excel en cours...');
      // TODO: Implement actual export
    } catch (err) {
      toast.error('Erreur lors de l\'export');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!selectedClasse) {
      toast.error('Veuillez sélectionner une classe');
      return;
    }

    setLoading(true);
    try {
      toast.success('Export PDF en cours...');
      // TODO: Implement actual export
    } catch (err) {
      toast.error('Erreur lors de l\'export');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 mb-8 shadow-sm">
            <div className="flex items-center gap-3">
              <Button
                variant="default"
                className="bg-blue-500 text-white border border-transparent hover:bg-white hover:text-blue-600 hover:border-white"
                onClick={() => navigate('/admin/dashboard')}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Rapports & Exports</h1>
                <p className="text-sm sm:text-base opacity-90">
                  Générer des bulletins et statistiques
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TableIcon className="h-5 w-5" />
                Export Excel
              </CardTitle>
              <CardDescription>
                Exporter les notes de la classe au format Excel
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Select value={selectedClasse} onValueChange={setSelectedClasse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une classe" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((classe) => (
                      <SelectItem key={classe.id} value={classe.id.toString()}>
                        {classe.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Select value={trimestre} onValueChange={setTrimestre}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1er Trimestre</SelectItem>
                    <SelectItem value="2">2ème Trimestre</SelectItem>
                    <SelectItem value="3">3ème Trimestre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full" 
                onClick={handleExportExcel}
                disabled={loading || !selectedClasse}
              >
                <Download className="mr-2 h-4 w-4" />
                Télécharger Excel
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Export PDF
              </CardTitle>
              <CardDescription>
                Générer les bulletins de notes en PDF
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Select value={selectedClasse} onValueChange={setSelectedClasse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une classe" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((classe) => (
                      <SelectItem key={classe.id} value={classe.id.toString()}>
                        {classe.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Select value={trimestre} onValueChange={setTrimestre}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1er Trimestre</SelectItem>
                    <SelectItem value="2">2ème Trimestre</SelectItem>
                    <SelectItem value="3">3ème Trimestre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full"
                onClick={handleExportPDF}
                disabled={loading || !selectedClasse}
              >
                <Download className="mr-2 h-4 w-4" />
                Télécharger PDF
              </Button>
            </CardContent>
          </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
