/**
 * App.jsx — Root Application Component
 * Composes all modules together:
 * - Toolbar (Module 1: Command Handler trigger)
 * - CodeEditor (Module 2: Code Extractor)
 * - useFlowAnalysis hook (orchestrator)
 * - FlowPanel (Module 5: UI Renderer)
 * - SettingsModal (API key configuration)
 * - ApiKeyBanner (configuration notice)
 */

import { useState, useCallback, useEffect } from 'react';
import Toolbar from './components/Toolbar';
import CodeEditor from './components/CodeEditor';
import FlowPanel from './components/FlowPanel';
import SettingsModal from './components/SettingsModal';
import ApiKeyBanner from './components/ApiKeyBanner';
import { useFlowAnalysis } from './hooks/useFlowAnalysis';
import { hasApiKey } from './services/aiService';

function App() {
  // Code editor state
  const [code, setCode] = useState('');

  // Toggle for source code panel (hidden by default in extension mode)
  const [showSource, setShowSource] = useState(false);

  // Settings modal visibility
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Track whether API key is configured (re-evaluated after settings save)
  const [apiKeyConfigured, setApiKeyConfigured] = useState(hasApiKey);

  // Core analysis state managed by the hook
  const { result, isLoading, error, analyze, reset } = useFlowAnalysis();

  /**
   * Triggered by the Toolbar "Explain Flow" button.
   * Module 1: Command Handler
   */
  const handleAnalyze = useCallback(() => {
    analyze(code);
  }, [code, analyze]);

  /**
   * Called when user saves a new API key from the SettingsModal.
   * Re-checks key availability and clears any key-related errors.
   */
  const handleApiKeySaved = useCallback(() => {
    setApiKeyConfigured(hasApiKey());
    // If the error was about missing key, reset it
    if (error?.title?.includes('API Key')) {
      reset();
    }
  }, [error, reset]);

  /**
   * Keyboard shortcut: Ctrl/Cmd + Enter to trigger analysis
   */
  useEffect(() => {
    const handleShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleAnalyze();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [handleAnalyze]);

  /**
   * VS Code Extension Integration:
   * On mount, check if code was injected by VS Code.
   */
  useEffect(() => {
    if (window.SELECTED_CODE && window.SELECTED_CODE.trim() !== '') {
      const injectedCode = window.SELECTED_CODE;
      setCode(injectedCode);
      // Automatically trigger analysis for injected code
      analyze(injectedCode);
      // In extension mode, keep source section hidden by default
      setShowSource(false);
    } else {
      // In web mode, show editor by default
      setShowSource(true);
    }
  }, [analyze]);

  return (
    <div className="app-root">
      {/* Top navigation bar */}
      <Toolbar
        onAnalyze={handleAnalyze}
        onOpenSettings={() => setSettingsOpen(true)}
        isLoading={isLoading}
        hasCode={code.trim().length > 0}
      />

      {/* API key warning banner */}
      <ApiKeyBanner
        show={!apiKeyConfigured}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Main layout adapts for extension focus */}
      <main className={`app-main ${!showSource ? 'app-main--full-flow' : ''}`} role="main">
        {/* Source panel toggle (only when minimized) */}
        {!showSource && (
          <button
            className="source-toggle-btn"
            onClick={() => setShowSource(true)}
            aria-label="Show source code"
            title="View Code"
          >
            <span className="source-toggle-icon">&lt;/&gt;</span>
          </button>
        )}

        {/* Left: Code input panel (collapsible) */}
        {showSource && (
          <section className="editor-section animate-in-right" aria-label="Code input section">
            <div className="section-header-compact">
              <span className="section-title-compact">Source Code</span>
              <button className="close-panel-btn" onClick={() => setShowSource(false)} aria-label="Minimize source panel">✕</button>
            </div>
            <CodeEditor
              value={code}
              onChange={setCode}
              isLoading={isLoading}
            />
          </section>
        )}

        {/* Dynamic divider/spacer in extension mode */}
        {showSource && (
          <div className="panel-divider" role="separator" aria-hidden="true">
            <div className="divider-line"></div>
            <div className="divider-arrow">→</div>
            <div className="divider-line"></div>
          </div>
        )}

        {/* Right: Flow output panel (primary focus) */}
        <section className={`flow-section ${!showSource ? 'flow-section--expanded' : ''}`} aria-label="Flow analysis output section">
          <FlowPanel
            result={result}
            isLoading={isLoading}
            error={error}
            onRetry={handleAnalyze}
          />
        </section>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSave={handleApiKeySaved}
      />

      {/* Watermark branding */}
      <div className="app-watermark" aria-hidden="true">
        CreatedBYNJ5.0
      </div>
    </div>
  );
}

export default App;
