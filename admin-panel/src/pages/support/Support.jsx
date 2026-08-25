import { useState, useEffect, useCallback, memo } from 'react';
import { Mail, Phone, Plus, Edit2, Trash2, HelpCircle, Check, X, ShieldAlert } from 'lucide-react';
import supportService from '../../services/supportService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/modals/Modal';
import ConfirmDialog from '../../components/modals/ConfirmDialog';

const Support = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modal State
    const [showFormModal, setShowFormModal] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedContact, setSelectedContact] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        label: '',
        email: '',
        phone: '',
        whatsapp: '',
        is_active: true
    });

    const fetchContacts = useCallback(async (signal) => {
        try {
            setLoading(true);
            setError(null);
            const response = await supportService.getAllSupportContacts({ signal, forceRefresh: true });
            setContacts(response.data);
        } catch (err) {
            console.error('Error fetching support contacts:', err);
            setError('Failed to load support contacts. Please check database connection.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        fetchContacts(controller.signal);
        return () => controller.abort();
    }, [fetchContacts]);

    const handleOpenAdd = () => {
        setSelectedContact(null);
        setFormData({
            label: 'Customer Support',
            email: '',
            phone: '',
            whatsapp: '',
            is_active: true
        });
        setShowFormModal(true);
    };

    const handleOpenEdit = (contact) => {
        setSelectedContact(contact);
        setFormData({
            label: contact.label || '',
            email: contact.email || '',
            phone: contact.phone || '',
            whatsapp: contact.whatsapp || '',
            is_active: contact.is_active !== undefined ? contact.is_active : true
        });
        setShowFormModal(true);
    };

    const handleOpenDelete = (contact) => {
        setSelectedContact(contact);
        setShowDeleteDialog(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!formData.email || !formData.phone) {
            setError('Email and Phone are required.');
            return;
        }

        try {
            if (selectedContact) {
                // Update
                await supportService.updateSupportContact(selectedContact.id, formData);
            } else {
                // Create
                await supportService.createSupportContact(formData);
            }
            setShowFormModal(false);
            fetchContacts();
        } catch (err) {
            console.error('Error saving support contact:', err);
            setError('Failed to save support contact.');
        }
    };

    const handleConfirmDelete = async () => {
        if (!selectedContact) return;
        try {
            await supportService.deleteSupportContact(selectedContact.id);
            setShowDeleteDialog(false);
            fetchContacts();
        } catch (err) {
            console.error('Error deleting support contact:', err);
            setError('Failed to delete support contact.');
        }
    };

    const handleToggleActive = async (contact) => {
        try {
            await supportService.updateSupportContact(contact.id, {
                ...contact,
                is_active: !contact.is_active
            });
            fetchContacts();
        } catch (err) {
            console.error('Error toggling status:', err);
            setError('Failed to update status.');
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-display text-slate-900">Support Contacts</h1>
                    <p className="text-slate-600 mt-1">Manage contact directories displayed to customers for support.</p>
                </div>
                <Button onClick={handleOpenAdd} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" /> Add Support Contact
                </Button>
            </div>

            {error && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm font-medium flex items-center gap-3">
                    <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0" />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto text-rose-500 hover:text-rose-700">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            {loading ? (
                <Card className="flex items-center justify-center py-16">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-10 h-10 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin"></div>
                        <p className="text-slate-500 text-sm font-medium">Fetching support contacts...</p>
                    </div>
                </Card>
            ) : (
                <Card padding="none" className="overflow-hidden border border-slate-100">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="text-left py-3.5 px-4 text-slate-500 font-semibold uppercase text-xs">Label</th>
                                    <th className="text-left py-3.5 px-4 text-slate-500 font-semibold uppercase text-xs">Email</th>
                                    <th className="text-left py-3.5 px-4 text-slate-500 font-semibold uppercase text-xs">Phone</th>
                                    <th className="text-left py-3.5 px-4 text-slate-500 font-semibold uppercase text-xs">WhatsApp</th>
                                    <th className="text-left py-3.5 px-4 text-slate-500 font-semibold uppercase text-xs">Status</th>
                                    <th className="text-right py-3.5 px-4 text-slate-500 font-semibold uppercase text-xs">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {contacts.length > 0 ? (
                                    contacts.map((contact) => (
                                        <tr key={contact.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="py-4 px-4 font-semibold text-slate-900">{contact.label}</td>
                                            <td className="py-4 px-4 text-slate-600">
                                                <div className="flex items-center gap-1.5">
                                                    <Mail className="h-4 w-4 text-slate-400" />
                                                    <span>{contact.email}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-slate-600">
                                                <div className="flex items-center gap-1.5">
                                                    <Phone className="h-4 w-4 text-slate-400" />
                                                    <span>{contact.phone}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-slate-600">
                                                {contact.whatsapp ? (
                                                    <span className="font-mono text-xs">{contact.whatsapp}</span>
                                                ) : (
                                                    <span className="text-slate-400">—</span>
                                                )}
                                            </td>
                                            <td className="py-4 px-4">
                                                <button
                                                    onClick={() => handleToggleActive(contact)}
                                                    className="focus:outline-none"
                                                    title="Click to toggle status"
                                                >
                                                    <StatusBadge
                                                        status={contact.is_active ? 'active' : 'inactive'}
                                                        customLabel={contact.is_active ? 'Active' : 'Inactive'}
                                                    />
                                                </button>
                                            </td>
                                            <td className="py-4 px-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => handleOpenEdit(contact)}
                                                        className="!p-2"
                                                        title="Edit Contact"
                                                    >
                                                        <Edit2 className="h-3.5 w-3.5 text-slate-600" />
                                                    </Button>
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => handleOpenDelete(contact)}
                                                        className="!p-2"
                                                        title="Delete Contact"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center">
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <HelpCircle className="h-10 w-10 text-slate-300" />
                                                <h3 className="font-semibold text-slate-700 text-sm">No Support Contacts</h3>
                                                <p className="text-xs text-slate-400">Click the button above to add a support helpline.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {/* Add / Edit Form Modal */}
            <Modal
                isOpen={showFormModal}
                onClose={() => setShowFormModal(false)}
                title={selectedContact ? 'Edit Support Contact' : 'Add Support Contact'}
                size="md"
            >
                <form onSubmit={handleFormSubmit} className="space-y-4 pt-2">
                    <Input
                        label="Support Label"
                        value={formData.label}
                        onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
                        placeholder="e.g. Customer Support, Host Helpline"
                        required
                    />
                    <Input
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="support@domain.com"
                        required
                    />
                    <Input
                        label="Phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="e.g. +91 99999 88888"
                        required
                    />
                    <Input
                        label="WhatsApp Number (Optional)"
                        type="tel"
                        value={formData.whatsapp}
                        onChange={(e) => setFormData(prev => ({ ...prev, whatsapp: e.target.value }))}
                        placeholder="e.g. +91 99999 88888"
                    />

                    <div className="flex items-center gap-3 py-2 border-t border-slate-100">
                        <input
                            type="checkbox"
                            id="is_active"
                            checked={formData.is_active}
                            onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                            className="h-5 w-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        />
                        <label htmlFor="is_active" className="text-sm font-medium text-slate-700 select-none cursor-pointer">
                            Mark contact as Active
                        </label>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                        <Button variant="secondary" type="button" onClick={() => setShowFormModal(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">
                            {selectedContact ? 'Save Changes' : 'Create Contact'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirm dialog */}
            <ConfirmDialog
                isOpen={showDeleteDialog}
                onClose={() => setShowDeleteDialog(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Support Contact"
                message={`Are you sure you want to delete "${selectedContact?.label}"? This action cannot be undone.`}
                actionName="Delete"
                variant="danger"
            />
        </div>
    );
};

export default memo(Support);
