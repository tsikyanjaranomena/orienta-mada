import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import AdminLayout from '@/components/layouts/AdminLayout';
import { orientationAPI } from '@/services/api';
import { ArrowLeft, Wand2 } from 'lucide-react';
import { toast } from 'sonner';

type NoteSuggestion = {
  matiere: string;
  cible: string;
  commentaire: string;
  cible_min?: number | null;
  cible_max?: number | null;
  cible_mid?: number | null;
  note_actuelle?: number | null;
  delta_min?: number | null;
};

type RiasecSuggestion = {
  type: string;
  recommandations: string[];
};

type FiliereSimulation = {
  id: string;
  label: string;
  description: string;
  notes: NoteSuggestion[];
  riasec: RiasecSuggestion[];
  conseils?: string[];
};

const SIMULATIONS: FiliereSimulation[] = [
  {
    id: 'sciences-exactes',
    label: 'Sciences Exactes',
    description: 'Mathématiques, Physique-Chimie, Informatique orientés résolution de problèmes.',
    notes: [
      { matiere: 'Mathématiques', cible: '15–18', commentaire: '' },
      { matiere: 'Physique-Chimie', cible: '14–17', commentaire: '' },
      { matiere: 'Informatique', cible: '13–16', commentaire: '' },
    ],
    riasec: [
      { type: 'Investigateur (I)', recommandations: ['Curiosité scientifique', 'Expérimentation régulière'] },
      { type: 'Réaliste (R)', recommandations: ['Projets pratiques', 'Clubs sciences/robotique'] },
    ],
    conseils: ['Participer à un club maths/robotique', 'Simuler des sujets de concours régionaux'],
  },
  {
    id: 'sciences-experimentales',
    label: 'Sciences Expérimentales',
    description: 'SVT, Physique-Chimie, Math appliquées.',
    notes: [
      { matiere: 'SVT', cible: '14–17', commentaire: '' },
      { matiere: 'Physique-Chimie', cible: '13–16', commentaire: '' },
      { matiere: 'Mathématiques', cible: '12–15', commentaire: '' },
    ],
    riasec: [
      { type: 'Investigateur (I)', recommandations: ['Observation, rigueur scientifique'] },
      { type: 'Réaliste (R)', recommandations: ['Manipulations en labo, projets terrain'] },
    ],
    conseils: ['Faire des comptes-rendus de TP détaillés', 'Stages courts en labo/clinique si possible'],
  },
  {
    id: 'economiques',
    label: 'Sciences Économiques',
    description: 'Économie, SES, Math appliquées, Histoire-Géo.',
    notes: [
      { matiere: 'SES/Éco', cible: '14–17', commentaire: '' },
      { matiere: 'Math appliquées', cible: '13–16', commentaire: '' },
      { matiere: 'Histoire-Géo', cible: '13–16', commentaire: '' },
    ],
    riasec: [
      { type: 'Entreprenant (E)', recommandations: ['Leadership, projets collectifs'] },
      { type: 'Investigateur (I)', recommandations: ['Analyse de données, veille actus'] },
    ],
    conseils: ['Suivre l’actualité économique', 'Exposer oralement des synthèses chaque semaine'],
  },
  {
    id: 'lettres',
    label: 'Lettres & Philosophie',
    description: 'Français, Philosophie, Langues, Culture générale.',
    notes: [
      { matiere: 'Français', cible: '14–17', commentaire: '' },
      { matiere: 'Philosophie', cible: '13–16', commentaire: '' },
      { matiere: 'Langues', cible: '13–16', commentaire: '' },
    ],
    riasec: [
      { type: 'Artistique (A)', recommandations: ['Expression écrite, créativité'] },
      { type: 'Social (S)', recommandations: ['Débats, clubs de lecture'] },
    ],
    conseils: ['Lire 1 essai / mois', 'S’entraîner en débats structurés'],
  },
  {
    id: 'techniques',
    label: 'Techniques & Informatique',
    description: 'Informatique, Math appliquées, Physique-Chimie.',
    notes: [
      { matiere: 'Informatique', cible: '14–17', commentaire: '' },
      { matiere: 'Math appliquées', cible: '13–16', commentaire: '' },
      { matiere: 'Physique-Chimie', cible: '12–15', commentaire: '' },
    ],
    riasec: [
      { type: 'Réaliste (R)', recommandations: ['Montage/maintenance', 'Projets makers'] },
      { type: 'Investigateur (I)', recommandations: ['Résolution de problèmes techniques'] },
    ],
    conseils: ['Construire un mini-projet (site, app, capteur)', 'Contribuer à un club tech'],
  },
  {
    id: 'arts',
    label: 'Arts & Langues',
    description: 'Expression créative, langues, culture générale.',
    notes: [
      { matiere: 'Français', cible: '13–16', commentaire: '' },
      { matiere: 'Langues (ANG/MG)', cible: '13–16', commentaire: '' },
      { matiere: 'Culture/Hist-Géo', cible: '12–15', commentaire: '' },
    ],
    riasec: [
      { type: 'Artistique (A)', recommandations: ['Création (écriture, design)'] },
      { type: 'Social (S)', recommandations: ['Scène, présentation orale'] },
    ],
    conseils: ['Portfolio créatif (textes, vidéos)', 'Participer à des concours de création'],
  },
  {
    id: 'sport',
    label: 'Sport',
    description: 'Performance physique et régularité.',
    notes: [
      { matiere: 'EPS', cible: '15–18', commentaire: 'Résultats physiques + théorie.' },
      { matiere: 'Sciences (SVT)', cible: '12–15', commentaire: 'Hygiène, biomécanique, nutrition.' },
    ],
    riasec: [
      { type: 'Réaliste (R)', recommandations: ['Discipline, entraînement régulier'] },
      { type: 'Social (S)', recommandations: ['Travail d’équipe, coaching'] },
    ],
    conseils: ['Programme hebdo (cardio/renfo)', 'Tenir un journal de progression'],
  },
];

