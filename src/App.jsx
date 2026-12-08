import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider } from './state/AppContext'
import Layout from './components/Layout'
import Today from './pages/Today'
import Subjects from './pages/Subjects'
import Subject from './pages/Subject'
import SubjectFlashcards from './pages/SubjectFlashcards'
import SubjectMindmap from './pages/SubjectMindmap'
import SubjectExam from './pages/SubjectExam'
import SubjectExercises from './pages/SubjectExercises'
import Chapter from './pages/Chapter'
import Lecture from './pages/Lecture'
import Qcm from './pages/Qcm'
import ChapterFlashcards from './pages/ChapterFlashcards'
import ChapterMindmap from './pages/ChapterMindmap'
import ChapterPodcast from './pages/ChapterPodcast'
import Feynman from './pages/Feynman'
import Import from './pages/Import'
import Review from './pages/Review'
import Session from './pages/Session'
import LessonsHub from './pages/LessonsHub'
import QcmHub from './pages/QcmHub'
import FlashcardsHub from './pages/FlashcardsHub'
import PodcastsHub from './pages/PodcastsHub'
import ExamsHub from './pages/ExamsHub'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

function ScrollToTop() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, search])

  return null
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Today />} />

            <Route path="/matieres" element={<Subjects />} />
            <Route path="/matieres/:subjectId" element={<Subject />} />
            <Route path="/matieres/:subjectId/flashcards" element={<SubjectFlashcards />} />
            <Route path="/matieres/:subjectId/mindmap" element={<SubjectMindmap />} />
            <Route path="/matieres/:subjectId/examen" element={<SubjectExam />} />
            <Route path="/matieres/:subjectId/exercices" element={<SubjectExercises />} />

            <Route path="/chapitre/:chapterId" element={<Chapter />} />
            <Route path="/chapitre/:chapterId/lecon" element={<Lecture />} />
            <Route path="/chapitre/:chapterId/qcm" element={<Qcm />} />
            <Route path="/chapitre/:chapterId/flashcards" element={<ChapterFlashcards />} />
            <Route path="/chapitre/:chapterId/mindmap" element={<ChapterMindmap />} />
            <Route path="/chapitre/:chapterId/podcast" element={<ChapterPodcast />} />
            <Route path="/chapitre/:chapterId/feynman" element={<Feynman />} />

            <Route path="/importer" element={<Import />} />

            <Route path="/reviser" element={<Review />} />
            <Route path="/reviser/session" element={<Session />} />
            <Route path="/reviser/lecons" element={<LessonsHub />} />
            <Route path="/reviser/qcm" element={<QcmHub />} />
            <Route path="/reviser/flashcards" element={<FlashcardsHub />} />
            <Route path="/reviser/podcasts" element={<PodcastsHub />} />
            <Route path="/reviser/examen" element={<ExamsHub />} />

            <Route path="/profil" element={<Profile />} />

            {/* Raccourcis pratiques pour les anciens liens. */}
            <Route path="/flashcards" element={<Navigate to="/reviser/flashcards" replace />} />
            <Route path="/qcm" element={<Navigate to="/reviser/qcm" replace />} />
            <Route path="/podcast" element={<Navigate to="/reviser/podcasts" replace />} />
            <Route path="/mindmap" element={<Navigate to="/reviser?onglet=explorer" replace />} />
            <Route path="/examen" element={<Navigate to="/reviser/examen" replace />} />
            <Route path="/exercices" element={<Navigate to="/reviser?onglet=explorer" replace />} />

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  )
}
