/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Code2, 
  Layout, 
  Copy, 
  Globe, 
  Wrench, 
  Zap, 
  Menu, 
  X, 
  ChevronRight, 
  CheckCircle2,
  Loader2,
  Smartphone,
  Monitor,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { WEB_APP_SCRIPT_TYPES, BLOGGER_THEME_TYPES, FEATURES } from './constants';
import { JS_WIDGET_TYPES } from './widgets';

// --- Types ---
type Mode = 'APP_SCRIPT' | 'BLOGGER_THEME' | 'CLONING_BLOG' | 'CLONING_WEB' | 'WEB_TOOLS' | 'FEATURES' | 'JS_WIDGET' | 'GAS_WRAPPER';

interface AppState {
  mode: Mode;
  selectedType: string;
  selectedFeatures: string[];
  cloningTarget: string;
  customDescription: string;
  generatedPrompt: string;
  isGenerating: boolean;
  isSidebarOpen: boolean;
}

export default function App() {
  const [state, setState] = useState<AppState>({
    mode: 'APP_SCRIPT',
    selectedType: '',
    selectedFeatures: [],
    cloningTarget: '',
    customDescription: '',
    generatedPrompt: '',
    isGenerating: false,
    isSidebarOpen: false,
  });

  const [searchQuery, setSearchQuery] = useState('');

  const [copied, setCopied] = useState(false);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

  const toggleSidebar = () => setState(prev => ({ ...prev, isSidebarOpen: !prev.isSidebarOpen }));
  const setMode = (mode: Mode) => setState(prev => ({ 
    ...prev, 
    mode, 
    selectedType: '', 
    selectedFeatures: [], 
    generatedPrompt: '',
    isSidebarOpen: false 
  }));

  const handleTypeSelect = (type: string) => setState(prev => ({ ...prev, selectedType: type }));
  
  const toggleFeature = (feature: string) => {
    setState(prev => ({
      ...prev,
      selectedFeatures: prev.selectedFeatures.includes(feature)
        ? prev.selectedFeatures.filter(f => f !== feature)
        : [...prev.selectedFeatures, feature]
    }));
  };

  const generatePrompt = async () => {
    setState(prev => ({ ...prev, isGenerating: true, generatedPrompt: '' }));
    setCopied(false);
    
    try {
      const systemInstruction = `
        You are an expert Google App Script Architect, Blogger Theme Engineer, and System Analyst.
        Your task is to generate a highly detailed, professional, and modular PROMPT that a user can copy and paste into another AI (like ChatGPT, Claude, or Gemini) to build a specific system.
        
        RULES:
        - Output ONLY the generated prompt.
        - NO explanations, NO introductory text, NO "Here is your prompt".
        - NO code blocks unless specifically part of the prompt instructions.
        - The prompt must be in Indonesian.
        - The prompt must be structured, professional, and cover: Architecture, UI/UX (Tailwind/CSS), Backend Logic, Database (Google Sheets/Firebase), and Security.
        - The generated prompt MUST explicitly command the target AI to provide the FULL, COMPLETE, and LONG code for the entire project. 
        - The generated prompt MUST forbid the use of placeholders like "// code here" or "/* implement later */".
        - The generated prompt MUST demand a comprehensive HTML/XML structure for Blogger themes and a robust modular structure for App Scripts.
        - The generated prompt MUST integrate the "Detail Kustom & Kebutuhan Spesifik" provided in the input as core functional and aesthetic requirements, ensuring the final output is uniquely tailored to those details.
        
        SPECIAL FEATURE HANDLING:
        - If "Wrapper Link App Script" is selected: The prompt must include instructions for creating a secure and professional way to embed Google App Script web apps into Blogger themes (e.g., using iframes with proper resizing, secure redirects, or API-based integration).
        - If "Integrasi GAS sebagai Database" is selected: The prompt must explain how to use Google App Script as a backend API that communicates with Google Sheets as a database, allowing the Blogger theme to perform CRUD operations via AJAX/Fetch.
        - If "Integrasi Google Drive" is selected: The prompt must include instructions for handling file uploads, storage, and retrieval from Google Drive via Google App Script, including permission handling and secure file sharing.
        - If "Output Autosetup GAS" is selected: The prompt must instruct the AI to provide a complete boilerplate that is ready for deployment, including the manifest file (appsscript.json) and setup instructions.
        - If "Modular HTML Files" is selected: The prompt must instruct the AI to split the code into separate files (e.g., index.html, style.html, script.html) and use the \`include()\` function in Google App Script to combine them, making the project easier to maintain.
        - If "Editable Footer Widget" is selected: 
            - For Blogger: The prompt must include instructions for creating a dynamic footer section with multiple widget areas (e.g., About, Links, Contact) that can be easily edited via the Blogger Layout/Widget menu.
            - For App Script: The prompt must include instructions for creating a footer that pulls content from a specific Google Sheet tab or configuration file, allowing for easy updates without redeploying code.
        - If "Running Text (Marquee)" is selected: The prompt must include instructions for a customizable running text/announcement bar (Marquee) with options for speed, direction, and dynamic content (e.g., pulling from a specific post label or Google Sheet).
        - If "100+ JS Widget Generator" is selected: The prompt must instruct the AI to act as a library of 100+ JavaScript-based widgets for Blogger (e.g., floating buttons, back to top, social share, custom alerts, clock, weather, etc.) and provide the specific code and installation steps for the chosen widget.
        - If "QR Code Generator" is selected: The prompt must include instructions for generating QR codes dynamically based on user input or URL, using a JS library or API.
        - If "Download Sertifikat PDF" is selected: The prompt must explain how to generate and download PDF certificates using Google App Script (e.g., using Blob or third-party PDF services) based on data from Google Sheets.
        - If "Integrasi Google Docs" is selected: The prompt must include instructions for reading, writing, or creating documents in Google Docs via Google App Script, including template-based document generation.
        - If "Pendaftaran Peserta" is selected: The prompt must cover the creation of a registration form (Blogger/App Script) that saves data to Google Sheets and sends confirmation emails.
        - If "Table Database UI" is selected: The prompt must include instructions for building a professional data table with search, filter, and pagination features to display data from Google Sheets.
        - If "Diagram & Grafik" is selected: The prompt must explain how to integrate charting libraries (like Chart.js or Google Charts) to visualize data from Google Sheets.
        - If "Integrasi Gemini API" is selected: 
            - The prompt must instruct the AI to create a dedicated 'GeminiService.gs' file in Google App Script.
            - It must include functions for 'generateContent', 'summarizeText', and 'analyzeData' using the Gemini API (via 'UrlFetchApp').
            - It must include instructions for secure API key management using 'PropertiesService'.
            - It must include robust error handling (try-catch blocks) and logging for API calls.
            - It must explain how to trigger these AI functions from the web app UI (e.g., a 'Generate with AI' button).
        - If "Upload Multi-File (Drive)" is selected: The prompt must include instructions for uploading various file types (Images, PDF, Excel, Data) to Google Drive via Google App Script, including file type validation and size limits.
        - If "Autosetup Folder Drive" is selected: The prompt must instruct the AI to provide a script that automatically checks for and creates the necessary folder structure in Google Drive during the first run or deployment.
      `;

      let userPrompt = "";
      switch (state.mode) {
        case 'APP_SCRIPT':
          userPrompt = `
            Tugas: Buat prompt untuk membangun sistem "${state.selectedType}".
            Teknologi: Google App Script.
            Fitur Utama: ${state.selectedFeatures.join(', ')}.
            Detail Kustom & Kebutuhan Spesifik: ${state.customDescription || 'Gunakan standar profesional.'}
            Instruksi: Pastikan prompt yang dihasilkan mencakup integrasi mendalam dari detail kustom tersebut ke dalam logika backend dan antarmuka pengguna.
          `;
          break;
        case 'BLOGGER_THEME':
          userPrompt = `
            Tugas: Buat prompt untuk membangun "${state.selectedType}".
            Platform: Blogger (Blogspot) XML.
            Fitur Utama: ${state.selectedFeatures.join(', ')}.
            Detail Kustom & Kebutuhan Spesifik: ${state.customDescription || 'Gunakan standar profesional.'}
            Instruksi: Prompt harus menekankan pada desain UI yang sesuai dengan detail kustom dan fungsionalitas widget yang diminta.
          `;
          break;
        case 'CLONING_BLOG':
          userPrompt = `
            Tugas: Buat prompt untuk melakukan cloning theme blogspot.
            Target: "${state.cloningTarget}".
            Fokus: Struktur XML, Layout, Widget, dan CSS.
            Detail Kustom & Penyesuaian: ${state.customDescription || 'Clone secara identik.'}
            Instruksi: Prompt harus menginstruksikan AI untuk menganalisis target dan menerapkan penyesuaian kustom yang diminta.
          `;
          break;
        case 'CLONING_WEB':
          userPrompt = `
            Tugas: Buat prompt untuk melakukan cloning website.
            Target: "${state.cloningTarget}".
            Fokus: Analisis tampilan, struktur, fitur, dan teknologi.
            Detail Kustom & Penyesuaian: ${state.customDescription || 'Clone secara fungsional.'}
            Instruksi: Prompt harus meminta AI untuk membedah teknologi target dan mengintegrasikan detail kustom ke dalam hasil cloning.
          `;
          break;
        case 'WEB_TOOLS':
          userPrompt = `
            Tugas: Buat prompt untuk membangun tools web berbasis prompt.
            Deskripsi Utama: ${state.customDescription}
            Instruksi: Prompt harus sangat detail mengenai alur kerja tools, input/output yang diharapkan, dan estetika antarmuka.
          `;
          break;
        case 'FEATURES':
          userPrompt = `
            Tugas: Buat prompt khusus untuk implementasi fitur: ${state.selectedFeatures.join(', ')}.
            Detail Kustom & Konteks Penggunaan: ${state.customDescription || 'Implementasi standar.'}
            Instruksi: Prompt harus fokus pada integrasi fitur-fitur tersebut ke dalam sistem yang sudah ada atau sistem baru dengan detail kustom sebagai panduan utama.
          `;
          break;
        case 'JS_WIDGET':
          userPrompt = `
            Tugas: Buat prompt untuk widget Blogger: "${state.selectedType}".
            Output: Kode JavaScript lengkap dan instruksi instalasi.
            Detail Kustom & Gaya: ${state.customDescription || 'Gunakan desain modern.'}
            Instruksi: Prompt harus memastikan widget memiliki fungsionalitas penuh dan tampilan yang sesuai dengan detail kustom.
          `;
          break;
        case 'GAS_WRAPPER':
          userPrompt = `
            Tugas: Buat prompt untuk pembungkus (wrapper) Google App Script.
            Target URL: "${state.cloningTarget}".
            Platform: Blogger XML.
            Detail Kustom & Branding: ${state.customDescription || 'Gunakan desain profesional.'}
            Instruksi: Prompt harus mencakup fitur auto-resize, loading screen, dan integrasi SEO yang disesuaikan dengan detail kustom.
          `;
          break;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      setState(prev => ({ ...prev, generatedPrompt: response.text || '', isGenerating: false }));
    } catch (error) {
      console.error("Error generating prompt:", error);
      setState(prev => ({ ...prev, isGenerating: false, generatedPrompt: "Gagal menghasilkan prompt. Silakan coba lagi." }));
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(state.generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFilteredTypes = () => {
    let list: string[] = [];
    if (state.mode === 'APP_SCRIPT') list = WEB_APP_SCRIPT_TYPES;
    else if (state.mode === 'BLOGGER_THEME') list = BLOGGER_THEME_TYPES;
    else if (state.mode === 'JS_WIDGET') list = JS_WIDGET_TYPES;
    
    return list.filter(item => item.toLowerCase().includes(searchQuery.toLowerCase()));
  };

  const renderModeContent = () => {
    if (state.mode === 'CLONING_BLOG' || state.mode === 'CLONING_WEB' || state.mode === 'GAS_WRAPPER') {
      return (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
            <label className="block text-sm font-semibold text-zinc-700 mb-2">
              {state.mode === 'GAS_WRAPPER' ? 'URL Google App Script (Web App)' : 'Target URL / Nama Website'}
            </label>
            <input 
              type="text" 
              placeholder={state.mode === 'GAS_WRAPPER' ? 'https://script.google.com/macros/s/.../exec' : 'Contoh: https://example.com atau Nama Theme'}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              value={state.cloningTarget}
              onChange={(e) => setState(prev => ({ ...prev, cloningTarget: e.target.value }))}
            />
          </div>
        </div>
      );
    }

    if (state.mode === 'WEB_TOOLS') {
      return (
        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
          <label className="block text-sm font-semibold text-zinc-700 mb-2">Deskripsi Tools Web</label>
          <textarea 
            placeholder="Jelaskan tools web apa yang ingin Anda buat..."
            className="w-full h-32 px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
            value={state.customDescription}
            onChange={(e) => setState(prev => ({ ...prev, customDescription: e.target.value }))}
          />
        </div>
      );
    }

    if (state.mode === 'FEATURES') {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FEATURES.map(feature => (
              <button
                key={feature}
                onClick={() => toggleFeature(feature)}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all text-left ${
                  state.selectedFeatures.includes(feature)
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'bg-white border-zinc-100 hover:border-zinc-300 text-zinc-600'
                }`}
              >
                <span className="text-sm font-medium">{feature}</span>
                {state.selectedFeatures.includes(feature) && <CheckCircle2 className="w-4 h-4" />}
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder={`Cari ${state.mode === 'APP_SCRIPT' ? 'App Script' : state.mode === 'JS_WIDGET' ? 'Widget' : 'Theme'}...`}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {getFilteredTypes().map(type => (
            <button
              key={type}
              onClick={(e) => {
                handleTypeSelect(type);
                alert(e.currentTarget.innerText);
              }}
              className={`p-4 rounded-xl border transition-all text-left ${
                state.selectedType === type
                  ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm'
                  : 'bg-white border-zinc-100 hover:border-zinc-300 text-zinc-600'
              }`}
            >
              <span className="text-sm font-medium">{type}</span>
            </button>
          ))}
        </div>

        {state.mode !== 'JS_WIDGET' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-zinc-800 uppercase tracking-wider">Pilih Fitur Tambahan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {FEATURES.map(feature => (
                <button
                  key={feature}
                  onClick={() => toggleFeature(feature)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all text-left ${
                    state.selectedFeatures.includes(feature)
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                      : 'bg-white border-zinc-100 hover:border-zinc-300 text-zinc-600'
                  }`}
                >
                  <span className="text-xs font-medium">{feature}</span>
                  {state.selectedFeatures.includes(feature) && <CheckCircle2 className="w-3 h-3" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex font-sans text-zinc-900">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {state.isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
            className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-zinc-200 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
        ${state.isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Zap className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Lugay Tools</h1>
              <p className="text-xs text-zinc-500 font-medium">Prompt Generator</p>
            </div>
            <button onClick={toggleSidebar} className="lg:hidden ml-auto p-2 text-zinc-400 hover:text-zinc-600">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 space-y-2">
            <SidebarItem 
              icon={<Code2 className="w-5 h-5" />} 
              label="Web App Script" 
              active={state.mode === 'APP_SCRIPT'} 
              onClick={() => setMode('APP_SCRIPT')} 
            />
            <SidebarItem 
              icon={<Layout className="w-5 h-5" />} 
              label="Theme Blogspot" 
              active={state.mode === 'BLOGGER_THEME'} 
              onClick={() => setMode('BLOGGER_THEME')} 
            />
            <SidebarItem 
              icon={<Copy className="w-5 h-5" />} 
              label="Cloning Theme" 
              active={state.mode === 'CLONING_BLOG'} 
              onClick={() => setMode('CLONING_BLOG')} 
            />
            <SidebarItem 
              icon={<Globe className="w-5 h-5" />} 
              label="Cloning Website" 
              active={state.mode === 'CLONING_WEB'} 
              onClick={() => setMode('CLONING_WEB')} 
            />
            <SidebarItem 
              icon={<Wrench className="w-5 h-5" />} 
              label="Tools Web" 
              active={state.mode === 'WEB_TOOLS'} 
              onClick={() => setMode('WEB_TOOLS')} 
            />
            <SidebarItem 
              icon={<Code2 className="w-5 h-5" />} 
              label="JS Widget Blogger" 
              active={state.mode === 'JS_WIDGET'} 
              onClick={() => setMode('JS_WIDGET')} 
            />
            <SidebarItem 
              icon={<Layout className="w-5 h-5" />} 
              label="GAS Wrapper Theme" 
              active={state.mode === 'GAS_WRAPPER'} 
              onClick={() => setMode('GAS_WRAPPER')} 
            />
            <SidebarItem 
              icon={<Zap className="w-5 h-5" />} 
              label="Fitur (Feature)" 
              active={state.mode === 'FEATURES'} 
              onClick={() => setMode('FEATURES')} 
            />
          </nav>

          <div className="mt-auto pt-6 border-t border-zinc-100">
            <div className="bg-zinc-50 p-4 rounded-xl">
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">System Status</p>
              <div className="flex items-center gap-2 text-emerald-600">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-xs font-semibold">AI Engine Ready</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-bottom border-zinc-200 flex items-center justify-between px-4 sm:px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="lg:hidden p-2 text-zinc-500 hover:bg-zinc-100 rounded-lg">
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="font-bold text-zinc-800 hidden sm:block">
              {state.mode.replace('_', ' ')}
            </h2>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-zinc-100 rounded-full text-zinc-500">
              <Smartphone className="w-4 h-4" />
              <div className="w-px h-3 bg-zinc-300" />
              <Monitor className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase ml-1">Responsive</span>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-5xl mx-auto space-y-8 pb-12">
            <motion.div 
              key={state.mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h1 className="text-3xl font-black text-zinc-900 tracking-tight">
                  {state.mode === 'APP_SCRIPT' && "Generator Prompt App Script"}
                  {state.mode === 'BLOGGER_THEME' && "Generator Prompt Theme Blogger"}
                  {state.mode === 'CLONING_BLOG' && "Cloning Theme Blogspot"}
                  {state.mode === 'CLONING_WEB' && "Cloning Website System"}
                  {state.mode === 'WEB_TOOLS' && "Web Tools Generator"}
                  {state.mode === 'JS_WIDGET' && "JS Widget Blogger (100+)"}
                  {state.mode === 'GAS_WRAPPER' && "GAS Wrapper Theme Generator"}
                  {state.mode === 'FEATURES' && "Feature-Based Prompt"}
                </h1>
                <p className="text-zinc-500">Konfigurasikan kebutuhan Anda untuk menghasilkan prompt AI yang sempurna.</p>
              </div>

              {renderModeContent()}

              <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm space-y-4">
                <label className="block text-sm font-semibold text-zinc-700">Catatan / Deskripsi Tambahan (Opsional)</label>
                <textarea 
                  placeholder="Tambahkan detail khusus seperti warna dominan, gaya desain, atau alur kerja tertentu..."
                  className="w-full h-24 px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                  value={state.customDescription}
                  onChange={(e) => setState(prev => ({ ...prev, customDescription: e.target.value }))}
                />
              </div>

              <button
                onClick={generatePrompt}
                disabled={state.isGenerating || (state.mode !== 'FEATURES' && state.mode !== 'WEB_TOOLS' && !state.selectedType && !state.cloningTarget)}
                className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold text-lg hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 shadow-xl shadow-zinc-200"
              >
                {state.isGenerating ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Menghasilkan Prompt...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-6 h-6" />
                    <span>Generate Prompt</span>
                  </>
                )}
              </button>

              <AnimatePresence>
                {state.generatedPrompt && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-zinc-800 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        Prompt Berhasil Dibuat
                      </h3>
                      <button 
                        onClick={copyToClipboard}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-lg ${
                          copied 
                            ? 'bg-emerald-500 text-white shadow-emerald-100' 
                            : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'
                        }`}
                      >
                        {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? 'Copied!' : 'Copy Prompt'}
                      </button>
                    </div>
                    <div 
                      onClick={(e) => alert(e.currentTarget.innerText)}
                      className="bg-zinc-900 text-zinc-300 p-6 rounded-2xl font-mono text-sm leading-relaxed border border-white/10 shadow-2xl whitespace-pre-wrap max-h-[600px] overflow-y-auto custom-scrollbar-dark cursor-pointer hover:bg-zinc-800 transition-colors"
                    >
                      {state.generatedPrompt}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e4e4e7;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d4d4d8;
        }

        .custom-scrollbar-dark::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar-dark::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 10px;
        }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.2);
        }
      `}</style>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
        ${active 
          ? 'bg-indigo-50 text-indigo-700 font-bold shadow-sm' 
          : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'}
      `}
    >
      <span className={`${active ? 'text-indigo-600' : 'text-zinc-400 group-hover:text-zinc-600'}`}>
        {icon}
      </span>
      <span className="text-sm">{label}</span>
      {active && <ChevronRight className="w-4 h-4 ml-auto" />}
    </button>
  );
}
