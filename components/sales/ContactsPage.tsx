

import React, { useContext, useMemo, useState, useCallback, useEffect } from 'react';
import { Contact, Deal } from '../../types';
import { UserContext } from '../../contexts/UserContext';
import Card from '../ui/Card';
import { SparklesIcon, CloseIcon, PencilIcon, TrashIcon } from '../ui/Icons';
import { getAccountSummary } from '../../services/geminiService';

interface ContactsPageProps {
    contacts: Contact[];
    deals: Deal[];
    onSaveContact: (contact: Contact) => Promise<void>;
    onDeleteContact: (contactId: string) => void;
}

const AddEditContactModal: React.FC<{
    onClose: () => void;
    onSave: (contact: Contact) => Promise<void>;
    ownerId: string;
    contactToEdit: Contact | null;
}> = ({ onClose, onSave, ownerId, contactToEdit }) => {
    const [contact, setContact] = useState<Omit<Contact, 'id' | 'dealIds'>>({
        name: '', email: '', phone: '', companyName: '', ownerId
    });
    const [isLoading, setIsLoading] = useState(false);
    
    const isEditing = !!contactToEdit;

    useEffect(() => {
        if(isEditing){
            setContact(contactToEdit);
        }
    }, [isEditing, contactToEdit]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setContact(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const contactData = isEditing ? { ...contactToEdit, ...contact } : { ...contact, id: '', dealIds: [] };
        await onSave(contactData as Contact);
        setIsLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{isEditing ? 'Edit Contact' : 'Add New Contact'}</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6"/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="name" value={contact.name} onChange={handleChange} placeholder="Full Name" required className="w-full form-input" />
                    <input name="email" type="email" value={contact.email} onChange={handleChange} placeholder="Email" required className="w-full form-input" />
                    <input name="companyName" value={contact.companyName} onChange={handleChange} placeholder="Company Name" required className="w-full form-input" />
                    <input name="phone" value={contact.phone} onChange={handleChange} placeholder="Phone" className="w-full form-input" />
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-lg">Cancel</button>
                        <button type="submit" disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-400">
                            {isLoading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Add Contact')}
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
};


const ContactsPage: React.FC<ContactsPageProps> = ({ contacts, deals, onSaveContact, onDeleteContact }) => {
  const { currentUser } = useContext(UserContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedContactId, setExpandedContactId] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [contactSummaries, setContactSummaries] = useState<{[key: string]: string}>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  const myContacts = useMemo(() => {
    if (!currentUser) return [];
    return contacts.filter(c => c.ownerId === currentUser.id);
  }, [contacts, currentUser]);

  const filteredContacts = useMemo(() => {
    return myContacts.filter(contact => 
        contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.companyName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [myContacts, searchTerm]);
  
  const handleOpenModal = (contact: Contact | null = null) => {
    setEditingContact(contact);
    setIsModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setEditingContact(null);
    setIsModalOpen(false);
  };
  
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            handleCloseModal();
        }
    };
    if (isModalOpen) {
        document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
        document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen]);


  const handleDelete = (contact: Contact) => {
      if (window.confirm(`Are you sure you want to delete ${contact.name}?`)) {
          onDeleteContact(contact.id);
      }
  };

  const handleRowClick = (contactId: string) => {
    setExpandedContactId(prev => prev === contactId ? null : contactId);
  };

  const handleGenerateSummary = useCallback(async (contactId: string) => {
    const contact = myContacts.find(c => c.id === contactId);
    if (!contact) return;
    
    setLoadingSummary(true);
    const relatedDeals = deals.filter(d => contact.dealIds.includes(d.id));
    try {
        const summary = await getAccountSummary(contact.name, relatedDeals);
        setContactSummaries(prev => ({...prev, [contactId]: summary}));
    } catch (e) {
        console.error(e);
        setContactSummaries(prev => ({...prev, [contactId]: "Error generating summary."}));
    } finally {
        setLoadingSummary(false);
    }
  }, [myContacts, deals]);

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">My Contacts</h1>
        <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors">
          Add New Contact
        </button>
      </div>
      <div>
        <input
          type="text"
          placeholder="Search contacts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md px-4 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
      <Card className="overflow-x-auto no-scrollbar">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="p-3 text-sm font-semibold text-slate-500">Name</th>
              <th className="p-3 text-sm font-semibold text-slate-500">Company</th>
              <th className="p-3 text-sm font-semibold text-slate-500">Email & Phone</th>
              <th className="p-3 text-sm font-semibold text-slate-500">Linked Deals</th>
              <th className="p-3 text-sm font-semibold text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredContacts.length > 0 ? (
              filteredContacts.map(contact => (
                <React.Fragment key={contact.id}>
                  <tr 
                      className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="p-3 font-medium text-slate-800 cursor-pointer" onClick={() => handleRowClick(contact.id)}>{contact.name}</td>
                    <td className="p-3 text-slate-600 cursor-pointer" onClick={() => handleRowClick(contact.id)}>{contact.companyName}</td>
                    <td className="p-3 text-slate-600 cursor-pointer" onClick={() => handleRowClick(contact.id)}>
                        <a href={`mailto:${contact.email}`} className="text-indigo-600 hover:underline block">{contact.email}</a>
                        <span className="text-xs text-slate-500">{contact.phone}</span>
                    </td>
                    <td className="p-3 text-slate-600 text-sm cursor-pointer" onClick={() => handleRowClick(contact.id)}>
                      {contact.dealIds.map(id => deals.find(d => d.id === id)?.title).join(', ')}
                    </td>
                    <td className="p-3 text-slate-600">
                      <button onClick={() => handleOpenModal(contact)} className="p-1 text-slate-500 hover:text-indigo-600"><PencilIcon className="w-4 h-4"/></button>
                      <button onClick={() => handleDelete(contact)} className="p-1 text-slate-500 hover:text-red-600"><TrashIcon className="w-4 h-4"/></button>
                    </td>
                  </tr>
                  {expandedContactId === contact.id && (
                      <tr className="bg-slate-50">
                          <td colSpan={5} className="p-4">
                              <h4 className="font-bold text-slate-700">AI Account Summary</h4>
                               <div className="mt-2 text-sm text-slate-600 bg-white p-3 rounded-md">
                                  {loadingSummary && <p className="animate-pulse">Generating summary...</p>}
                                  {!loadingSummary && (contactSummaries[contact.id] || contact.accountSummary) && <p>{contactSummaries[contact.id] || contact.accountSummary}</p>}
                                  {!loadingSummary && !(contactSummaries[contact.id] || contact.accountSummary) && (
                                       <button onClick={() => handleGenerateSummary(contact.id)} className="flex items-center text-indigo-600 font-semibold">
                                          <SparklesIcon className="w-4 h-4 mr-1"/> Generate Summary
                                       </button>
                                  )}
                              </div>
                          </td>
                      </tr>
                  )}
                </React.Fragment>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center p-6 text-slate-500">
                  You haven't added any contacts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      {isModalOpen && <AddEditContactModal onClose={handleCloseModal} onSave={onSaveContact} ownerId={currentUser.id} contactToEdit={editingContact} />}
    </div>
  );
};

export default ContactsPage;