import React, { useState, useEffect, useRef } from 'react';
import { 
  FolderTree, 
  FileCode2, 
  Terminal as TerminalIcon, 
  Eye, 
  Play, 
  Save, 
  Download, 
  Plus, 
  Trash2, 
  Maximize2, 
  Minimize2, 
  X, 
  Bot, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Send, 
  Laptop,
  Globe,
  RotateCcw,
  Check,
  ChevronRight,
  File,
  FileJson,
  ShieldCheck,
  AlertCircle,
  Terminal,
  Code,
  Layers,
  History
} from 'lucide-react';
import JSZip from 'jszip';
import { DualCursorCoworkBrowser } from './DualCursorCoworkBrowser';
import { ThinkActObserveFlowchart, ReActPhase } from './ThinkActObserveFlowchart';

export interface CoworkFile {
  path: string;
  content: string;
}

export interface CoworkProject {
  id: string;
  name: string;
  description: string;
  icon: string;
  files: Record<string, string>;
}

interface ClaudeCoworkStudioProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToChat?: (prompt: string) => void;
  initialProjectId?: string;
}

export const ClaudeCoworkStudio: React.FC<ClaudeCoworkStudioProps> = ({
  isOpen,
  onClose,
  initialProjectId = 'orbi_agent',
}) => {
  const [projects, setProjects] = useState<CoworkProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>(initialProjectId);
  const [activeTab, setActiveTab] = useState<'editor' | 'terminal' | 'chrome' | 'preview'>('editor');
  const [files, setFiles] = useState<Record<string, string>>({});
  const [activeFilePath, setActiveFilePath] = useState<string>('');
  const [openFiles, setOpenFiles] = useState<string[]>([]);
  const [editorContent, setEditorContent] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(true);
  const [newFileName, setNewFileName] = useState<string>('');
  const [isAddingFile, setIsAddingFile] = useState<boolean>(false);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);

  // Global Cowork Agent Prompt State
  const [agentPrompt, setAgentPrompt] = useState<string>('');
  const [isAgentExecuting, setIsAgentExecuting] = useState<boolean>(false);
  const [lastAgentResult, setLastAgentResult] = useState<{
    explanation: string;
    filePath?: string;
    terminalOutput?: string;
    steps: string[];
    timestamp: number;
  } | null>(null);

  // Terminal state & Command History (with ArrowUp / ArrowDown navigation)
  const [terminalLogs, setTerminalLogs] = useState<Array<{ command: string; output: string; status: 'success' | 'failed'; time: string }>>([
    {
      command: 'init',
      output: 'Orbi AI Cowork Sandbox Terminal v2.4 (Ubuntu 22.04 LTS / Python 3.10.12 / Node.js 22.14)\nOrbi AI Agent faol loyiha bilan sinxronlashdi.\nMaslahat: Buyruqlar tarixini ko‘rish uchun terminalda ↑ va ↓ strelka tugmalaridan foydalaning.',
      status: 'success',
      time: '12:00:00',
    },
  ]);
  const [terminalInput, setTerminalInput] = useState<string>('');
  const [isTerminalRunning, setIsTerminalRunning] = useState<boolean>(false);
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  // Command History tracking
  const [commandHistory, setCommandHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('orbi_cowork_terminal_history');
      return saved ? JSON.parse(saved) : ['ls -la', 'python3 --version', 'node -v'];
    } catch {
      return ['ls -la', 'python3 --version', 'node -v'];
    }
  });
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const tempTerminalInputRef = useRef<string>('');

  // Agent Flowchart State (Think-Act-Observe cycle)
  const [cyclePhase, setCyclePhase] = useState<ReActPhase>('idle');
  const [isFlowchartCollapsed, setIsFlowchartCollapsed] = useState<boolean>(false);
  const [selectedPreviewPhase, setSelectedPreviewPhase] = useState<ReActPhase | null>(null);
  const [executingTaskTitle, setExecutingTaskTitle] = useState<string>('');

  // Load projects from server
  useEffect(() => {
    if (!isOpen) return;
    fetchProjects();
  }, [isOpen]);

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/cowork/projects');
      const data = await res.json();
      if (data.success && data.projects) {
        setProjects(data.projects);
        if (data.projects.length > 0) {
          const target = data.projects.find((p: any) => p.id === activeProjectId) || data.projects[0];
          loadProject(target.id);
        }
      }
    } catch (e) {
      console.warn("Failed to fetch cowork projects:", e);
    }
  };

  const loadProject = async (projectId: string) => {
    try {
      const res = await fetch(`/api/cowork/project/${projectId}`);
      const data = await res.json();
      if (data.success && data.project) {
        setActiveProjectId(projectId);
        setFiles(data.project.files || {});
        const fileKeys = Object.keys(data.project.files || {});
        if (fileKeys.length > 0) {
          const firstFile = fileKeys[0];
          setActiveFilePath(firstFile);
          setEditorContent(data.project.files[firstFile] || '');
          setOpenFiles([firstFile]);
          setIsSaved(true);
        } else {
          setActiveFilePath('');
          setEditorContent('');
          setOpenFiles([]);
        }
      }
    } catch (e) {
      console.warn("Failed to load project details:", e);
    }
  };

  const handleSelectProject = (projectId: string) => {
    setActiveProjectId(projectId);
    loadProject(projectId);
  };

  const handleSelectFile = (path: string) => {
    setActiveFilePath(path);
    setEditorContent(files[path] || '');
    setIsSaved(true);
    if (!openFiles.includes(path)) {
      setOpenFiles((prev) => [...prev, path]);
    }
    setActiveTab('editor');
  };

  const handleCloseFileTab = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = openFiles.filter((p) => p !== path);
    setOpenFiles(filtered);
    if (activeFilePath === path) {
      const nextFile = filtered[0] || '';
      setActiveFilePath(nextFile);
      if (nextFile) {
        setEditorContent(files[nextFile] || '');
      } else {
        setEditorContent('');
      }
    }
  };

  const handleSaveFile = async () => {
    if (!activeFilePath) return;
    try {
      const res = await fetch('/api/cowork/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeProjectId,
          path: activeFilePath,
          content: editorContent,
        }),
      });
      if (res.ok) {
        setFiles((prev) => ({ ...prev, [activeFilePath]: editorContent }));
        setIsSaved(true);
      }
    } catch (e) {
      console.warn("Save file warning:", e);
    }
  };

  const handleCreateFile = async () => {
    if (!newFileName.trim()) return;
    const cleanPath = newFileName.trim().replace(/^\/+/, '');
    const defaultBody = cleanPath.endsWith('.py')
      ? '# ' + cleanPath + '\nprint("Yangi dastur ishga tushdi")\n'
      : cleanPath.endsWith('.json')
      ? '{\n  "version": "1.0.0"\n}\n'
      : '// ' + cleanPath + '\nexport function main() {\n  console.log("Hello from ' + cleanPath + '");\n}\n';

    try {
      await fetch('/api/cowork/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeProjectId,
          path: cleanPath,
          content: defaultBody,
        }),
      });
      setFiles((prev) => ({ ...prev, [cleanPath]: defaultBody }));
      setOpenFiles((prev) => (prev.includes(cleanPath) ? prev : [...prev, cleanPath]));
      setActiveFilePath(cleanPath);
      setEditorContent(defaultBody);
      setNewFileName('');
      setIsAddingFile(false);
      setIsSaved(true);
      setActiveTab('editor');
    } catch (e) {
      console.warn("Create file error:", e);
    }
  };

  const handleDeleteFile = async (path: string) => {
    if (!confirm(`Haqiqatan ham "${path}" faylini o'chirmoqchimisiz?`)) return;
    try {
      await fetch('/api/cowork/file', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: activeProjectId, path }),
      });
      const updated = { ...files };
      delete updated[path];
      setFiles(updated);
      setOpenFiles((prev) => prev.filter((p) => p !== path));
      if (activeFilePath === path) {
        const remaining = Object.keys(updated);
        const next = remaining[0] || '';
        setActiveFilePath(next);
        setEditorContent(next ? updated[next] : '');
      }
    } catch (e) {
      console.warn("Delete file error:", e);
    }
  };

  const handleRunCommand = async (cmdToRun?: string) => {
    const cmd = cmdToRun || terminalInput.trim();
    if (!cmd || isTerminalRunning) return;

    // Track command in history if user entered it in terminal prompt
    if (!cmdToRun && terminalInput.trim()) {
      const cleanCmd = terminalInput.trim();
      setCommandHistory((prev) => {
        const filtered = prev.filter((c) => c !== cleanCmd);
        const updated = [...filtered, cleanCmd];
        try {
          localStorage.setItem('orbi_cowork_terminal_history', JSON.stringify(updated.slice(-100)));
        } catch {}
        return updated;
      });
      setHistoryIndex(-1);
      tempTerminalInputRef.current = '';
    }

    setIsTerminalRunning(true);
    if (!cmdToRun) setTerminalInput('');

    try {
      const res = await fetch('/api/cowork/run-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: cmd }),
      });
      const data = await res.json();
      const outputText = data.stdout || data.error || (data.exitCode === 0 ? "Bajarildi (0)" : "Xatolik bilan tugadi");

      setTerminalLogs((prev) => [
        ...prev,
        {
          command: cmd,
          output: outputText,
          status: data.exitCode === 0 ? 'success' : 'failed',
          time: new Date().toLocaleTimeString(),
        },
      ]);
    } catch (err: any) {
      setTerminalLogs((prev) => [
        ...prev,
        {
          command: cmd,
          output: 'Buyruq ijrosida tarmoq xatosi: ' + err?.message,
          status: 'failed',
          time: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setIsTerminalRunning(false);
      setTimeout(() => {
        terminalBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleRunActiveFile = () => {
    if (!activeFilePath) return;
    setActiveTab('terminal');
    if (activeFilePath.endsWith('.py')) {
      handleRunCommand(`python3 -c ${JSON.stringify(editorContent)}`);
    } else {
      handleRunCommand(`node -e ${JSON.stringify(editorContent)}`);
    }
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    const projName = projects.find((p) => p.id === activeProjectId)?.name || 'project';
    Object.entries(files).forEach(([fPath, fContent]) => {
      zip.file(fPath, fContent);
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_cowork.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SMART COWORK EXECUTION: Executes any command, creates real code, updates editor, terminal and Think-Act-Observe cycle!
  const handleSmartExecute = async (overridePrompt?: string) => {
    const task = (overridePrompt || agentPrompt).trim();
    if (!task || isAgentExecuting) return;

    setIsAgentExecuting(true);
    setExecutingTaskTitle(task);
    setAgentPrompt('');
    setCyclePhase('think');
    setIsFlowchartCollapsed(false);

    // Timed progressive transitions for real-time visualization:
    // 0s: THINK (planning)
    // ~900ms: ACT (coding)
    // ~2100ms: OBSERVE (sandbox test)
    const actTimer = setTimeout(() => {
      setCyclePhase((prev) => (prev === 'think' ? 'act' : prev));
    }, 900);

    const observeTimer = setTimeout(() => {
      setCyclePhase((prev) => (prev === 'act' ? 'observe' : prev));
    }, 2200);

    try {
      const res = await fetch('/api/cowork/smart-execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: task,
          projectId: activeProjectId,
          activeFilePath,
        }),
      });

      clearTimeout(actTimer);
      clearTimeout(observeTimer);
      setCyclePhase('observe');

      const data = await res.json();
      if (!data || !data.success) {
        throw new Error(data?.error || "Topshiriqni bajarishda nosozlik yuz berdi");
      }

      // 1. Update Project Files state
      const targetFilePath = data.filePath;
      const targetContent = data.fileContent;

      if (targetFilePath && targetContent !== undefined) {
        setFiles((prev) => ({
          ...prev,
          [targetFilePath]: targetContent,
        }));
        // Switch active file and open in editor
        setActiveFilePath(targetFilePath);
        setEditorContent(targetContent);
        setOpenFiles((prev) => (prev.includes(targetFilePath) ? prev : [...prev, targetFilePath]));
        setIsSaved(true);
      }

      // 2. If terminal command was executed, log it and append to terminal history
      if (data.terminalCommand && data.terminalOutput) {
        setTerminalLogs((prev) => [
          ...prev,
          {
            command: `[Agent] ${data.terminalCommand}`,
            output: data.terminalOutput,
            status: data.terminalStatus === 'failed' ? 'failed' : 'success',
            time: new Date().toLocaleTimeString(),
          },
        ]);

        // Add executed command to commandHistory
        const cmdStr = data.terminalCommand.trim();
        setCommandHistory((prev) => {
          const filtered = prev.filter((c) => c !== cmdStr);
          const updated = [...filtered, cmdStr];
          try {
            localStorage.setItem('orbi_cowork_terminal_history', JSON.stringify(updated.slice(-100)));
          } catch {}
          return updated;
        });
      }

      // 3. Mark Cycle Finished
      setCyclePhase('finish');
      setLastAgentResult({
        explanation: data.explanation || "Topshiriq muvaffaqiyatli bajarildi.",
        filePath: targetFilePath,
        terminalOutput: data.terminalOutput,
        steps: data.steps || [],
        timestamp: Date.now(),
      });

      // If user is in Chrome tab and task is web related, stay; otherwise switch to editor to see the new code!
      if (task.toLowerCase().includes('terminal') || task.toLowerCase().includes('ishlat')) {
        setActiveTab('terminal');
      } else if (task.toLowerCase().includes('chrome') || task.toLowerCase().includes('brauzer') || task.toLowerCase().includes('mishka')) {
        setActiveTab('chrome');
      } else {
        setActiveTab('editor');
      }
    } catch (err: any) {
      clearTimeout(actTimer);
      clearTimeout(observeTimer);
      console.warn("Smart execute error:", err);
      setCyclePhase('idle');
      setLastAgentResult({
        explanation: "Xatolik: " + (err?.message || "Server bilan aloqa uzildi"),
        steps: ["Topshiriqni qayta urinib ko'ring"],
        timestamp: Date.now(),
      });
    } finally {
      setIsAgentExecuting(false);
    }
  };

  const getFileIcon = (fileName: string) => {
    if (fileName.endsWith('.json')) return <FileJson className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    if (fileName.endsWith('.py')) return <Terminal className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
    if (fileName.endsWith('.html')) return <Globe className="w-3.5 h-3.5 text-orange-400 shrink-0" />;
    if (fileName.endsWith('.ts') || fileName.endsWith('.tsx')) return <FileCode2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
    if (fileName.endsWith('.md')) return <File className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    return <Code className="w-3.5 h-3.5 text-neutral-400 shrink-0" />;
  };

  if (!isOpen) return null;

  const currentProjectName = projects.find((p) => p.id === activeProjectId)?.name || 'Loyiha';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150">
      <div
        className={`w-full bg-[#0d0f18] border border-white/[0.12] rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ${
          isFullScreen ? 'h-full max-w-none rounded-none' : 'h-[92vh] max-w-7xl'
        }`}
      >
        {/* ============================================================== */}
        {/* 1. TOP HEADER: Brand, Project Switcher, Tabs, and Actions       */}
        {/* ============================================================== */}
        <div className="px-4 py-2.5 bg-[#141624] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 select-none">
          {/* Brand & Project Selector */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                <Laptop className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-sm text-white tracking-tight">Cowork & Code</span>
            </div>

            <div className="h-4 w-[1px] bg-white/10 hidden sm:block" />

            {/* Project Select Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-neutral-400 hidden sm:inline">Loyiha:</span>
              <select
                value={activeProjectId}
                onChange={(e) => handleSelectProject(e.target.value)}
                className="bg-[#1c1f2e] text-neutral-200 text-xs px-2.5 py-1 rounded-lg border border-white/10 outline-none font-medium cursor-pointer hover:border-amber-500/40"
              >
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name} ({Object.keys(proj.files || {}).length} ta fayl)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Unified 4 Mode Tabs */}
          <div className="flex items-center bg-[#1c1f2e] p-1 rounded-xl border border-white/[0.08] text-xs">
            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
                activeTab === 'editor'
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Kod Muharriri</span>
            </button>

            <button
              onClick={() => setActiveTab('terminal')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
                activeTab === 'terminal'
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <TerminalIcon className="w-3.5 h-3.5" />
              <span>Terminal</span>
            </button>

            <button
              onClick={() => setActiveTab('chrome')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
                activeTab === 'chrome'
                  ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white font-semibold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-orange-400" />
              <span>Chrome (Dual-Cursor)</span>
            </button>

            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
                activeTab === 'preview'
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Jonli Ko'rinish</span>
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsFlowchartCollapsed((prev) => !prev)}
              title="Agent Think-Act-Observe xaritasini ko'rish/yashirish"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                !isFlowchartCollapsed
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                  : 'bg-white/[0.05] text-neutral-300 hover:text-white border-white/10'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Think-Act-Observe</span>
            </button>

            <button
              onClick={handleRunActiveFile}
              title="Faol faylni terminalda yurgizish"
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition-all active:scale-95"
            >
              <Play className="w-3 h-3 fill-white" />
              <span className="hidden md:inline">Sinovdan o'tkazish</span>
            </button>

            <button
              onClick={handleDownloadZip}
              title="Butun loyihani ZIP qilib yuklab olish"
              className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/10 text-neutral-300 hover:text-white transition-all border border-white/10"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setIsFullScreen((prev) => !prev)}
              title={isFullScreen ? "Kichraytirish" : "To'liq ekran"}
              className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/10 text-neutral-300 hover:text-white transition-all border border-white/10"
            >
              {isFullScreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-red-500/20 hover:text-red-300 text-neutral-400 transition-all border border-white/10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. ALWAYS-VISIBLE GLOBAL COWORK AGENT COMMAND BAR               */}
        {/* ============================================================== */}
        <div className="bg-[#10121d] border-b border-white/[0.08] px-4 py-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            {/* Input row */}
            <div className="flex-1 flex items-center gap-2 bg-[#181a29] border border-amber-500/40 rounded-xl px-3 py-1.5 shadow-inner focus-within:border-amber-400 focus-within:ring-1 focus-within:ring-amber-500/30 transition-all">
              <Bot className="w-4 h-4 text-amber-400 shrink-0" />
              <input
                type="text"
                value={agentPrompt}
                onChange={(e) => setAgentPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSmartExecute()}
                placeholder="Orbi Agentiga topshiriq bering (masalan: 'Yangi kalkulyator yoz va ishlat', 'Parollarni tekshiruvchi skript yarat')..."
                disabled={isAgentExecuting}
                className="flex-1 bg-transparent text-white text-xs outline-none placeholder:text-neutral-500 font-sans"
              />
              <button
                onClick={() => handleSmartExecute()}
                disabled={isAgentExecuting || !agentPrompt.trim()}
                className="px-3.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-neutral-950 font-bold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                {isAgentExecuting ? (
                  <>
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                    <span>Ishlamoqda...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 fill-neutral-950" />
                    <span>Bajarish</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Action Prompt Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[11px]">
              <button
                onClick={() => handleSmartExecute("Kalkulyator dasturi yoz va terminalda sinovdan o'tkaz")}
                disabled={isAgentExecuting}
                className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-amber-500/40 text-neutral-300 hover:text-white transition-all shrink-0 cursor-pointer"
              >
                🚀 Kalkulyator dasturi
              </button>
              <button
                onClick={() => handleSmartExecute("Kiberxavfsizlik himoyasini tekshiruvchi laboratoriya skripti yoz")}
                disabled={isAgentExecuting}
                className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-amber-500/40 text-neutral-300 hover:text-white transition-all shrink-0 cursor-pointer"
              >
                🛡️ Kiberxavfsizlik testi
              </button>
              <button
                onClick={() => setActiveTab('chrome')}
                className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-orange-500/40 text-orange-300 hover:text-white transition-all shrink-0 cursor-pointer"
              >
                🌐 Chrome Dual-Cursor
              </button>
              <button
                onClick={handleRunActiveFile}
                className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-emerald-300 hover:text-white transition-all shrink-0 cursor-pointer"
              >
                ⚡ Terminalda ishlatish
              </button>
            </div>
          </div>

          {/* Real-time Agent Result Banner */}
          {lastAgentResult && (
            <div className="mt-2 p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs text-amber-200 animate-in fade-in">
              <div className="flex items-center gap-2 truncate">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-semibold text-white truncate">{lastAgentResult.explanation}</span>
                {lastAgentResult.filePath && (
                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-black/40 text-amber-300 border border-amber-500/20">
                    {lastAgentResult.filePath}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setActiveTab('editor')}
                  className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[11px] font-medium"
                >
                  Kodni ko'rish
                </button>
                <button
                  onClick={() => setActiveTab('terminal')}
                  className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[11px] font-medium"
                >
                  Terminal
                </button>
                <button
                  onClick={() => setLastAgentResult(null)}
                  className="p-0.5 text-neutral-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* 2.5. REAL-TIME THINK-ACT-OBSERVE AGENT FLOWCHART MAP            */}
        {/* ============================================================== */}
        <ThinkActObserveFlowchart
          currentPhase={cyclePhase}
          isExecuting={isAgentExecuting}
          activeTask={executingTaskTitle}
          lastResultExplanation={lastAgentResult?.explanation}
          activeFile={lastAgentResult?.filePath || activeFilePath}
          terminalCommand={terminalLogs[terminalLogs.length - 1]?.command}
          isCollapsed={isFlowchartCollapsed}
          onToggleCollapse={() => setIsFlowchartCollapsed((prev) => !prev)}
          selectedPreviewPhase={selectedPreviewPhase}
          onSelectPhasePreview={(phase) => setSelectedPreviewPhase(phase)}
        />

        {/* ============================================================== */}
        {/* 3. MAIN WORKSPACE BODY: Sidebar + Main Active Tab Area         */}
        {/* ============================================================== */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar: File Tree */}
          <div className="w-56 sm:w-64 bg-[#10121d] border-r border-white/[0.08] flex flex-col select-none">
            {/* Sidebar Title & Add File Button */}
            <div className="p-3 border-b border-white/[0.06] flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <FolderTree className="w-3.5 h-3.5 text-amber-400" />
                Fayllar ({Object.keys(files).length})
              </span>
              <button
                onClick={() => setIsAddingFile(true)}
                className="p-1 rounded hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
                title="Yangi fayl yaratish"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* New File Inline Input */}
            {isAddingFile && (
              <div className="p-2 border-b border-white/[0.06] bg-[#161824]">
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="fayl_nomi.py / test.ts"
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateFile()}
                  className="w-full bg-[#0d0e15] text-white text-xs px-2 py-1 rounded border border-amber-500/40 outline-none font-mono"
                  autoFocus
                />
                <div className="flex justify-end gap-1 mt-1.5">
                  <button
                    onClick={() => setIsAddingFile(false)}
                    className="px-2 py-0.5 text-[10px] text-neutral-400 hover:text-white"
                  >
                    Bekor
                  </button>
                  <button
                    onClick={handleCreateFile}
                    className="px-2 py-0.5 text-[10px] bg-amber-600 text-white rounded font-medium"
                  >
                    Yaratish
                  </button>
                </div>
              </div>
            )}

            {/* File List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {Object.keys(files).map((filePath) => {
                const isActive = activeFilePath === filePath;
                return (
                  <div
                    key={filePath}
                    onClick={() => handleSelectFile(filePath)}
                    className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-all ${
                      isActive
                        ? 'bg-amber-600/20 text-amber-200 border border-amber-500/30 font-medium shadow-sm'
                        : 'text-neutral-300 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {getFileIcon(filePath)}
                      <span className="truncate font-mono text-[11px]">{filePath}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFile(filePath);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-neutral-500 hover:text-red-400 transition-opacity"
                      title="Faylni o'chirish"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Bottom Project info */}
            <div className="p-3 border-t border-white/[0.06] text-[10px] text-neutral-400 font-mono">
              <span className="text-neutral-500 block">Faol Muhit:</span>
              <span className="text-neutral-200 font-semibold">{currentProjectName}</span>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col overflow-hidden bg-[#0a0b12]">
            {/* TAB 1: CODE EDITOR */}
            {activeTab === 'editor' && (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Editor Tab Headers */}
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#121420] px-2 select-none overflow-x-auto no-scrollbar">
                  <div className="flex items-center gap-1 pt-1">
                    {openFiles.map((openPath) => {
                      const isTabActive = activeFilePath === openPath;
                      return (
                        <div
                          key={openPath}
                          onClick={() => handleSelectFile(openPath)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-xs font-mono cursor-pointer border-t border-x transition-all ${
                            isTabActive
                              ? 'bg-[#0a0b12] text-white border-white/10 border-t-amber-500 font-semibold'
                              : 'bg-transparent text-neutral-400 border-transparent hover:text-white'
                          }`}
                        >
                          {getFileIcon(openPath)}
                          <span>{openPath.split('/').pop()}</span>
                          {!isSaved && isTabActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                          <button
                            onClick={(e) => handleCloseFileTab(openPath, e)}
                            className="hover:text-red-400 p-0.5 rounded ml-1"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 pb-1 pr-2">
                    <button
                      onClick={handleSaveFile}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-all ${
                        isSaved
                          ? 'bg-white/[0.04] text-neutral-400'
                          : 'bg-amber-600 hover:bg-amber-500 text-white shadow'
                      }`}
                    >
                      <Save className="w-3 h-3" />
                      <span>{isSaved ? 'Saqlangan' : 'Saqlash (Ctrl+S)'}</span>
                    </button>

                    <button
                      onClick={handleRunActiveFile}
                      className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-500/30"
                    >
                      <Play className="w-3 h-3" />
                      <span>Ishlatish</span>
                    </button>
                  </div>
                </div>

                {/* Code Textarea with Line Numbers */}
                <div className="flex-1 flex overflow-hidden font-mono text-xs">
                  {/* Line numbers column */}
                  <div className="w-12 py-3 bg-[#08090f] text-neutral-600 select-none text-right pr-3 border-r border-white/[0.05] overflow-hidden leading-relaxed">
                    {editorContent.split('\n').map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>

                  {/* Main textarea */}
                  <textarea
                    value={editorContent}
                    onChange={(e) => {
                      setEditorContent(e.target.value);
                      setIsSaved(false);
                    }}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                        e.preventDefault();
                        handleSaveFile();
                      }
                      if (e.key === 'Tab') {
                        e.preventDefault();
                        const start = e.currentTarget.selectionStart;
                        const end = e.currentTarget.selectionEnd;
                        const val = editorContent;
                        setEditorContent(val.substring(0, start) + '  ' + val.substring(end));
                        setTimeout(() => {
                          e.currentTarget.selectionStart = e.currentTarget.selectionEnd = start + 2;
                        }, 0);
                      }
                    }}
                    placeholder="// Kodni shu yerga yozing yoki yuqoridagi Orbi Agent maydoniga buyruq bering..."
                    className="flex-1 p-3 bg-transparent text-neutral-200 outline-none resize-none font-mono text-xs leading-relaxed overflow-y-auto selection:bg-amber-600/40"
                    spellCheck={false}
                  />
                </div>

                {/* Bottom Status bar */}
                <div className="flex items-center justify-between px-3 py-1 bg-[#090a10] border-t border-white/[0.06] text-[10px] text-neutral-500 font-mono">
                  <div className="flex items-center gap-3">
                    <span>Fayl: <span className="text-neutral-300">{activeFilePath || 'Tanlanmagan'}</span></span>
                    <span>Qatorlar: <span className="text-neutral-300">{editorContent.split('\n').length}</span></span>
                    <span>Belgilar: <span className="text-neutral-300">{editorContent.length}</span></span>
                  </div>
                  <div>UTF-8 • Production-Ready Cowork Engine</div>
                </div>
              </div>
            )}

            {/* TAB 2: INTERACTIVE TERMINAL */}
            {activeTab === 'terminal' && (
              <div className="flex-1 flex flex-col bg-[#07080d] font-mono text-xs overflow-hidden">
                {/* Terminal Header */}
                <div className="flex items-center justify-between px-3 py-1.5 bg-[#0e1017] border-b border-white/[0.08] select-none">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    <span className="text-neutral-300 font-semibold text-xs">orbi-agent@sandbox: ~/workspace</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      onClick={() => handleRunCommand('python3 --version && node -v')}
                      className="px-2 py-0.5 rounded bg-white/[0.05] hover:bg-white/10 text-neutral-300"
                    >
                      Versiyalar
                    </button>
                    <button
                      onClick={() => handleRunCommand('ls -la')}
                      className="px-2 py-0.5 rounded bg-white/[0.05] hover:bg-white/10 text-neutral-300"
                    >
                      Fayllar (ls)
                    </button>
                    <button
                      onClick={() => setTerminalLogs([])}
                      className="px-2 py-0.5 rounded bg-white/[0.05] hover:bg-white/10 text-neutral-400 hover:text-white"
                    >
                      Tozalash
                    </button>
                  </div>
                </div>

                {/* Terminal Logs Output */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {terminalLogs.map((log, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center gap-2 text-neutral-400 text-[11px]">
                        <span className="text-emerald-400">$</span>
                        <span className="text-white font-semibold">{log.command}</span>
                        <span className="text-[10px] text-neutral-600 ml-auto">{log.time}</span>
                      </div>
                      <pre className="text-neutral-300 whitespace-pre-wrap font-mono text-[11px] pl-3 border-l-2 border-white/10 py-1 bg-black/30 rounded-r">
                        {log.output}
                      </pre>
                    </div>
                  ))}

                  {isTerminalRunning && (
                    <div className="flex items-center gap-2 text-amber-400 text-xs">
                      <Clock className="w-3.5 h-3.5 animate-spin" />
                      <span>Buyruq bajarilmoqda...</span>
                    </div>
                  )}

                  <div ref={terminalBottomRef} />
                </div>

                {/* Terminal Input Prompt with ArrowUp / ArrowDown History */}
                <div className="p-2.5 bg-[#0a0b12] border-t border-white/[0.08] flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">$</span>
                    <input
                      type="text"
                      value={terminalInput}
                      onChange={(e) => {
                        setTerminalInput(e.target.value);
                        if (historyIndex !== -1) {
                          setHistoryIndex(-1);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleRunCommand();
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          if (commandHistory.length === 0) return;
                          if (historyIndex === -1) {
                            tempTerminalInputRef.current = terminalInput;
                          }
                          const nextIdx = historyIndex + 1 < commandHistory.length ? historyIndex + 1 : historyIndex;
                          setHistoryIndex(nextIdx);
                          const targetCmd = commandHistory[commandHistory.length - 1 - nextIdx];
                          if (targetCmd !== undefined) {
                            setTerminalInput(targetCmd);
                          }
                        } else if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          if (historyIndex > 0) {
                            const nextIdx = historyIndex - 1;
                            setHistoryIndex(nextIdx);
                            const targetCmd = commandHistory[commandHistory.length - 1 - nextIdx];
                            if (targetCmd !== undefined) {
                              setTerminalInput(targetCmd);
                            }
                          } else if (historyIndex === 0) {
                            setHistoryIndex(-1);
                            setTerminalInput(tempTerminalInputRef.current);
                          }
                        }
                      }}
                      placeholder="Terminal buyrug'ini yozing (↑ / ↓ strelkalar bilan tarixni ko'ring)..."
                      disabled={isTerminalRunning}
                      className="flex-1 bg-transparent text-white font-mono text-xs outline-none"
                    />

                    {commandHistory.length > 0 && (
                      <span className="text-[10px] text-neutral-400 font-mono hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.06]" title="↑ va ↓ strelka orqali buyruqlarni chaqiring">
                        <History className="w-2.5 h-2.5 text-amber-400" />
                        <span>↑↓ Tarix ({commandHistory.length})</span>
                      </span>
                    )}

                    <button
                      onClick={() => handleRunCommand()}
                      disabled={isTerminalRunning || !terminalInput.trim()}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-sans text-xs font-medium cursor-pointer"
                    >
                      Yuborish
                    </button>
                  </div>

                  {/* Quick recent history chips */}
                  {commandHistory.length > 0 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5 text-[10px]">
                      <span className="text-neutral-500 shrink-0 font-mono">Oxirgi:</span>
                      {commandHistory.slice(-4).reverse().map((cmd, cIdx) => (
                        <button
                          key={cIdx}
                          onClick={() => {
                            setTerminalInput(cmd);
                            setHistoryIndex(-1);
                          }}
                          className="px-2 py-0.5 rounded bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 text-neutral-300 hover:text-white font-mono truncate max-w-[150px] transition-colors"
                          title={`Tahrirlash uchun bosing: ${cmd}`}
                        >
                          {cmd}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: CHROME DUAL-CURSOR COWORK BROWSER */}
            {activeTab === 'chrome' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#0a0b12]">
                <div className="max-w-4xl mx-auto">
                  <DualCursorCoworkBrowser
                    currentUser={null}
                    onRunCustomTask={(prompt) => {
                      handleSmartExecute(prompt);
                    }}
                  />
                </div>
              </div>
            )}

            {/* TAB 4: LIVE WEB PREVIEW */}
            {activeTab === 'preview' && (
              <div className="flex-1 flex flex-col bg-[#0b0c13] overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 bg-[#12141e] border-b border-white/[0.08]">
                  <div className="flex items-center gap-2 flex-1 max-w-md">
                    <span className="text-neutral-400 text-xs">URL:</span>
                    <div className="flex-1 bg-black/40 px-3 py-1 rounded-lg border border-white/10 text-xs font-mono text-amber-300 truncate">
                      https://orbi-sandbox.internal/preview
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('editor')}
                    className="text-xs text-neutral-400 hover:text-white px-2 py-1"
                  >
                    Kodni tahrirlash
                  </button>
                </div>

                <div className="flex-1 flex items-center justify-center p-6 bg-[#08090f]">
                  <div className="w-full h-full max-w-4xl bg-white rounded-xl shadow-2xl overflow-hidden border border-white/20 flex flex-col text-neutral-900">
                    <div className="bg-neutral-100 px-4 py-2 border-b flex items-center gap-2 text-xs font-mono text-neutral-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                      <span className="ml-2 font-semibold text-neutral-800">
                        {currentProjectName}
                      </span>
                    </div>

                    <div className="flex-1 p-6 overflow-y-auto">
                      <h2 className="text-xl font-bold text-neutral-800 mb-2">
                        {currentProjectName}
                      </h2>
                      <p className="text-sm text-neutral-600 mb-4">
                        {projects.find((p) => p.id === activeProjectId)?.description || "Orbi Cowork loyihasi"}
                      </p>

                      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 mb-4 text-xs">
                        <span className="font-semibold text-amber-800 block mb-1">
                          🚀 Orbi Cowork Faol Loyihasi
                        </span>
                        Ushbu loyihada hozirda <strong>{Object.keys(files).length} ta</strong> fayl mavjud.
                        Yuqoridagi buyruq maydoniga topshiriq berish orqali yangi funksiyalar va kodlar qo'shishingiz mumkin.
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wider">Mavjud Fayllar:</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {Object.keys(files).map((f) => (
                            <div key={f} className="p-2 rounded-lg bg-neutral-50 border border-neutral-200 font-mono text-neutral-700">
                              {f}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
