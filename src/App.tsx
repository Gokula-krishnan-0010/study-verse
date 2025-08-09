import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";
import AuthWrapper from "./components/auth/AuthWrapper";
import AppLayout from "./components/layout/AppLayout";
import HyperDashboard from "./components/dashboard/HyperDashboard";
import EnhancedGoalsManager from "./components/dashboard/EnhancedGoalsManager";
import FocusMode from "./components/study/FocusMode";
import AIStudyBuddy from "./components/study/AIStudyBuddy";
import StudyCalendar from "./components/calendar/StudyCalendar";
import SpecialPage from "./pages/SpecialPage";
import NotFound from "./pages/NotFound";
import "./App.css";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <AuthWrapper>
          <Router>
            <Routes>
              {/* Main App with Layout */}
              <Route path="/" element={<AppLayout />}>
                <Route index element={<HyperDashboard />} />
                <Route path="goals" element={<EnhancedGoalsManager />} />
                <Route path="focus" element={<FocusMode />} />
                <Route path="ai-tutor" element={<AIStudyBuddy />} />
                <Route path="analytics" element={<div className="p-8"><h1 className="text-2xl font-bold">Analytics Dashboard Coming Soon! 📊</h1></div>} />
                <Route path="groups" element={<div className="p-8"><h1 className="text-2xl font-bold">Study Groups Coming Soon! 👥</h1></div>} />
                <Route path="achievements" element={<div className="p-8"><h1 className="text-2xl font-bold">Achievements Gallery Coming Soon! 🏆</h1></div>} />
                <Route path="special" element={<SpecialPage />} />
                <Route path="calendar" element={<StudyCalendar />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Router>
        </AuthWrapper>
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: 'white',
            },
          }}
        />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;