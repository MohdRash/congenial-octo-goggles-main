

import React, { useState, useMemo, useEffect } from 'react';
import { KnowledgeArticle } from '../../types';
import Card from '../ui/Card';
import { CloseIcon, PencilIcon, TrashIcon } from '../ui/Icons';

interface KnowledgeBasePageProps {
    articles: KnowledgeArticle[];
    onSaveArticle: (article: KnowledgeArticle) => Promise<void>;
    onDeleteArticle: (articleId: string) => void;
}

const ArticleModal: React.FC<{
    article: KnowledgeArticle | null,
    onClose: () => void,
    onSave: (article: KnowledgeArticle) => Promise<void>
}> = ({ article, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        title: article?.title || '',
        category: article?.category || 'Sales Skills',
        content: article?.content || '',
        tags: article?.tags.join(', ') || ''
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({...prev, [e.target.name]: e.target.value}));
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const articleToSave: KnowledgeArticle = {
            id: article?.id || '',
            title: formData.title,
            category: formData.category,
            content: formData.content,
            tags: formData.tags.split(',').map(t => t.trim())
        };
        await onSave(articleToSave);
        setIsLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                 <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{article ? 'Edit Article' : 'Create New Article'}</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6"/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="title" value={formData.title} onChange={handleChange} placeholder="Title" className="form-input w-full" required/>
                    <input name="category" value={formData.category} onChange={handleChange} placeholder="Category" className="form-input w-full" required/>
                    <textarea name="content" value={formData.content} onChange={handleChange} placeholder="Content" className="form-textarea w-full" rows={6} required/>
                    <input name="tags" value={formData.tags} onChange={handleChange} placeholder="Tags (comma-separated)" className="form-input w-full"/>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-lg">Cancel</button>
                        <button type="submit" disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-400">
                            {isLoading ? 'Saving...' : 'Save Article'}
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
};


const ArticleCard: React.FC<{ article: KnowledgeArticle, onEdit: () => void, onDelete: () => void }> = ({ article, onEdit, onDelete }) => (
    <Card className="flex flex-col group">
        <div className="flex justify-between items-start">
            <h3 className="text-lg font-bold text-slate-800">{article.title}</h3>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={onEdit} className="p-1 text-slate-400 hover:text-indigo-600"><PencilIcon className="w-4 h-4"/></button>
                <button onClick={onDelete} className="p-1 text-slate-400 hover:text-red-600"><TrashIcon className="w-4 h-4"/></button>
            </div>
        </div>
        <p className="text-sm font-semibold text-indigo-600 my-1">{article.category}</p>
        <p className="text-slate-600 text-sm flex-grow mt-2">{article.content}</p>
        <div className="mt-4 flex flex-wrap gap-2">
            {article.tags.map(tag => (
                <span key={tag} className="px-2 py-1 text-xs font-medium rounded-full bg-slate-200 text-slate-700">
                    #{tag}
                </span>
            ))}
        </div>
    </Card>
);

const KnowledgeBasePage: React.FC<KnowledgeBasePageProps> = ({ articles, onSaveArticle, onDeleteArticle }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<KnowledgeArticle | null>(null);

  const filteredArticles = useMemo(() => {
    if (!searchTerm) {
      return articles;
    }
    const lowercasedTerm = searchTerm.toLowerCase();
    return articles.filter(
      (article) =>
        article.title.toLowerCase().includes(lowercasedTerm) ||
        article.content.toLowerCase().includes(lowercasedTerm) ||
        article.category.toLowerCase().includes(lowercasedTerm) ||
        article.tags.some(tag => tag.toLowerCase().includes(lowercasedTerm))
    );
  }, [searchTerm, articles]);

  const handleOpenModal = (article: KnowledgeArticle | null = null) => {
      setEditingArticle(article);
      setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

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
  
  const handleDelete = (articleId: string) => {
      if(window.confirm('Are you sure you want to delete this article?')) {
          onDeleteArticle(articleId);
      }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">Knowledge Base</h1>
        <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700">
            Create New Article
        </button>
      </div>
      <div>
        <input
          type="text"
          placeholder="Search articles, tags, or categories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-lg px-4 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArticles.length > 0 ? (
            filteredArticles.map(article => (
                <ArticleCard key={article.id} article={article} onEdit={() => handleOpenModal(article)} onDelete={() => handleDelete(article.id)} />
            ))
        ) : (
            <p className="text-slate-500 md:col-span-2 lg:col-span-3">No articles found for "{searchTerm}".</p>
        )}
      </div>
      {isModalOpen && <ArticleModal article={editingArticle} onClose={handleCloseModal} onSave={onSaveArticle} />}
    </div>
  );
};

export default KnowledgeBasePage;
