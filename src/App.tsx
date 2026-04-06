import React, { useState } from 'react';
import { CodeEditor } from './components/CodeEditor';

const SAMPLE_CODE = `def saudar_usuario(nome):
    # Exibe uma saudação personalizada
    return f"Olá, {nome}!"

print(saudar_usuario("Pythonista"))

# Testando condicionais e loops
idade = 18
if idade >= 18:
    print("Você é adulto.")
else:
    print("Você é menor de idade.")

for i in range(3):
    print(i)
`;

export default function App() {
  const [activeTab, setActiveTab] = useState('editor');
  const [code, setCode] = useState(SAMPLE_CODE);

  return (
    <div className="bg-[#0e0e0e] text-[#ffffff] min-h-screen flex flex-col md:flex-row overflow-hidden font-sans">
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 h-full flex-col py-8 bg-[#131313] w-64 z-50 border-r border-white/5">
        <div className="px-6 mb-10 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#00e3fd] flex items-center justify-center">
            <span className="material-symbols-outlined text-[#004d57] text-lg">terminal</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#81ecff]">Python Mastery</h2>
            <p className="text-[11px] text-[#adaaaa] uppercase tracking-widest">Logic & Flow</p>
          </div>
        </div>
        
        <nav className="flex-1 space-y-2">
          <a className="flex items-center gap-3 text-[#adaaaa] pl-4 hover:text-[#81ecff] hover:bg-[#201f1f] transition-all duration-300 py-2 group" href="#">
            <span className="material-symbols-outlined text-sm">school</span>
            <span className="font-semibold text-sm">Introduction</span>
          </a>
          <a className="flex items-center gap-3 text-[#adaaaa] pl-4 hover:text-[#81ecff] hover:bg-[#201f1f] transition-all duration-300 py-2 group" href="#">
            <span className="material-symbols-outlined text-sm">code</span>
            <span className="font-semibold text-sm">Variables</span>
          </a>
          <a className="flex items-center gap-3 text-[#81ecff] border-l-2 border-[#81ecff] bg-transparent pl-4 py-2" href="#">
            <span className="material-symbols-outlined text-sm">alt_route</span>
            <span className="font-semibold text-sm">Conditionals & Functions</span>
          </a>
        </nav>
        
        <div className="mt-auto px-6 space-y-4">
          <button className="w-full py-3 bg-[#201f1f] text-[#81ecff] font-bold text-xs rounded-lg hover:bg-[#262626] transition-colors shadow-[0_0_15px_rgba(129,236,255,0.1)] hover:shadow-[0_0_25px_rgba(129,236,255,0.2)]">
            Continue Learning
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col h-screen relative">
        
        {/* Header */}
        <header className="flex justify-between items-center px-6 h-16 w-full bg-[#0e0e0e] z-40 border-b border-white/5">
          <div className="flex items-center gap-3 md:hidden">
            <span className="material-symbols-outlined text-[#81ecff]">terminal</span>
            <h1 className="text-lg font-black tracking-tighter text-[#81ecff]">PythonTutor</h1>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <h1 className="text-xl font-black text-[#81ecff] tracking-tighter">Python Tutor</h1>
            <nav className="flex items-center gap-6">
              <a className="text-[#adaaaa] hover:text-[#81ecff] transition-colors text-[10px] uppercase tracking-wider" href="#">Modules</a>
              <a className="text-[#adaaaa] hover:text-[#81ecff] transition-colors text-[10px] uppercase tracking-wider" href="#">Documentation</a>
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-[#131313] rounded-full border border-white/5">
              <span className="material-symbols-outlined text-sm text-[#777575]">search</span>
              <input className="bg-transparent border-none text-xs focus:ring-0 text-[#adaaaa] w-32 outline-none" placeholder="Search..." type="text" />
            </div>
            <div className="w-8 h-8 rounded-full bg-[#201f1f] flex items-center justify-center overflow-hidden border border-white/5">
              <img alt="User profile" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDpXDKhZZ4WCeA7PsZOfJfP9XJiNNf9qt-Wvei9318nNZwf5XEv4jqAaXDnpaMx4rJTlJuvxNt7O51jM5L0YbRz1Rq4V3Cb3_1uXWJVnCbVjRXO2ku9xXyA7ERFF9Io8o1K4fQYf_ysg4jbF2NkYxHTvBIIE6Q45M8xnq8EfrWhJ9lv7HkUT9r4mvjGcbdzOCqdNzeNvoLfDNsgyGqqIUFSgcPi_8sJ5jr-h0keCz-ZaBrU5uhyDkjKCuvDKIS3SHOsBYUkexlUdOWV" />
            </div>
          </div>
        </header>

        {/* Editor Canvas */}
        <main className="flex-1 overflow-auto p-4 md:p-8 relative flex flex-col gap-6 pb-24 md:pb-8">
          <div className="hidden md:flex justify-between items-end mb-2">
            <div>
              <h2 className="text-2xl font-bold text-white">Interactive Editor</h2>
              <p className="text-[#adaaaa] text-sm mt-1 max-w-2xl">Click on any keyword, function, or operator to see its pedagogical definition.</p>
            </div>
            <button className="px-4 py-2 border border-[#81ecff] text-[#81ecff] hover:bg-[#81ecff]/10 transition-all rounded text-sm font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
              Run Script
            </button>
          </div>
          
          <CodeEditor code={code} setCode={setCode} />
          
          {/* Mobile Run Button */}
          <button className="md:hidden w-full py-3 bg-[#81ecff]/10 border border-[#81ecff] text-[#81ecff] font-bold text-sm rounded-lg flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
            Run Script
          </button>
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden bg-[#0e0e0e] shadow-[0_-40px_40px_rgba(0,0,0,0.4)] fixed bottom-0 w-full z-40 h-20 flex justify-around items-center px-4 border-t border-white/5">
          <button onClick={() => setActiveTab('learn')} className={`flex flex-col items-center justify-center transition-colors ${activeTab === 'learn' ? 'text-[#81ecff]' : 'text-[#adaaaa] hover:text-[#81ecff]'}`}>
            <span className="material-symbols-outlined">school</span>
            <span className="text-[11px] font-medium uppercase tracking-wider mt-1">Learn</span>
          </button>
          <button onClick={() => setActiveTab('editor')} className={`flex flex-col items-center justify-center transition-colors ${activeTab === 'editor' ? 'text-[#81ecff]' : 'text-[#adaaaa] hover:text-[#81ecff]'}`}>
            <span className="material-symbols-outlined">code</span>
            <span className="text-[11px] font-medium uppercase tracking-wider mt-1">Editor</span>
          </button>
          <button onClick={() => setActiveTab('output')} className={`flex flex-col items-center justify-center transition-colors ${activeTab === 'output' ? 'text-[#81ecff]' : 'text-[#adaaaa] hover:text-[#81ecff]'}`}>
            <span className="material-symbols-outlined">terminal</span>
            <span className="text-[11px] font-medium uppercase tracking-wider mt-1">Output</span>
          </button>
          <button onClick={() => setActiveTab('docs')} className={`flex flex-col items-center justify-center transition-colors ${activeTab === 'docs' ? 'text-[#81ecff]' : 'text-[#adaaaa] hover:text-[#81ecff]'}`}>
            <span className="material-symbols-outlined">description</span>
            <span className="text-[11px] font-medium uppercase tracking-wider mt-1">Docs</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
