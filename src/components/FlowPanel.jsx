/**
 * FlowPanel Component (Module 5: UI Renderer)
 * The right panel — displays the structured flow analysis result.
 * Shows two tabs: Human Flow and Developer Flow.
 */

import { useState } from 'react';

/**
 * Individual step item with animated entry
 * @param {{ step: string, index: number, type: 'human' | 'developer' }} props
 */
const FlowStep = ({ step, index, type }) => (
    <li
        className={`flow-step flow-step--${type}`}
        style={{ animationDelay: `${index * 60}ms` }}
    >
        <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
        <span className="step-text">{step}</span>
    </li>
);

/**
 * Empty state shown when no analysis has been run yet
 */
const EmptyState = () => (
    <div className="panel-empty-state" role="status" aria-live="polite">
        <div className="empty-icon">⟳</div>
        <h3 className="empty-title">Ready to Analyze</h3>
        <p className="empty-description">
            Select code in your editor and click <strong>Re-Analyze</strong> to see the flow.
        </p>
    </div>
);

/**
 * Loading state with animated skeleton
 */
const LoadingState = () => (
    <div className="panel-loading" role="status" aria-live="polite" aria-label="Analyzing code...">
        <div className="loading-spinner">
            <div className="spinner-ring"></div>
        </div>
        <p className="loading-title">Analyzing Flow...</p>
        <p className="loading-subtitle">AI is mapping out the execution path</p>
        <div className="loading-skeleton">
            {[80, 65, 90, 55, 75].map((w, i) => (
                <div key={i} className="skeleton-line" style={{ width: `${w}%`, animationDelay: `${i * 100}ms` }} />
            ))}
        </div>
    </div>
);

/**
 * Error state with clear action hint
 * @param {{ error: { title: string, description: string, action: string }, onRetry: Function }} props
 */
const ErrorState = ({ error, onRetry }) => (
    <div className="panel-error" role="alert" aria-live="assertive">
        <div className="error-icon">⚠</div>
        <h3 className="error-title">{error.title}</h3>
        <p className="error-description">{error.description}</p>
        <p className="error-action">{error.action}</p>
        {/* Show raw API detail when available — helps diagnose real errors */}
        {error.detail && (
            <details className="error-detail-block">
                <summary className="error-detail-summary">API Response Detail ▾</summary>
                <code className="error-detail-text">{error.detail}</code>
            </details>
        )}
        {onRetry && (
            <button id="retry-btn" className="retry-btn" onClick={onRetry}>
                Try Again
            </button>
        )}
    </div>
);

/**
 * Main FlowPanel component
 * @param {Object} props
 * @param {import('../hooks/useFlowAnalysis').FlowResult|null} props.result
 * @param {boolean} props.isLoading
 * @param {object|null} props.error
 * @param {Function} props.onRetry
 */
const FlowPanel = ({ result, isLoading, error, onRetry }) => {
    const [activeTab, setActiveTab] = useState('human');

    const renderContent = () => {
        if (isLoading) return <LoadingState />;
        if (error) return <ErrorState error={error} onRetry={onRetry} />;
        if (!result) return <EmptyState />;

        const steps = activeTab === 'human' ? result.humanFlow : result.developerFlow;
        const type = activeTab === 'human' ? 'human' : 'developer';

        return (
            <div className="flow-content" key={activeTab}>
                {steps.length === 0 ? (
                    <div className="no-steps-msg" role="status">
                        No steps found for this section. Try analyzing again.
                    </div>
                ) : (
                    <ol className="flow-steps-list" aria-label={`${activeTab === 'human' ? 'Human' : 'Developer'} flow steps`}>
                        {steps.map((step, i) => (
                            <FlowStep key={i} step={step} index={i} type={type} />
                        ))}
                    </ol>
                )}
            </div>
        );
    };

    return (
        <div className="flow-panel">
            {/* Panel Header */}
            <div className="panel-header">
                <div className="panel-title-group">
                    <span className="panel-icon">◈</span>
                    <h2 className="panel-title">Flow Analysis</h2>
                </div>

                {/* Tab switcher — only visible when there's a result */}
                {result && !isLoading && !error && (
                    <div className="tab-switcher" role="tablist" aria-label="Flow type">
                        <button
                            id="human-flow-tab"
                            role="tab"
                            aria-selected={activeTab === 'human'}
                            aria-controls="human-flow-panel"
                            className={`tab-btn ${activeTab === 'human' ? 'tab-btn--active tab-btn--human' : ''}`}
                            onClick={() => setActiveTab('human')}
                        >
                            <span className="tab-dot tab-dot--human"></span>
                            Human Flow
                        </button>
                        <button
                            id="developer-flow-tab"
                            role="tab"
                            aria-selected={activeTab === 'developer'}
                            aria-controls="developer-flow-panel"
                            className={`tab-btn ${activeTab === 'developer' ? 'tab-btn--active tab-btn--developer' : ''}`}
                            onClick={() => setActiveTab('developer')}
                        >
                            <span className="tab-dot tab-dot--developer"></span>
                            Dev Flow
                        </button>
                    </div>
                )}
            </div>

            {/* Tab description badge */}
            {result && !isLoading && !error && (
                <div className="tab-description">
                    {activeTab === 'human' ? (
                        <span className="tab-desc-badge tab-desc-badge--human">
                            🟢 Simple, non-technical cause → effect explanation
                        </span>
                    ) : (
                        <span className="tab-desc-badge tab-desc-badge--developer">
                            🔵 Technical execution steps with function &amp; API calls
                        </span>
                    )}
                </div>
            )}

            {/* Content area */}
            <div
                id={activeTab === 'human' ? 'human-flow-panel' : 'developer-flow-panel'}
                role="tabpanel"
                aria-labelledby={activeTab === 'human' ? 'human-flow-tab' : 'developer-flow-tab'}
                className="panel-body"
            >
                {renderContent()}
            </div>

            {/* Footer info when result is shown or empty */}
            <div className="panel-footer">
                <span className="footer-info">
                    {result ? `${result.humanFlow.length} human / ${result.developerFlow.length} dev steps` : 'Waiting for input...'}
                </span>
                <span className="powered-badge-footer">Powered by Gemini AI</span>
                {result?.fallback && (
                    <span className="footer-warning">⚠ Results may vary</span>
                )}
            </div>
        </div>
    );
};

export default FlowPanel;
