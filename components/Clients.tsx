
import React, { useState } from 'react';
import type { Client } from '../types';
import Modal from './Modal';

interface ClientsProps {
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
}

const ClientForm: React.FC<{
    currentClient: Client | null;
    onSave: (client: Client) => void;
    onCancel: () => void;
}> = ({ currentClient, onSave, onCancel }) => {
    const [name, setName] = useState(currentClient?.name || '');
    const [keywords, setKeywords] = useState(currentClient?.keywords || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!name.trim()) {
            alert('O nome do cliente é obrigatório.');
            return;
        }
        onSave({
            id: currentClient?.id || Date.now().toString(),
            name,
            keywords,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="clientName" className="block text-sm font-medium text-slate-700">Nome do Cliente</label>
                <input
                    type="text"
                    id="clientName"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    required
                />
            </div>
            <div>
                <label htmlFor="keywords" className="block text-sm font-medium text-slate-700">Palavras-chave (separadas por vírgula)</label>
                <input
                    type="text"
                    id="keywords"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
            </div>
            <div className="flex justify-end space-x-2">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover">Salvar Cliente</button>
            </div>
        </form>
    )
}

const Clients: React.FC<ClientsProps> = ({ clients, setClients }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const handleAddClient = () => {
    setEditingClient(null);
    setIsModalOpen(true);
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleDeleteClient = (clientId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
      setClients(clients.filter(c => c.id !== clientId));
    }
  };
  
  const handleSaveClient = (client: Client) => {
    if (editingClient) {
        setClients(clients.map(c => c.id === client.id ? client : c));
    } else {
        setClients([...clients, client]);
    }
    setIsModalOpen(false);
    setEditingClient(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-dark">Gerenciar Clientes</h2>
        <button
          onClick={handleAddClient}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover flex items-center space-x-2"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Novo Cliente</span>
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Nome</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Palavras-chave</th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {clients.length > 0 ? clients.map((client) => (
                <tr key={client.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{client.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{client.keywords}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button onClick={() => handleEditClient(client)} className="text-primary hover:text-primary-hover">Editar</button>
                    <button onClick={() => handleDeleteClient(client.id)} className="text-red-600 hover:text-red-800">Excluir</button>
                  </td>
                </tr>
              )) : (
                <tr>
                    <td colSpan={3} className="text-center py-10 text-slate-500">Nenhum cliente cadastrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <Modal title={editingClient ? 'Editar Cliente' : 'Adicionar Cliente'} onClose={() => setIsModalOpen(false)}>
            <ClientForm 
                currentClient={editingClient}
                onSave={handleSaveClient}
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


export default Clients;
