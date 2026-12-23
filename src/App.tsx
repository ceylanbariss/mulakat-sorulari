import { useEffect, lazy, Suspense } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Toaster } from 'sonner'
import { AuthProvider } from './contexts/AuthProvider'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { AdminGuard } from './components/admin/AdminGuard'
import { Home } from './pages/Home'
import { Questions } from './pages/Questions'
import { CategoryDetail } from './pages/CategoryDetail'
import { Training } from './pages/Training'
import { Statistics } from './pages/Statistics'
import { About } from './pages/About'
import { Auth } from './pages/Auth'
import { useTheme } from './hooks/useTheme'
import { Haberler } from './pages/Haberler'
import { GizlilikPolitikasi } from './pages/GizlilikPolitikasi'
import { KullanimSartlari } from './pages/KullanimSartlari'

// Yönetim ve ağır sayfalar yalnızca açıldığında yüklenir
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout').then(m => ({ default: m.AdminLayout })))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })))
const QuestionsModule = lazy(() => import('./pages/admin/modules/QuestionsModule').then(m => ({ default: m.QuestionsModule })))
const CategoriesModule = lazy(() => import('./pages/admin/modules/CategoriesModule').then(m => ({ default: m.CategoriesModule })))
const AnnouncementsModule = lazy(() => import('./pages/admin/modules/AnnouncementsModule').then(m => ({ default: m.AnnouncementsModule })))
const UsersModule = lazy(() => import('./pages/admin/modules/UsersModule').then(m => ({ default: m.UsersModule })))
const AdminHaberler = lazy(() => import('./pages/admin/AdminHaberler').then(m => ({ default: m.AdminHaberler })))
const AdminHaberEkle = lazy(() => import('./pages/admin/AdminHaberEkle').then(m => ({ default: m.AdminHaberEkle })))
const MulakatSimPage = lazy(() => import('./pages/mulakat-sim').then(m => ({ default: m.MulakatSimPage })))
const HaberDetay = lazy(() => import('./pages/HaberDetay').then(m => ({ default: m.HaberDetay })))

// @react-pdf/renderer lazy load — eager import'ta browser crash'e yol açıyor
const CvOlustur = lazy(() => import('./pages/cv-olustur').then(m => ({ default: m.CvOlustur })))

const ITKariyerTesti = lazy(() => import('./pages/ITKariyerTesti/index'))
const ITKariyerQuiz = lazy(() => import('./pages/ITKariyerTesti/QuizPage'))
const ITKariyerSonuc = lazy(() => import('./pages/ITKariyerTesti/ResultPage'))
const ITKariyerEgitim = lazy(() => import('./pages/ITKariyerTesti/EgitimPage'))

const pageVariants = {
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] as const } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: 'easeIn' as const } },
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="enter"
        exit="exit"
        className="min-h-[calc(100vh-4rem)]"
      >
        <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/sorular" element={<Questions />} />
          <Route path="/sorular/:kategori" element={<CategoryDetail />} />
          <Route path="/antrenman/:mode" element={<Training />} />
          <Route path="/istatistikler" element={<Statistics />} />
          <Route path="/hakkimizda" element={<About />} />
          <Route path="/giris" element={<Auth />} />
          <Route path="/mulakat-sim" element={<MulakatSimPage />} />
          <Route path="/cv-olustur" element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><CvOlustur /></Suspense>} />
          <Route path="/haberler" element={<Haberler />} />
          <Route path="/haberler/:slug" element={<HaberDetay />} />
          <Route path="/gizlilik-politikasi" element={<GizlilikPolitikasi />} />
          <Route path="/kullanim-sartlari" element={<KullanimSartlari />} />
          <Route path="/it-kariyer-testi" element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><ITKariyerTesti /></Suspense>} />
          <Route path="/it-kariyer-testi/quiz" element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><ITKariyerQuiz /></Suspense>} />
          <Route path="/it-kariyer-testi/sonuc" element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><ITKariyerSonuc /></Suspense>} />
          <Route path="/it-kariyer-testi/egitim" element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><ITKariyerEgitim /></Suspense>} />
        </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

function AppLayout() {
  const { theme } = useTheme()
  const location = useLocation()

  // Sayfa değiştiğinde en üste kaydır
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const isTraining = location.pathname.startsWith('/antrenman')
  const isAdminRoute = location.pathname.startsWith('/admin')

  if (isAdminRoute) {
    return (
      <>
        <AdminGuard>
          <Suspense fallback={null}>
          <Routes>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="sorular" element={<QuestionsModule />} />
              <Route path="kategoriler" element={<CategoriesModule />} />
              <Route path="duyurular" element={<AnnouncementsModule />} />
              <Route path="kullanicilar" element={<UsersModule />} />
              <Route path="haberler" element={<AdminHaberler />} />
              <Route path="haberler/yeni" element={<AdminHaberEkle />} />
              <Route path="haberler/duzenle/:id" element={<AdminHaberEkle />} />
            </Route>
          </Routes>
          </Suspense>
        </AdminGuard>
        <Toaster position="bottom-right" />
      </>
    )
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="relative z-10 flex flex-col flex-1">
        {!isTraining && <Navbar />}
        <main className="flex-1">
          <AnimatedRoutes />
        </main>
        {!isTraining && <Footer />}
      </div>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: theme === 'dark' ? '#121B36' : '#fff',
            color: theme === 'dark' ? '#EDF1F8' : '#0B1226',
            border: `1px solid ${theme === 'dark' ? '#26324F' : '#DEE5F1'}`,
            borderRadius: '12px',
            fontSize: '14px',
          },
        }}
      />
    </div>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppLayout />
        </AuthProvider>
        <Analytics />
      </BrowserRouter>
    </HelmetProvider>
  )
}
