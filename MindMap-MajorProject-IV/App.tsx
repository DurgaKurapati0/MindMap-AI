
import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import * as pdfjsLib from 'pdfjs-dist';
import Sidebar from './components/Sidebar';
import MindMapGraph from './components/MindMapGraph';
import SummaryView from './components/SummaryView';
import DashboardView from './components/DashboardView';
import AuthView from './components/AuthView';
import { processTextToMindMap } from './services/geminiService';
import { ProcessingStep, MindMapData, SavedMap, ViewType } from './types';

// PDF Worker configuration
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('HOME');
  const [activeStep, setActiveStep] = useState<ProcessingStep>(ProcessingStep.IDLE);
  const [inputText, setInputText] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [result, setResult] = useState<MindMapData | null>(null);
  const [history, setHistory] = useState<SavedMap[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isCurrentResultSaved, setIsCurrentResultSaved] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
 const fetchMindMaps = async () => {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const res = await fetch("http://localhost:5000/api/mindmaps", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    const normalized: SavedMap[] = data.map((item: any) => ({
      id: item._id,
      title: item.title,
      date: new Date(item.createdAt).toLocaleDateString(),
      previewSnippet: item.inputText?.slice(0, 100) + "...",
      data: item.result,   // 🔑 THIS FIXES HISTORY CLICK
    }));

    setHistory(normalized);
  } catch (err) {
    console.error("Failed to fetch mind maps");
  }
};


  useEffect(() => {
  const storedUser = localStorage.getItem("mindmap_user");
  const token = localStorage.getItem("token");

  if (storedUser && token) {
    setUser(JSON.parse(storedUser));
    setIsAuthenticated(true);
    fetchMindMaps();
  }
}, []);


  const handleLogin = (userData: { name: string; email: string }) => {
  setUser(userData);
  setIsAuthenticated(true);
  localStorage.setItem("mindmap_user", JSON.stringify(userData));
  setCurrentView("HOME");
  fetchMindMaps();
};


  const handleLogout = () => {
  setIsAuthenticated(false);
  setUser(null);
  localStorage.removeItem("mindmap_user");
  localStorage.removeItem("token");
  setResult(null);
  setInputText('');
  setUrlInput('');
  setIsUrlMode(false);
  setHistory([]);
  setCurrentView('HOME');
  setActiveStep(ProcessingStep.IDLE);
  setError(null);
};


  const handleProcess = async (textToProcess?: string) => {
    //const text = textToProcess || inputText;
    const rawText = textToProcess || inputText;

const text = rawText
  .replace(/\n+/g, " ")
  .replace(/\s+/g, " ")
  .trim();
    if (!text.trim()) return;

    setError(null);
    setIsCurrentResultSaved(false);
    setActiveStep(ProcessingStep.CLEANING);
    setCurrentView('RESULTS');
    
    try {
      setTimeout(() => setActiveStep(ProcessingStep.NLP_EXTRACTION), 800);
      setTimeout(() => setActiveStep(ProcessingStep.EMBEDDING), 1600);
      setTimeout(() => setActiveStep(ProcessingStep.GRAPH_BUILDING), 2400);

      const data = await processTextToMindMap(text);
      setResult(data);
      setActiveStep(ProcessingStep.COMPLETED);
    } catch (err: any) {
      setError(err.message || "An error occurred during analysis.");
      setActiveStep(ProcessingStep.ERROR);
    }
  };

  const handleProcessUrl = async () => {
    if (!urlInput.trim()) return;
    setActiveStep(ProcessingStep.CLEANING);
    setCurrentView('RESULTS');
    
    try {
      setTimeout(() => setActiveStep(ProcessingStep.NLP_EXTRACTION), 800);
      setTimeout(() => setActiveStep(ProcessingStep.EMBEDDING), 1600);
      setTimeout(() => setActiveStep(ProcessingStep.GRAPH_BUILDING), 2400);
      
      await new Promise(r => setTimeout(r, 3000));
      const simulatedText = `Extracted intelligence from ${urlInput}: The modern digital landscape is shifting towards interconnected data models. Knowledge graphs allow users to see hierarchical and associative relationships. This URL suggests that cross-domain learning is the key to mastering complex subjects quickly. Semantic analysis of these pages reveals a focus on efficiency and AI-driven productivity tools.`;
      setInputText(simulatedText);
      handleProcess(simulatedText);
    } catch (err) {
      setError("Failed to fetch URL content.");
      setActiveStep(ProcessingStep.ERROR);
    }
  };

  const handleSaveToDashboard = async () => {
  if (!result || isCurrentResultSaved) return;

  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    await fetch("http://localhost:5000/api/mindmaps", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: result.title,
        inputText,
        result,
      }),
    });

    setIsCurrentResultSaved(true);
    fetchMindMaps();
  } catch (err) {
    alert("Failed to save mind map");
  }
};


  const handleNew = () => {
    setResult(null);
    setInputText('');
    setUrlInput('');
    setIsUrlMode(false);
    setActiveStep(ProcessingStep.IDLE);
    setError(null);
    setIsCurrentResultSaved(false);
    setCurrentView('HOME');
  };
