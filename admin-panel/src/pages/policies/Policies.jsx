import { useState, useEffect, useCallback, memo } from 'react';
import { FileText, Save, Info, Eye, Edit3, Check, ShieldAlert, X } from 'lucide-react';
import policyService from '../../services/policyService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import StatusBadge from '../../components/common/StatusBadge';

const POLICY_TYPES = [
    { type: 'privacy', label: 'Privacy Policy' },
    { type: 'terms', label: 'Terms of Service' },
    { type: 'security', label: 'Safety & Security' },
    { type: 'cancellation', label: 'Cancellation Policy' },
    { type: 'refund', label: 'Refund Policy' }
];

// Simple regex-based markdown parser to HTML for previewing
const parseMarkdown = (markdown) => {
    if (!markdown) return '';
    let html = markdown
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    // Headers
    html = html.replace(/^### (.*$)/gim, '<h4 class="text-sm font-bold text-slate-800 mt-4 mb-2">$1</h4>');
    html = html.replace(/^## (.*$)/gim, '<h3 class="text-base font-bold text-slate-900 mt-5 mb-2.5 border-b border-slate-100 pb-1">$1</h3>');
    html = html.replace(/^# (.*$)/gim, '<h2 class="text-xl font-bold text-slate-900 mt-6 mb-3">$1</h2>');

    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-900">$1</strong>');

    // Lists
    html = html.replace(/^\u2022 (.*$)/gim, '<li class="ml-4 list-disc text-slate-600 mb-1">$1</li>');
    html = html.replace(/^\* (.*$)/gim, '<li class="ml-4 list-disc text-slate-600 mb-1">$1</li>');
    html = html.replace(/^- (.*$)/gim, '<li class="ml-4 list-disc text-slate-600 mb-1">$1</li>');

    // Paragraphs
    html = html.split('\n\n').map(p => {
        if (p.trim().startsWith('<h') || p.trim().startsWith('<li')) {
            return p;
        }
        return `<p class="text-sm text-slate-600 leading-relaxed mb-3">${p.replace(/\n/g, '<br/>')}</p>`;
    }).join('\n');

    return html;
};

const Policies = () => {
    const [selectedType, setSelectedType] = useState('privacy');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Policy Content State
    const [policyData, setPolicyData] = useState({
        title: '',
        content: '',
        is_published: true
    });

    // Editor vs Preview Tab State
    const [activeSubTab, setActiveSubTab] = useState('edit');

    const fetchPolicy = useCallback(async (type, signal) => {
        try {
            setLoading(true);
            setError(null);
            setSuccess(null);
            const response = await policyService.getPolicyByType(type, { signal });
            if (response.data) {
                setPolicyData({
                    title: response.data.title || '',
                    content: response.data.content || '',
                    is_published: response.data.is_published !== undefined ? response.data.is_published : true
                });
            } else {
                // Initialize template for type
                const defaultLabel = POLICY_TYPES.find(p => p.type === type)?.label || 'Policy';
                setPolicyData({
                    title: defaultLabel,
                    content: `# ${defaultLabel}\n\nAdd your content here using markdown format.\n\n## Section 1\n- Detail bullet 1\n- Detail bullet 2`,
                    is_published: false
                });
            }
        } catch (err) {
            console.error('Error fetching policy:', err);
            setError('Failed to fetch policy detail from server.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        fetchPolicy(selectedType, controller.signal);
        return () => controller.abort();
    }, [selectedType, fetchPolicy]);

    const handleSave = async (e) => {
        e.preventDefault();
        if (!policyData.title || !policyData.content) {
            setError('Title and Content are required.');
            return;
        }

        try {
            setSaving(true);
            setError(null);
            setSuccess(null);
            await policyService.updatePolicy(selectedType, policyData);
            setSuccess('Policy successfully saved and updated.');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error saving policy:', err);
            setError('Failed to update policy to remote database.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold font-display text-slate-900">Legal Agreements & Policies</h1>
                <p className="text-slate-600 mt-1">Manage public documents, guidelines, privacy controls, and legal statements.</p>
            </div>

            {error && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm font-medium flex items-center gap-3 animate-fadeIn">
                    <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0" />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto text-rose-500 hover:text-rose-700">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            {success && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-sm font-medium flex items-center gap-3 animate-fadeIn">
                    <Check className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>{success}</span>
                    <button onClick={() => setSuccess(null)} className="ml-auto text-emerald-500 hover:text-emerald-700">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Policy Tab Menu */}
                <div className="lg:w-64 shrink-0">
                    <Card padding="p-2" className="border border-slate-100">
                        <nav className="space-y-1">
                            {POLICY_TYPES.map((policy) => (
                                <button
                                    key={policy.type}
                                    onClick={() => setSelectedType(policy.type)}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${selectedType === policy.type
                                            ? 'bg-blue-600 text-white shadow-sm font-semibold'
                                            : 'text-slate-700 hover:bg-slate-50'
                                        }`}
                                >
                                    <FileText className="h-4 w-4 shrink-0" />
                                    <span>{policy.label}</span>
                                </button>
                            ))}
                        </nav>
                    </Card>
                </div>

                {/* Content & Editor Area */}
                <div className="flex-1">
                    {loading ? (
                        <Card className="flex items-center justify-center py-24">
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-10 h-10 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin"></div>
                                <p className="text-slate-500 text-sm">Loading policy content...</p>
                            </div>
                        </Card>
                    ) : (
                        <Card className="border border-slate-100 space-y-4">
                            <form onSubmit={handleSave} className="space-y-4">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                                    <div className="flex items-center gap-3">
                                        <StatusBadge
                                            status={policyData.is_published ? 'active' : 'inactive'}
                                            customLabel={policyData.is_published ? 'Published' : 'Draft'}
                                        />
                                        <span className="text-xs font-mono text-slate-400 uppercase">
                                            Type ID: {selectedType}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setActiveSubTab('edit')}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${activeSubTab === 'edit'
                                                    ? 'bg-slate-100 text-slate-800'
                                                    : 'text-slate-500 hover:text-slate-900'
                                                }`}
                                        >
                                            <Edit3 className="h-3.5 w-3.5" /> Edit Raw
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setActiveSubTab('preview')}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${activeSubTab === 'preview'
                                                    ? 'bg-slate-100 text-slate-800'
                                                    : 'text-slate-500 hover:text-slate-900'
                                                }`}
                                        >
                                            <Eye className="h-3.5 w-3.5" /> Preview Render
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <Input
                                        label="Policy Document Title"
                                        value={policyData.title}
                                        onChange={(e) => setPolicyData(prev => ({ ...prev, title: e.target.value }))}
                                        placeholder="e.g. Host Terms & Conditions"
                                        required
                                    />

                                    {activeSubTab === 'edit' ? (
                                        <div className="space-y-1">
                                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                                                Document Content (Markdown Supported)
                                            </label>
                                            <textarea
                                                value={policyData.content}
                                                onChange={(e) => setPolicyData(prev => ({ ...prev, content: e.target.value }))}
                                                placeholder="# Agreement Title&#10;&#10;## Section&#10;- Bullet point"
                                                className="w-full min-h-[350px] p-4 font-mono text-sm border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-slate-300 transition-all bg-slate-50/50"
                                                required
                                            />
                                        </div>
                                    ) : (
                                        <div className="space-y-1">
                                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                                                Rendered Document View
                                            </label>
                                            <div
                                                className="w-full min-h-[350px] p-6 border border-slate-150 rounded-2xl bg-white overflow-y-auto max-h-[500px]"
                                                dangerouslySetInnerHTML={{ __html: parseMarkdown(policyData.content) }}
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="checkbox"
                                            id="is_published"
                                            checked={policyData.is_published}
                                            onChange={(e) => setPolicyData(prev => ({ ...prev, is_published: e.target.checked }))}
                                            className="h-5 w-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                                        />
                                        <label htmlFor="is_published" className="text-sm font-medium text-slate-700 select-none cursor-pointer">
                                            Publish to Application Client
                                        </label>
                                    </div>

                                    <Button type="submit" disabled={saving} className="flex items-center gap-2">
                                        <Save className="h-4 w-4" />
                                        {saving ? 'Saving...' : 'Update Agreement Document'}
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default memo(Policies);
