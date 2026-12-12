import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { App } from './App'
import { LoginPage } from './pages/auth/LoginPage'
import { ChangePasswordPage } from './pages/auth/ChangePasswordPage'
import { StudentDashboardPage } from './pages/student/StudentDashboardPage'
import { ProjectDeliveryPage } from './pages/student/ProjectDeliveryPage'
import { ProjectDetailPage } from './pages/student/ProjectDetailPage'
import { ExamDashboardRouted } from './pages/ExamDashboardRouted'
import { VirtualExamRouted } from './pages/VirtualExamRouted'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { LoginV2Page } from './v2/pages/LoginV2Page'
import { DashboardV2Page } from './v2/pages/DashboardV2Page'
import { Project1V2Page } from './v2/pages/Project1V2Page'
import { ProjectDeliveryV2Page } from './v2/pages/ProjectDeliveryV2Page'
import { DeliveriesMonitorV2Page } from './v2/pages/DeliveriesMonitorV2Page'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login-estudiantes" element={<LoginPage />} />
        <Route path="/cambiar-password" element={<ChangePasswordPage />} />
        <Route path="/dashboard" element={<StudentDashboardPage />} />
        <Route path="/proyecto/:projectId" element={<ProjectDetailPage />} />
        <Route path="/entregar/:projectId" element={<ProjectDeliveryPage />} />
        <Route path="/parcial-virtual" element={<ExamDashboardRouted />} />
        <Route path="/parcial-virtual/examen" element={<VirtualExamRouted />} />
        <Route path="/profesor-panel" element={<AdminDashboardPage />} />
        {/* Rutas V2 (Temática Futurama) */}
        <Route path="/v2" element={<LoginV2Page />} />
        <Route path="/v2/dashboard" element={<DashboardV2Page />} />
        <Route path="/v2/proyecto/:projectId" element={<Project1V2Page />} />
        <Route path="/v2/entregar/:projectId" element={<ProjectDeliveryV2Page />} />
        <Route path="/v2/monitor-entregas-udone" element={<DeliveriesMonitorV2Page />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
