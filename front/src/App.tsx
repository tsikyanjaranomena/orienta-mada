import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import NotFound from './pages/NotFound';
import LoginPage from './pages/LoginPage';
import AppLayout from '@/components/layouts/AppLayout';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ClassesManagement from './pages/admin/ClassesManagement';
import ClasseDetail from './pages/admin/ClasseDetail';
import ElevesManagement from './pages/admin/ElevesManagement';
import NotesManagement from './pages/admin/NotesManagement';
import NotesView from './pages/admin/NotesView';
import OrientationResultPage from './pages/admin/OrientationResult';
import OrientationSimulation from './pages/admin/OrientationSimulation';
import RapportsPage from './pages/admin/RapportsPage';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentNotes from './pages/student/StudentNotes';
import StudentQuestionnaire from './pages/student/StudentQuestionnaire';
import StudentResultats from './pages/student/StudentResultats';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            
            {/* Admin routes */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/classes" element={<ClassesManagement />} />
            <Route path="/admin/classes/:id" element={<ClasseDetail />} />
            <Route path="/admin/eleves" element={<ElevesManagement />} />
            <Route path="/admin/orientation/:id" element={<OrientationResultPage />} />
            <Route path="/admin/orientation/simulation/:id" element={<OrientationSimulation />} />
            <Route path="/admin/notes" element={<NotesManagement />} />
            <Route path="/admin/notes/view" element={<NotesView />} />
            <Route path="/admin/rapports" element={<RapportsPage />} />
            
            {/* Student routes */}
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/notes" element={<StudentNotes />} />
            <Route path="/student/questionnaire" element={<StudentQuestionnaire />} />
            <Route path="/student/resultats" element={<StudentResultats />} />
            
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