export default function OrientationSimulation() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string>('');
  const [simulations, setSimulations] = useState<FiliereSimulation[]>(SIMULATIONS);
  const [loading, setLoading] = useState(false);

  const fetchSimulations = async (filiereId?: string) => {
    setLoading(true);
    try {
      const data = await orientationAPI.simulateTargets(filiereId, id ? parseInt(id) : undefined);
      if (Array.isArray(data) && data.length > 0) {
        setSimulations(data);
        setSelected((prev) => prev || data[0].id);
      } else if (!Array.isArray(data) && data?.id) {
        setSimulations([data]);
        setSelected(data.id);
      }
    } catch (err) {
      toast.error('Impossible de charger les simulations, affichage des valeurs par défaut');
      setSimulations(SIMULATIONS);
      setSelected((prev) => prev || SIMULATIONS[0].id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSimulations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filiere = useMemo(
    () => simulations.find((f) => f.id === selected) || simulations[0],
    [selected, simulations]
  );

  if (!filiere) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
          <p className="text-muted-foreground">Aucune donnée de simulation disponible.</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <Button
                  variant="default"
                  className="bg-blue-500 text-white border border-transparent hover:bg-white hover:text-blue-600 hover:border-white"
                  onClick={() => navigate('/admin/eleves')}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold">Simulation d’orientation</h1>
                  <p className="text-sm sm:text-base opacity-90">
                    Choisissez une filière pour obtenir des cibles de notes et de profil RIASEC
                    {id ? ` (élève #${id})` : ''}
                  </p>
                </div>
              </div>
              <Badge variant="secondary" className="bg-white/15 text-white border-white/30">
                Mode simulation
              </Badge>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-blue-600" />
                Choisir une filière cible
              </CardTitle>
              <CardDescription>
                Ajustez la filière pour voir les recommandations de notes et de profil
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="max-w-sm space-y-2">
                <Label>Filière / Domaine</Label>
                <Select
                  value={selected}
                  onValueChange={(val) => {
                    setSelected(val);
                    fetchSimulations(val);
                  }}
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une filière" />
                  </SelectTrigger>
                  <SelectContent>
                    {SIMULATIONS.map((filiere) => (
                      <SelectItem key={filiere.id} value={filiere.id}>
                        {filiere.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{filiere.label}</CardTitle>
              <CardDescription>{filiere.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-900">Cibles de notes</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filiere.notes.map((note) => (
                    <div key={note.matiere} className="p-4 border rounded-lg bg-white space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-semibold text-gray-900">{note.matiere}</div>
                        <Badge variant="secondary" className="text-blue-700 bg-blue-50 border-blue-100">
                          {note.cible}/20
                        </Badge>
                      </div>
                      {note.note_actuelle !== null && note.note_actuelle !== undefined && (
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Note actuelle</span>
                          <span className="font-semibold text-gray-900">{note.note_actuelle?.toFixed(2)}</span>
                        </div>
                      )}
                      {note.delta_min !== null && note.delta_min !== undefined && (
                        <div className="flex items-center justify-between text-xs text-blue-700">
                          <span>À gagner pour atteindre la cible min.</span>
                          <span className="font-semibold">+{note.delta_min.toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-900">Points à améliorer</h4>
                {filiere.notes.filter((n) => (n.delta_min ?? 0) > 0).length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucun écart critique détecté.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filiere.notes
                      .filter((n) => (n.delta_min ?? 0) > 0)
                      .map((note) => (
                        <div key={`delta-${note.matiere}`} className="p-4 border rounded-lg bg-blue-50 border-blue-100">
                          <div className="flex items-center justify-between">
                            <div className="text-sm font-semibold text-blue-900">{note.matiere}</div>
                            <Badge variant="outline" className="text-blue-700 border-blue-300">
                              +{note.delta_min?.toFixed(2)} vers {note.cible}
                            </Badge>
                          </div>
                          {note.note_actuelle !== null && note.note_actuelle !== undefined && (
                            <p className="text-xs text-blue-800 mt-1">
                              Actuel : {note.note_actuelle?.toFixed(2)} / Cible min : {note.cible_min ?? note.cible}
                            </p>
                          )}
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-900">Recommandations RIASEC</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filiere.riasec.map((block) => (
                    <div key={block.type} className="p-4 border rounded-lg bg-white">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-semibold text-gray-900">{block.type}</div>
                        <Badge variant="outline" className="text-blue-700 border-blue-200">
                          Profil conseillé
                        </Badge>
                      </div>
                      <ul className="list-disc pl-5 text-sm text-muted-foreground mt-2 space-y-1">
                        {block.recommandations.map((rec, idx) => (
                          <li key={`${block.type}-${idx}`}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {filiere.conseils && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-gray-900">Conseils pratiques</h4>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                    {filiere.conseils.map((c, idx) => (
                      <li key={`conseil-${idx}`}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
