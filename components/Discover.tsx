import React, { useState } from 'react';
import { searchNews, amplifyNewsSearch } from '../services/geminiService';
import type { Client, DiscoveredArticle, Clipping } from '../types';
import { Sentiment } from '../types';
import Spinner from './Spinner';

interface DiscoverProps {
  clients: Client[];
  clippings: Clipping[];
  setClippings: React.Dispatch<React.SetStateAction<Clipping[]>>;
}

const Discover: React.FC<DiscoverProps> = ({ clients, clippings, setClippings }) => {
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || '');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAmplifying, setIsAmplifying] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<DiscoveredArticle[] | null>(null);
  const [addedArticles, setAddedArticles] = useState<Set<string>>(new Set());
  const [amplifiedSearchDate, setAmplifiedSearchDate] = useState<string>('');


  const handleSearch = async () => {
    const client = clients.find(c => c.id === selectedClientId);
    if (!client || !client.keywords) {
      setError('Por favor, selecione um cliente com palavras-chave definidas.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults(null);
    setAddedArticles(new Set()); 

    try {
      const articles = await searchNews(client.keywords);
      const sortedArticles = articles.sort((a, b) => new Date(b.publicationDate).getTime() - new Date(a.publicationDate).getTime());
      setResults(sortedArticles);
    } catch (e: any) {
      setError(e.message || 'Ocorreu um erro desconhecido.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddArticleAsClipping = (article: DiscoveredArticle) => {
    if (!selectedClientId) return;

    const alreadyExists = clippings.some(c => c.media.some(m => m.url === article.url));
    if (alreadyExists) {
        alert("Este artigo já foi adicionado como um clipping.");
        return;
    }

    const newClipping: Clipping = {
        id: Date.now().toString(),
        subject: article.title,
        outletName: article.outlet,
        publicationDate: article.publicationDate,
        clientId: selectedClientId,
        sentiment: Sentiment.Neutral,
        media: [{ type: 'link', name: article.title, url: article.url }],
        section: '',
        isFrontPage: false,
        category: '',
        hasCallout: false,
        journalistName: '',
        pageNumber: '',
    };

    setClippings(prevClippings => [newClipping, ...prevClippings]);
    setAddedArticles(prev => new Set(prev).add(article.url));
  };
  
  const handleAmplifySearch = async () => {
    const client = clients.find(c => c.id === selectedClientId);
    if (!client || !results) return;

    setIsAmplifying(true);
    setError(null);

    try {
        const newArticles = await amplifyNewsSearch(client.keywords, results, amplifiedSearchDate || undefined);
        if (newArticles.length > 0) {
            const existingUrls = new Set(results.map(r => r.url));
            const uniqueNewArticles = newArticles.filter(a => !existingUrls.has(a.url));

            if (uniqueNewArticles.length > 0) {
                const combined = [...results, ...uniqueNewArticles];
                const sorted = combined.sort((a, b) => new Date(b.publicationDate).getTime() - new Date(a.publicationDate).getTime());
                setResults(sorted);
            } else {
                 alert("Nenhuma notícia adicional encontrada. Todos os resultados relevantes já podem estar listados.");
            }
        } else {
            alert("Nenhuma notícia adicional encontrada com os critérios fornecidos.");
        }
    } catch (e: any) {
        setError(e.message || 'Ocorreu um erro ao ampliar a busca.');
    } finally {
        setIsAmplifying(false);
    }
  }


  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-dark">Descobrir Notícias com IA</h2>
        <p className="mt-2 text-slate-600">Use o poder do Gemini para encontrar as últimas menções sobre seus clientes.</p>
      </div>

      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="flex flex-col sm:flex-row gap-4">
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
          >
            <option value="">Selecione um cliente</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>{client.name}</option>
            ))}
          </select>
          <button
            onClick={handleSearch}
            disabled={!selectedClientId || isLoading}
            className="w-full sm:w-auto px-6 py-2 bg-primary text-white rounded-md hover:bg-primary-hover disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <Spinner /> : (
                <>
                    <SparklesIcon className="h-5 w-5 mr-2"/>
                    <span>Buscar</span>
                </>
            )}
          </button>
        </div>
        {clients.find(c => c.id === selectedClientId) && (
             <p className="text-xs text-slate-500 mt-2">Buscando por: "{clients.find(c => c.id === selectedClientId)?.keywords}"</p>
        )}
      </div>

      {error && (
        <div className="max-w-4xl mx-auto text-center p-4 bg-red-100 text-red-700 rounded-md">
          <strong>Erro:</strong> {error}
        </div>
      )}

      {results && (
        <div className="max-w-4xl mx-auto space-y-4">
            <h3 className="text-xl font-semibold text-dark mb-4">Resultados da Busca</h3>
            {results.length > 0 ? (
                results.map((article, index) => (
                    <div key={article.url || index} className="bg-white p-4 rounded-lg shadow-md border flex flex-col sm:flex-row justify-between sm:items-start">
                        <div className="flex-grow pr-4">
                            <a href={article.url} target="_blank" rel="noopener noreferrer">
                                 <h4 className="text-lg font-bold text-primary hover:underline">{article.title}</h4>
                            </a>
                            <p className="text-sm text-slate-500 mt-1">{article.outlet} - {article.publicationDate ? new Date(article.publicationDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'Data não informada'}</p>
                            <p className="mt-2 text-slate-700 text-sm">{article.summary}</p>
                        </div>
                        <div className="mt-4 sm:mt-0 sm:ml-4 flex-shrink-0">
                            <button
                                onClick={() => handleAddArticleAsClipping(article)}
                                disabled={addedArticles.has(article.url) || clippings.some(c => c.media.some(m => m.url === article.url))}
                                className="px-4 py-2 bg-sky-100 text-primary rounded-md hover:bg-sky-200 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed flex items-center space-x-2 text-sm"
                            >
                                <PlusIcon className="h-4 w-4" />
                                <span>{addedArticles.has(article.url) || clippings.some(c => c.media.some(m => m.url === article.url)) ? 'Adicionado' : 'Adicionar'}</span>
                            </button>
                        </div>
                    </div>
                ))
            ) : (
                <div className="bg-white p-6 rounded-lg shadow-md text-center">
                     <p className="text-slate-500">Nenhuma notícia encontrada para os termos buscados.</p>
                </div>
            )}
            
            {results.length > 0 && (
                <div className="max-w-4xl mx-auto mt-6 bg-white p-6 rounded-lg shadow-md border">
                    <h3 className="text-lg font-semibold text-dark">Ampliar Busca</h3>
                    <p className="text-sm text-slate-600 mt-1">Não encontrou o que procurava? Busque por mais notícias, opcionalmente em um período específico.</p>
                    <div className="mt-4 flex flex-col sm:flex-row gap-4 items-center">
                        <input
                            type="date"
                            value={amplifiedSearchDate}
                            onChange={e => setAmplifiedSearchDate(e.target.value)}
                            className="form-input text-sm w-full sm:w-auto"
                        />
                        <button
                            onClick={handleAmplifySearch}
                            disabled={isAmplifying}
                            className="w-full sm:w-auto px-6 py-2 bg-secondary text-white rounded-md hover:bg-dark disabled:bg-slate-400 flex items-center justify-center"
                        >
                            {isAmplifying ? <Spinner /> : 'Buscar mais notícias'}
                        </button>
                    </div>
                </div>
            )}

        </div>
      )}
    </div>
  );
};

// Icons
const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6.023 15.283A10.023 10.023 0 016 15c0-2.378.895-4.555 2.372-6.162M17.977 8.717A10.023 10.023 0 0118 9c0 2.378-.895 4.555-2.372 6.162M12 3v2m9 4h-2m-1.977 4.717A10.023 10.023 0 0112 15m0 0c-2.378 0-4.555-.895-6.162-2.372m12.324 0A10.023 10.023 0 0112 15m0 0V9m0 6v6m0-6H6m6 0h6" />
    </svg>
);
const PlusIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
);

export default Discover;