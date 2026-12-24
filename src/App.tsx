import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { TooltipProvider } from './components/ui/Tooltip';
import { AuthProvider } from './hooks/useAuth';
import { LmsDemoProvider } from './pages/lms/shared/LmsDemoContext';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter>
      <TooltipProvider>
        <AuthProvider>
          <LmsDemoProvider>
            <AppRoutes />
          </LmsDemoProvider>
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              className: 'font-sans text-sm',
            }}
          />
        </AuthProvider>
      </TooltipProvider>
    </BrowserRouter>
  );
}

export default App;
