
import React, { useState } from 'react';
import type { Clipping, Client, Media } from '../types';
import { Sentiment } from '../types';
import Modal from './Modal';

interface ClippingsProps {
  clippings: Clipping[];
  setClippings: React.Dispatch<React.SetStateAction<Clipping[]>>;
  clients: Client[];
}

const ClippingForm: React.FC<{
    currentClipping: Partial<Clipping> | null;
    clients: Client[];
    onSave: (clipping: Clipping) => void;
    onCancel: () => void;
}> = ({ currentClipping, clients, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Partial<Clipping>>(
        currentClipping || { sentiment: Sentiment.Neutral, isFrontPage: false, hasCallout: false, media: [] }
    );
    const [mediaLink, setMediaLink] = useState('');


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleAddMedia = () => {
        if (mediaLink.trim()) {
            const newMedia: Media = {
                type: 'link',
                name: mediaLink.substring(0, 50),
                url: mediaLink
            };
            setFormData(prev => ({ ...prev, media: [...(prev.media || []), newMedia] }));
            setMediaLink('');
        }
    };
    
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const newMedia: Media = {
                    type: file.type.startsWith('image') ? 'image' : (file.type.startsWith('video') ? 'video' : 'audio'),
                    name: file.name,
                    url: reader.result as string
                };
                setFormData(prev => ({ ...prev, media: [...(prev.media || []), newMedia] }));
            };
            reader.readAsDataURL(file);
        }
    }
    
    const handleRemoveMedia = (index: number) => {
        setFormData(prev => ({...prev, media: prev.media?.filter((_, i) => i !== index)}));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Basic validation
        if (!formData.subject || !formData.clientId || !formData.publicationDate || !formData.outletName) {
            alert('Por favor, preencha os campos obrigatórios: Assunto, Cliente, Data e Veículo.');
            return;
        }
        onSave({
            id: formData.id || Date.now().toString(),
            subject: formData.subject,
            clientId: formData.clientId,
            publicationDate: formData.publicationDate,
            outletName: formData.outletName,
            section: formData.section || '',
            category: formData.category || '',
            sentiment: formData.sentiment || Sentiment.Neutral,
            isFrontPage: formData.isFrontPage || false,
            hasCallout: formData.hasCallout || false,
            journalistName: formData.journalistName || '',
            pageNumber: formData.pageNumber || '',
            media: formData.media || [],
        });
    };

    return (
         <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium">Assunto</label>
                    <input type="text" name="subject" value={formData.subject || ''} onChange={handleChange} className="mt-1 w-full form-input" required/>
                </div>
                <div>
                    <label className="block text-sm font-medium">Cliente</label>
                    <select name="clientId" value={formData.clientId || ''} onChange={handleChange} className="mt-1 w-full form-select" required>
                        <option value="">Selecione um cliente</option>
                        {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium">Data de Publicação</label>
                    <input type="date" name="publicationDate" value={formData.publicationDate || ''} onChange={handleChange} className="mt-1 w-full form-input" required/>
                </div>
                <div>
                    <label className="block text-sm font-medium">Nome do Veículo</label>
                    <input type="text" name="outletName" value={formData.outletName || ''} onChange={handleChange} className="mt-1 w-full form-input" required/>
                </div>
                <div>
                    <label className="block text-sm font-medium">Seção/Editoria</label>
                    <input type="text" name="section" value={formData.section || ''} onChange={handleChange} className="mt-1 w-full form-input"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium">Categoria</label>
                    <input type="text" name="category" value={formData.category || ''} onChange={handleChange} className="mt-1 w-full form-input"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium">Sentimento</label>
                    <select name="sentiment" value={formData.sentiment} onChange={handleChange} className="mt-1 w-full form-select">
                        {Object.values(Sentiment).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium">Nome do Jornalista</label>
                    <input type="text" name="journalistName" value={formData.journalistName || ''} onChange={handleChange} className="mt-1 w-full form-input"/>
                </div>
                <div>
                    <label className="block text-sm font-medium">Página</label>
                    <input type="text" name="pageNumber" value={formData.pageNumber || ''} onChange={handleChange} className="mt-1 w-full form-input"/>
                </div>
                <div className="flex items-center space-x-4">
                     <div className="flex items-center">
                        <input id="isFrontPage" name="isFrontPage" type="checkbox" checked={formData.isFrontPage} onChange={handleChange} className="h-4 w-4 text-primary focus:ring-primary border-slate-300 rounded"/>
                        <label htmlFor="isFrontPage" className="ml-2 block text-sm text-slate-900">Capa</label>
                    </div>
                     <div className="flex items-center">
                        <input id="hasCallout" name="hasCallout" type="checkbox" checked={formData.hasCallout} onChange={handleChange} className="h-4 w-4 text-primary focus:ring-primary border-slate-300 rounded"/>
                        <label htmlFor="hasCallout" className="ml-2 block text-sm text-slate-900">Chamada</label>
                    </div>
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium">Mídia</label>
                <div className="mt-1 flex rounded-md shadow-sm">
                    <input type="text" value={mediaLink} onChange={(e) => setMediaLink(e.target.value)} placeholder="Cole um link aqui" className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-l-md form-input sm:text-sm"/>
                    <button type="button" onClick={handleAddMedia} className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">Adicionar Link</button>
                </div>
                <div className="mt-2">
                    <label htmlFor="media-upload" className="cursor-pointer text-sm text-primary hover:text-primary-hover">ou faça upload de uma imagem, vídeo ou áudio</label>
                    <input id="media-upload" name="media-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*,video/*,audio/*"/>
                </div>
                <ul className="mt-2 space-y-1">
                    {formData.media?.map((m, index) => (
                        <li key={index} className="text-sm flex justify-between items-center bg-slate-100 p-1 rounded">
                            <a href={m.url} target="_blank" rel="noopener noreferrer" className="truncate hover:underline">{m.name}</a>
                            <button type="button" onClick={() => handleRemoveMedia(index)} className="text-red-500 ml-2">X</button>
                        </li>
                    ))}
                </ul>
            </div>
             <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover">Salvar Clipping</button>
            </div>
        </form>
    );
};


const Clippings: React.FC<ClippingsProps> = ({ clippings, setClippings, clients }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClipping, setEditingClipping] = useState<Clipping | null>(null);

  const getClientName = (clientId: string) => clients.find(c => c.id === clientId)?.name || 'N/A';
  
  const handleAddClipping = () => {
    setEditingClipping(null);
    setIsModalOpen(true);
  };
  
  const handleEditClipping = (clipping: Clipping) => {
    setEditingClipping(clipping);
    setIsModalOpen(true);
  };

  const handleDeleteClipping = (id: string) => {
    if(window.confirm("Tem certeza que deseja excluir este clipping?")) {
      setClippings(clippings.filter(c => c.id !== id));
    }
  }

  const handleSaveClipping = (clipping: Clipping) => {
    if (editingClipping) {
        setClippings(clippings.map(c => c.id === clipping.id ? clipping : c));
    } else {
        setClippings([clipping, ...clippings]);
    }
    setIsModalOpen(false);
    setEditingClipping(null);
  }
  
  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-dark">Gerenciar Clippings</h2>
        <button
          onClick={handleAddClipping}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover flex items-center space-x-2"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Novo Clipping</span>
        </button>
      </div>

       <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Assunto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Veículo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Data</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Sentimento</th>
                <th className="relative px-6 py-3"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {clippings.length > 0 ? clippings.map((clipping) => (
                <tr key={clipping.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{clipping.subject}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{getClientName(clipping.clientId)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{clipping.outletName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(clipping.publicationDate).toLocaleDateString('pt-BR')}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{clipping.sentiment}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button onClick={() => handleEditClipping(clipping)} className="text-primary hover:text-primary-hover">Editar</button>
                    <button onClick={() => handleDeleteClipping(clipping.id)} className="text-red-600 hover:text-red-800">Excluir</button>
                  </td>
                </tr>
              )) : (
                 <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-500">Nenhum clipping cadastrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
       {isModalOpen && (
        <Modal title={editingClipping ? 'Editar Clipping' : 'Adicionar Clipping'} onClose={() => setIsModalOpen(false)}>
            <ClippingForm
                currentClipping={editingClipping}
                clients={clients}
                onSave={handleSaveClipping}
                onCancel={() => setIsModalOpen(false)}
            />
        </Modal>
      )}
    </div>
  );
};

// Icon
const PlusIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
);


export default Clippings;
