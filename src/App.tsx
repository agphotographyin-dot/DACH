import { useEffect, useState } from 'react';
import { CourseModal } from './components/CourseModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FacultyModal } from './components/FacultyModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { CollegeDataProvider } from './context/CollegeDataContext';
import { CourseProgram, FacultyMember, PageId } from './data/collegeData';
import { AboutPage } from './pages/AboutPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { CoursesPage } from './pages/CoursesPage';
import { FacultiesPage } from './pages/FacultiesPage';
import { HomePage } from './pages/HomePage';

const PUBLIC_PAGES: PageId[] = ['home', 'about', 'courses', 'faculties', 'academics', 'contact'];

function getPageFromLocation(): PageId {
  const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (cleanPath === '/admin') {
    return 'admin';
  }
  const rawHash = window.location.hash.replace(/^#/, '').toLowerCase() as PageId;
  if (rawHash === 'admin') {
    return 'admin';
  }
  return PUBLIC_PAGES.includes(rawHash) ? rawHash : 'home';
}

function AppShell() {
  const [activePage, setActivePage] = useState<PageId>(() => getPageFromLocation());
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<CourseProgram | null>(null);

  useEffect(() => {
    const syncLocation = () => {
      setActivePage(getPageFromLocation());
    };
    window.addEventListener('hashchange', syncLocation);
    window.addEventListener('popstate', syncLocation);
    return () => {
      window.removeEventListener('hashchange', syncLocation);
      window.removeEventListener('popstate', syncLocation);
    };
  }, []);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    if (page === 'admin') {
      window.history.pushState(null, '', '/admin');
    } else {
      const target = page === 'home' ? '/' : `/#${page}`;
      window.history.pushState(null, '', target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activePage === 'admin') {
    return <AdminPage onNavigate={handleNavigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C241E]">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onSelectCourse={setSelectedCourse}
            onSelectFaculty={setSelectedFaculty}
          />
        )}
        {activePage === 'about' && <AboutPage onNavigate={handleNavigate} />}
        {activePage === 'courses' && (
          <CoursesPage onNavigate={handleNavigate} onSelectCourse={setSelectedCourse} />
        )}
        {activePage === 'faculties' && (
          <FacultiesPage onNavigate={handleNavigate} onSelectFaculty={setSelectedFaculty} />
        )}
        {activePage === 'academics' && (
          <AcademicsPage onNavigate={handleNavigate} onSelectFaculty={setSelectedFaculty} />
        )}
        {activePage === 'contact' && <ContactPage onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />

      <FacultyModal
        faculty={selectedFaculty}
        onClose={() => setSelectedFaculty(null)}
      />

      <CourseModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CollegeDataProvider>
        <AppShell />
      </CollegeDataProvider>
    </ErrorBoundary>
  );
}
