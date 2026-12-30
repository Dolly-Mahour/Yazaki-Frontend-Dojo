import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { TooltipProvider } from './components/ui/Tooltip';
import { AuthProvider } from './hooks/useAuth';
import { LmsDemoProvider } from './pages/lms/shared/LmsDemoContext';
import { AppRoutes } from './routes/AppRoutes';
import { ServiceProvider } from './services';

export function App() {
  return (
    <BrowserRouter>
      <TooltipProvider>
        <ServiceProvider>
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
        </ServiceProvider>
      </TooltipProvider>
    </BrowserRouter>
  );
}

export default App;