const handleGoToDashboard = () => {
  setCurrentView('DASHBOARD');
};

useEffect(() => {
  console.log("🔁 currentView changed to:", currentView);
}, [currentView]);


const handleSelectHistory = (map: SavedMap) => {
  console.log("SAVED MAP:", map);
  setResult(map.data);
  setIsCurrentResultSaved(true);
  setActiveStep(ProcessingStep.COMPLETED);
  setInputText(map.previewSnippet);
  setCurrentView('RESULTS');
};



  const handleFileUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type === "text/plain") {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setInputText(text);
        handleProcess(text);
      };
      reader.readAsText(file);
    } else if (file.type === "application/pdf") {
      try {
        setActiveStep(ProcessingStep.CLEANING);
        const reader = new FileReader();
        reader.onload = async (e) => {
          const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
          const pdf = await pdfjsLib.getDocument(typedarray).promise;
          let fullText = "";
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            const strings = content.items.map((item: any) => item.str);
            fullText += strings.join(" ") + "\n";
          }
          setInputText(fullText);
          handleProcess(fullText);
        };
        reader.readAsArrayBuffer(file);
      } catch (err) {
        setError("Failed to parse PDF content.");
        setActiveStep(ProcessingStep.ERROR);
      }
    }
    event.target.value = '';
  };

  const handleExport = async () => {
    const element = document.getElementById('mindmap-container');
    if (!element) return;
    try {
      const canvas = await html2canvas(element, { scale: 2 });
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement('a');
      link.download = `${result?.title?.replace(/\s+/g, '_') || 'mindmap'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      alert("Failed to export image.");
    }
  };

  const renderProcessingOverlay = () => {
    const steps = [
      { id: ProcessingStep.CLEANING, label: "Cleaning & Data Preparation" },
      { id: ProcessingStep.NLP_EXTRACTION, label: "Neural Concept Extraction" },
      { id: ProcessingStep.EMBEDDING, label: "Semantic Relationship Vectoring" },
      { id: ProcessingStep.GRAPH_BUILDING, label: "Mapping Knowledge Topology" }
    ];

    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
        <div className="relative w-20 h-20 mb-12">
          <div className="absolute inset-0 border-[3px] border-gray-100 rounded-full"></div>
          <div className="absolute inset-0 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <i className="fas fa-microchip text-blue-600 text-xl animate-pulse"></i>
          </div>
        </div>
        
        <div className="mb-12">
          <h2 className="text-2xl font-black text-gray-900 mb-2 uppercase tracking-tight">Intelligence Synthesis</h2>
          <p className="text-gray-400 text-sm font-medium">Transforming raw data into structured visual knowledge</p>
        </div>
        
        <div className="w-full max-w-sm space-y-6">
          {steps.map((step, idx) => {
            const currentIdx = steps.findIndex(s => s.id === activeStep);
            const isCompleted = currentIdx > idx;
            const isActive = activeStep === step.id;

            return (
              <div key={idx} className="flex items-center gap-5 text-left group">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-black transition-all duration-300 ${
                  isCompleted ? 'bg-emerald-50 text-emerald-500 border border-emerald-100' : 
                  isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-gray-50 text-gray-300 border border-gray-100'
                }`}>
                  {isCompleted ? <i className="fas fa-check"></i> : idx + 1}
                </div>
                <div className="flex-1">
                  <span className={`text-[11px] font-black uppercase tracking-[0.15em] transition-colors duration-300 ${
                    isActive ? 'text-blue-700' : isCompleted ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {step.label}
                  </span>
                  {isActive && (
                    <div className="mt-1 h-0.5 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 animate-[loading-bar_2s_infinite]"></div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
        <style>{`
          @keyframes loading-bar {
            0% { width: 0%; transform: translateX(-100%); }
            50% { width: 100%; transform: translateX(0%); }
            100% { width: 0%; transform: translateX(100%); }
          }
        `}</style>
      </div>
    );
  };

  if (!isAuthenticated) {
    return <AuthView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-white flex">
      <Sidebar 
        history={history} 
        onSelectMap={handleSelectHistory} 
        onNewMap={handleNew}
        onGoToDashboard={handleGoToDashboard}
        onLogout={handleLogout}
        currentView={currentView}
        userName={user?.name || 'User'}
      />
      
      <main className="flex-1 ml-72 p-8 max-w-5xl mx-auto w-full">
        {currentView === 'DASHBOARD' && (
          <DashboardView history={history} onSelectMap={handleSelectHistory} onNewMap={handleNew} />
        )}

        {currentView === 'HOME' && (
          <div className="py-12">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">New Analysis</h1>
            
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6 mb-8">
          

              {!isUrlMode ? (
                <div>
                  <textarea
                    className="w-full h-64 p-4 border border-gray-200 rounded-lg focus:border-blue-500 outline-none transition-all resize-none mb-4 bg-white text-gray-800 placeholder-gray-400"
                    placeholder="Enter or paste text content..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                  <div className="flex justify-between items-center">
                    <button 
                      onClick={handleFileUploadClick}
                      className="text-xs font-bold text-gray-400 hover:text-blue-600 uppercase tracking-widest"
                    >
                      <i className="fas fa-file-upload mr-2"></i> Upload File
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".txt,.pdf"/>
                    <button
                      onClick={() => handleProcess()}
                      disabled={!inputText.trim()}
                      className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-700 disabled:opacity-30 transition-all"
                    >
                      Generate Mind Map
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Web Address</label>
                    <input 
                      type="url"
                      autoFocus
                      className="w-full p-4 border border-gray-200 rounded-lg focus:border-blue-500 outline-none transition-all bg-white text-gray-800"
                      placeholder="https://example.com/article"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      onClick={handleProcessUrl}
                      disabled={!urlInput.trim()}
                      className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-700 disabled:opacity-30 transition-all"
                    >
                      Analyze URL
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {currentView === 'RESULTS' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {result && (
              <div className="flex justify-between items-center border-b pb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{result.title}</h2>
                  <p className="text-gray-400 text-xs mt-1 uppercase tracking-widest font-bold">{result.isGraphSuitable ? 'Mind Map' : 'Summary'}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSaveToDashboard} disabled={isCurrentResultSaved} className="px-3 py-1.5 bg-gray-50 text-gray-600 rounded-md text-xs font-bold hover:bg-gray-100 disabled:opacity-50">
                    {isCurrentResultSaved ? 'Saved' : 'Save'}
                  </button>
                  <button onClick={handleNew} className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-xs font-bold hover:bg-blue-700">
                    New Analysis
                  </button>
                </div>
              </div>
            )}

            {result && result.isGraphSuitable ? (
  <div className="space-y-8">
    <MindMapGraph data={result} />
    {result.summary && (
      <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
        <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-widest">Synthesis</h3>
        <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
          {result.summary}
        </p>
      </div>
    )}
  </div>
) : (
  result && (
    <SummaryView
      summary={result.summary || "No summary available for this saved mind map."}
      title={result.title}
      rejectionReason={result.rejectionReason}
    />
  )
)}

          </div>
        )}

        {activeStep !== ProcessingStep.IDLE && activeStep !== ProcessingStep.COMPLETED && activeStep !== ProcessingStep.ERROR && renderProcessingOverlay()}

        {activeStep === ProcessingStep.ERROR && (
          <div className="text-center py-20">
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-exclamation text-lg"></i>
            </div>
            <h3 className="text-lg font-bold mb-1">Process failed</h3>
            <p className="text-sm text-gray-500 mb-6">{error}</p>
            <button onClick={handleNew} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold text-sm">Restart</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
