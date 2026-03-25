/**
 * Toolbar Component
 * Top navigation bar with the brand logo, "Explain Flow" trigger button,
 * and API key configuration hint.
 */

/**
 * @param {Object} props
 * @param {Function} props.onAnalyze - Triggers the flow analysis
 * @param {boolean} props.isLoading - Disables the button during analysis
 * @param {boolean} props.hasCode - Controls button state
 */
const Toolbar = ({ onAnalyze, onOpenSettings, isLoading, hasCode }) => {
    return (
        <header className="toolbar" role="banner">
            {/* Brand */}
            <div className="brand">
                <div className="brand-logo" aria-hidden="true">
                    <span className="brand-logo-inner">FL</span>
                </div>
                <div className="brand-text">
                    <span className="brand-name">FlowLens</span>
                </div>
            </div>

            {/* Actions */}
            <div className="toolbar-actions">
                <button
                    className="settings-btn-inline"
                    onClick={onOpenSettings}
                    aria-label="Open Settings"
                    title="Configure API Key"
                >
                    <span className="settings-icon">⚙</span>
                </button>
                <button
                    id="explain-flow-btn"
                    className={`explain-btn ${isLoading ? 'explain-btn--loading' : ''} ${!hasCode && !isLoading ? 'explain-btn--disabled' : ''}`}
                    onClick={onAnalyze}
                    disabled={isLoading}
                    aria-label={isLoading ? 'Analyzing code, please wait...' : 'Explain Flow'}
                    title={!hasCode ? 'Paste or write code first' : 'Analyze selected code'}
                >
                    {isLoading ? (
                        <>
                            <span className="btn-spinner" aria-hidden="true"></span>
                            Analyzing...
                        </>
                    ) : (
                        <>
                            <span className="btn-icon" aria-hidden="true">◈</span>
                            Re-Analyze
                        </>
                    )}
                </button>
            </div>
        </header>
    );
};

export default Toolbar;
