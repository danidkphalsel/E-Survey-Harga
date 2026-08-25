import React, { useState, useEffect } from 'react';
import {
  INITIAL_PROJECTS,
  INITIAL_VENDORS,
  STANDARD_CATALOG,
} from './data/initialData';
import {
  SurveyProject,
  Vendor,
  StandardCatalogItem,
} from './types';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { ProjectListView } from './components/ProjectListView';
import { ProjectDetailView } from './components/ProjectDetailView';
import { PrintDocumentView } from './components/PrintDocumentView';
import { VendorManagementView } from './components/VendorManagementView';
import { CatalogManagementView } from './components/CatalogManagementView';
import { AiAssistantView } from './components/AiAssistantView';
import { ProjectFormModal } from './components/ProjectFormModal';

export default function App() {
  // Local storage initialized states
  const [projects, setProjects] = useState<SurveyProject[]>(() => {
    const saved = localStorage.getItem('dkp_halsel_projects');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_PROJECTS;
  });

  const [vendors, setVendors] = useState<Vendor[]>(() => {
    const saved = localStorage.getItem('dkp_halsel_vendors');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_VENDORS;
  });

  const [catalog, setCatalog] = useState<StandardCatalogItem[]>(() => {
    const saved = localStorage.getItem('dkp_halsel_catalog');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return STANDARD_CATALOG;
  });

  // Navigation State
  const [currentView, setCurrentView] = useState<
    'dashboard' | 'projects' | 'project-detail' | 'print-studio' | 'vendors' | 'catalog' | 'ai-assistant'
  >('dashboard');

  const [activeProjectId, setActiveProjectId] = useState<string | null>(
    projects.length > 0 ? projects[0].id : null
  );

  // Modal State for Project Creation & Editing
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProjectForModal, setEditingProjectForModal] = useState<SurveyProject | null>(null);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('dkp_halsel_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('dkp_halsel_vendors', JSON.stringify(vendors));
  }, [vendors]);

  useEffect(() => {
    localStorage.setItem('dkp_halsel_catalog', JSON.stringify(catalog));
  }, [catalog]);

  // Handlers for Projects
  const handleSelectProject = (projectId: string) => {
    setActiveProjectId(projectId);
    setCurrentView('project-detail');
  };

  const handleOpenNewProjectModal = () => {
    setEditingProjectForModal(null);
    setIsProjectModalOpen(true);
  };

  const handleOpenEditProjectModal = (project: SurveyProject) => {
    setEditingProjectForModal(project);
    setIsProjectModalOpen(true);
  };

  const handleSaveProjectModal = (projectData: Partial<SurveyProject>) => {
    if (editingProjectForModal) {
      // Edit existing
      setProjects((prev) =>
        prev.map((p) => (p.id === editingProjectForModal.id ? { ...p, ...projectData } : p))
      );
    } else {
      // Create new
      const newProj: SurveyProject = {
        id: `proj-${Date.now()}`,
        namaPaket: projectData.namaPaket || 'Paket Pengadaan Perikanan',
        nomorBerkas: projectData.nomorBerkas || `027/SHP/DKP-HS/TA-2026/${Math.floor(100 + Math.random() * 900)}`,
        nomorDPA_RKA: projectData.nomorDPA_RKA || `DPA/A.1/3.25.0.00.0.00.01.0000/001/2026`,
        sumberDana: projectData.sumberDana || 'DAK Fisik Kelautan & Perikanan',
        tahunAnggaran: projectData.tahunAnggaran || 2026,
        lokasiSurvey: projectData.lokasiSurvey || 'Labuha, Babang, Ternate',
        tanggalSurveyMulai: projectData.tanggalSurveyMulai || new Date().toISOString().split('T')[0],
        tanggalSurveySelesai:
          projectData.tanggalSurveySelesai ||
          new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        status: 'draft',
        ppk: projectData.ppk || {
          nama: 'Muhammad Ridwan, S.St.Pi, M.Si',
          nip: '19840512 200801 1 007',
          jabatan: 'Pejabat Pembuat Komitmen (PPK)',
          pangkatGol: 'Pembina (IV/a)',
        },
        pejabatPengadaan: {
          nama: 'Fahri Husain, S.Pi',
          nip: '19871103 201101 1 005',
          jabatan: 'Pejabat Pengadaan Barang/Jasa (PPBJ)',
          pangkatGol: 'Penata Tk. I (III/d)',
        },
        kepalaDinas: {
          nama: 'Ir. Rusdi Hi. Yusuf, M.Si',
          nip: '19710315 199803 1 004',
          jabatan: 'Kepala Dinas Kelautan dan Perikanan',
          pangkatGol: 'Pembina Utama Muda (IV/c)',
        },
        timSurvey: [
          { nama: 'Ahmad Syafiq, S.Pi', nip: '19890614 201403 1 002', jabatan: 'Pengelola Pengadaan Barang/Jasa', peran: 'Ketua Tim' },
          { nama: 'Nurul Hidayah, A.Md', nip: '19930218 201902 2 003', jabatan: 'Staf Teknis Perikanan', peran: 'Sekretaris' },
          { nama: 'Ilyas Taher, S.St.Pi', nip: '19910825 201503 1 001', jabatan: 'Pengawas Perikanan', peran: 'Anggota' },
        ],
        selectedVendorIds: projectData.selectedVendorIds || vendors.slice(0, 3).map((v) => v.id),
        items: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setProjects([newProj, ...projects]);
      setActiveProjectId(newProj.id);
      setCurrentView('project-detail');
    }
    setIsProjectModalOpen(false);
  };

  const handleDeleteProject = (projectId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus paket survey ini?')) {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      if (activeProjectId === projectId) {
        setActiveProjectId(projects.length > 1 ? projects.find((p) => p.id !== projectId)!.id : null);
      }
    }
  };

  const handleDuplicateProject = (project: SurveyProject) => {
    const duplicated: SurveyProject = {
      ...project,
      id: `proj-${Date.now()}`,
      namaPaket: `${project.namaPaket} (Salinan)`,
      nomorBerkas: `${project.nomorBerkas}-COPY`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProjects([duplicated, ...projects]);
    setActiveProjectId(duplicated.id);
  };

  const handleUpdateProject = (updatedProject: SurveyProject) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === updatedProject.id ? updatedProject : p))
    );
  };

  const handlePrintPreview = (project: SurveyProject) => {
    setActiveProjectId(project.id);
    setCurrentView('print-studio');
  };

  // Vendor handlers
  const handleAddVendor = (newVendor: Vendor) => {
    setVendors([newVendor, ...vendors]);
  };

  const handleUpdateVendor = (updatedVendor: Vendor) => {
    setVendors((prev) =>
      prev.map((v) => (v.id === updatedVendor.id ? updatedVendor : v))
    );
  };

  const handleDeleteVendor = (vendorId: string) => {
    setVendors((prev) => prev.filter((v) => v.id !== vendorId));
  };

  // Catalog handlers
  const handleAddCatalogItem = (newItem: StandardCatalogItem) => {
    setCatalog([newItem, ...catalog]);
  };

  const handleUpdateCatalogItem = (updatedItem: StandardCatalogItem) => {
    setCatalog((prev) =>
      prev.map((c) => (c.id === updatedItem.id ? updatedItem : c))
    );
  };

  const handleDeleteCatalogItem = (itemId: string) => {
    setCatalog((prev) => prev.filter((c) => c.id !== itemId));
  };

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0];

  return (
    <div className="min-h-screen bg-[#05070A] text-[#E0E2E6] flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        onNewProject={handleOpenNewProjectModal}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {currentView === 'dashboard' && (
          <DashboardView
            projects={projects}
            vendors={vendors}
            catalog={catalog}
            onSelectProject={handleSelectProject}
            onNewProject={handleOpenNewProjectModal}
            onNavigateTab={(tab) => {
              if (tab === 'projects') setCurrentView('projects');
              else if (tab === 'vendors') setCurrentView('vendors');
              else if (tab === 'catalog') setCurrentView('catalog');
              else if (tab === 'print') setCurrentView('print-studio');
              else if (tab === 'ai') setCurrentView('ai-assistant');
            }}
          />
        )}

        {currentView === 'projects' && (
          <ProjectListView
            projects={projects}
            vendors={vendors}
            onSelectProject={handleSelectProject}
            onNewProject={handleOpenNewProjectModal}
            onEditProjectMetadata={handleOpenEditProjectModal}
            onDeleteProject={handleDeleteProject}
            onDuplicateProject={handleDuplicateProject}
          />
        )}

        {currentView === 'project-detail' && activeProject && (
          <ProjectDetailView
            project={activeProject}
            allVendors={vendors}
            catalog={catalog}
            onBack={() => setCurrentView('projects')}
            onUpdateProject={handleUpdateProject}
            onPrintPreview={handlePrintPreview}
          />
        )}

        {currentView === 'print-studio' && activeProject && (
          <PrintDocumentView
            project={activeProject}
            allVendors={vendors}
            onBack={() => setCurrentView('project-detail')}
          />
        )}

        {currentView === 'vendors' && (
          <VendorManagementView
            vendors={vendors}
            onAddVendor={handleAddVendor}
            onUpdateVendor={handleUpdateVendor}
            onDeleteVendor={handleDeleteVendor}
          />
        )}

        {currentView === 'catalog' && (
          <CatalogManagementView
            catalog={catalog}
            onAddCatalogItem={handleAddCatalogItem}
            onUpdateCatalogItem={handleUpdateCatalogItem}
            onDeleteCatalogItem={handleDeleteCatalogItem}
          />
        )}

        {currentView === 'ai-assistant' && <AiAssistantView />}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#1F242C] bg-[#080B10] px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between text-[11px] text-[#6E7681] print:hidden">
        <div className="uppercase tracking-wider">
          © {new Date().getFullYear()} Dinas Kelautan dan Perikanan Kabupaten Halmahera Selatan
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[#C9D1D9] uppercase tracking-wider text-[10px]">SIPP-Perikanan Online</span>
          </div>
          <span className="text-[#6E7681]">v2.1.0 • Labuha, Bacan</span>
        </div>
      </footer>

      {/* Project Form Modal */}
      <ProjectFormModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSave={handleSaveProjectModal}
        initialProject={editingProjectForModal}
        allVendors={vendors}
      />
    </div>
  );
}
