import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Clippings from './components/Clippings';
import Clients from './components/Clients';
import Discover from './components/Discover';
import Reports from './components/Reports';
// FIX: Import the `Sentiment` enum to resolve usage errors.
import { type View, type Client, type Clipping, Sentiment } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';


const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [clients, setClients] = useLocalStorage<Client[]>('clients', [
      { id: '1', name: 'Grupo Impper', keywords: 'Grupo Impper, construção civil Rio Preto' },
      { id: '2', name: 'Luiz Carlos Motta', keywords: 'deputado Luiz Carlos Motta, CLC, Fecomerciários' },
      { id: '3', name: 'Geninho Zuliani', keywords: 'Geninho Zuliani, Olímpia, turismo' },
  ]);
  const [clippings, setClippings] = useLocalStorage<Clipping[]>('clippings', [
    { id: '1', subject: 'GRUPO IMPPER CELEBRA 28 ANOS COM EXPANSÃO, INOVAÇÃO E PROJETOS QUE REPOSICIONAM O MERCADO IMOBILIÁRIO DO INTERIOR - Eloisa Mattos', clientId: '1', outletName: 'Eloisa Mattos', publicationDate: '2025-10-26', sentiment: Sentiment.Neutral, section: '', isFrontPage: false, category: '', hasCallout: false, journalistName: '', pageNumber: '', media: [] },
    { id: '2', subject: 'Impper lança aplicativo exclusivo para corretores e parceiros imobiliários', clientId: '1', outletName: 'Grupo Impper (Blog Oficial)', publicationDate: '2025-10-23', sentiment: Sentiment.Positive, section: '', isFrontPage: false, category: '', hasCallout: false, journalistName: '', pageNumber: '', media: [] },
    { id: '3', subject: 'Motta homenageia hoje comerciários no Programa do Ratinho', clientId: '2', outletName: 'UGT - União Geral dos Trabalhadores', publicationDate: '2025-10-23', sentiment: Sentiment.Neutral, section: '', isFrontPage: false, category: '', hasCallout: false, journalistName: '', pageNumber: '', media: [] },
    { id: '4', subject: 'Prefeito de Olímpia participa de debate sobre cassinos em Brasília', clientId: '3', outletName: 'Jornal de Barretos', publicationDate: '2025-10-23', sentiment: Sentiment.Neutral, section: '', isFrontPage: false, category: '', hasCallout: false, journalistName: '', pageNumber: '', media: [] },
    { id: '5', subject: 'Geninho Zuliani defende em Brasília que Olímpia está pronta para os cassinos', clientId: '3', outletName: 'Diário de Olímpia', publicationDate: '2025-10-21', sentiment: Sentiment.Neutral, section: '', isFrontPage: false, category: '', hasCallout: false, journalistName: '', pageNumber: '', media: [] },
  ]);

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard clients={clients} clippings={clippings} />;
      case 'clippings':
        return <Clippings clippings={clippings} setClippings={setClippings} clients={clients} />;
      case 'clients':
        return <Clients clients={clients} setClients={setClients} />;
      case 'discover':
        return <Discover clients={clients} clippings={clippings} setClippings={setClippings} />;
      case 'reports':
        return <Reports clippings={clippings} clients={clients} />;
      default:
        return <Dashboard clients={clients} clippings={clippings} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      <Header setView={setView} currentView={view} />
      <main className="p-4 sm:p-6 md:p-8">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
