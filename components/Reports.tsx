import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { Clipping, Client } from '../types';
import { Sentiment } from '../types';
import { generateExecutiveSummary } from '../services/geminiService';
import Spinner from './Spinner';

interface ReportsProps {
  clippings: Clipping[];
  clients: Client[];
}

const COLORS = {
  [Sentiment.Positive]: '#22c55e',
  [Sentiment.Neutral]: '#64748b',
  [Sentiment.Negative]: '#ef4444',
};

const Reports: React.FC<ReportsProps> = ({ clippings, clients }) => {
  const [selectedClientId, setSelectedClientId] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [executiveSummary, setExecutiveSummary] = useState<string>('');
  const [isSummaryLoading, setIsSummaryLoading] = useState<boolean>(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const filteredClippings = useMemo(() => {
    return clippings.filter(clipping => {
      const clippingDate = new Date(clipping.publicationDate);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && clippingDate < start) return false;
      if (end && clippingDate > end) return false;
      if (selectedClientId !== 'all' && clipping.clientId !== selectedClientId) return false;
      
      return true;
    });
  }, [clippings, selectedClientId, startDate, endDate]);

  const handleGenerateSummary = async () => {
    if (filteredClippings.length === 0) {
      setSummaryError("Não há clippings nos filtros selecionados para gerar um resumo.");
      setExecutiveSummary('');
      return;
    }
    setIsSummaryLoading(true);
    setSummaryError(null);
    setExecutiveSummary('');
    try {
      const summary = await generateExecutiveSummary(filteredClippings, clients);
      setExecutiveSummary(summary);
    } catch (error: any) {
      setSummaryError(error.message || 'Ocorreu um erro desconhecido.');
    } finally {
      setIsSummaryLoading(false);
    }
  };


  const sentimentData = useMemo(() => {
    const counts = filteredClippings.reduce((acc, clipping) => {
      acc[clipping.sentiment] = (acc[clipping.sentiment] || 0) + 1;
      return acc;
    }, {} as Record<Sentiment, number>);
    // FIX: Explicitly cast `value` to number as `Object.entries` can infer it as `unknown`.
    return Object.entries(counts).map(([name, value]) => ({ name, value: value as number })).filter(d => d.value > 0);
  }, [filteredClippings]);

  const clippingsByClientData = useMemo(() => {
    const counts = filteredClippings.reduce((acc, clipping) => {
      const clientName = clients.find(c => c.id === clipping.clientId)?.name || 'Desconhecido';
      let clientData = acc.find(item => item.name === clientName);
      if (!clientData) {
        clientData = { 
          name: clientName, 
          [Sentiment.Positive]: 0,
          [Sentiment.Neutral]: 0,
          [Sentiment.Negative]: 0,
        };
        acc.push(clientData);
      }
      clientData[clipping.sentiment]++;
      return acc;
    }, [] as ({ name: string } & Record<Sentiment, number>)[]);
    return counts;
  }, [filteredClippings, clients]);
  
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h2 className="text-3xl font-bold text-dark">Relatórios</h2>
        <div className="flex flex-wrap items-center gap-4 bg-white p-3 rounded-lg shadow-sm border">
            <div className="flex items-center gap-2">
                <label htmlFor="client-filter" className="text-sm font-medium">Cliente:</label>
                <select id="client-filter" value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)} className="form-select text-sm">
                    <option value="all">Todos os Clientes</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
             <div className="flex items-center gap-2">
                <label className="text-sm font-medium">Período:</label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="form-input text-sm" placeholder="dd/mm/aaaa"/>
                <span className="text-slate-500">até</span>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} max={today} className="form-input text-sm"/>
            </div>
            <button 
                onClick={() => alert('Função de PDF não implementada.')}
                className="px-4 py-2 bg-secondary text-white text-sm rounded-md hover:bg-dark flex items-center gap-2"
            >
                <DownloadIcon className="h-4 w-4" />
                Salvar PDF
            </button>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4 text-dark">Resumo Executivo com IA</h3>
        <button
          onClick={handleGenerateSummary}
          disabled={isSummaryLoading}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover disabled:bg-slate-400 flex items-center gap-2"
        >
          {isSummaryLoading ? <Spinner /> : <SparklesIcon className="h-5 w-5" />}
          <span>{isSummaryLoading ? 'Gerando...' : 'Gerar Resumo com IA'}</span>
        </button>
        {summaryError && <p className="text-red-600 mt-4">{summaryError}</p>}
        {executiveSummary && (
            <div className="mt-4 prose prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: executiveSummary.replace(/\n/g, '<br />') }} />
        )}
      </div>

      {filteredClippings.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-lg shadow-md">
            <p className="text-slate-500">Nenhum clipping encontrado para os filtros selecionados.</p>
        </div>
      ) : (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-4 text-dark">Clippings por Cliente</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={clippingsByClientData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey={Sentiment.Negative} stackId="a" fill={COLORS.Negativo} name="Negativo" />
                    <Bar dataKey={Sentiment.Neutral} stackId="a" fill={COLORS.Neutro} name="Neutro" />
                    <Bar dataKey={Sentiment.Positive} stackId="a" fill={COLORS.Positivo} name="Positivo" />
                    </BarChart>
                </ResponsiveContainer>
                </div>
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-4 text-dark">Distribuição de Sentimento</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                    <Pie
                        data={sentimentData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        innerRadius={60}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                        {sentimentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as Sentiment]} />
                        ))}
                    </Pie>
                    <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
                </div>
            </div>
        </>
      )}

    </div>
  );
};


// Icons
const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
        <path fillRule="evenodd" d="M10.868 2.884c.321.64.321 1.393 0 2.034l-1.35 2.7a.5.5 0 00.16.65l2.7 1.35c.64.321 1.393.321 2.034 0l2.7-1.35a.5.5 0 00.16-.65l-1.35-2.7c-.321-.64-.321-1.393 0-2.034l1.35-2.7a.5.5 0 00-.16-.65l-2.7-1.35a1.75 1.75 0 00-2.034 0l-2.7 1.35a.5.5 0 00-.16.65l1.35 2.7zM2.884 9.132c.64-.321 1.393-.321 2.034 0l2.7 1.35a.5.5 0 00.65-.16l1.35-2.7c.321-.64.321-1.393 0-2.034l-1.35-2.7a.5.5 0 00-.65-.16L6.568 4.13a1.75 1.75 0 000 2.034l-1.35 2.7a.5.5 0 00.16.65l-2.7 1.35zm12.232 0c-.64.321-1.393.321-2.034 0l-2.7-1.35a.5.5 0 00-.65.16l-1.35 2.7c-.321.64-.321 1.393 0 2.034l1.35 2.7a.5.5 0 00.65.16l2.7-1.35c.64-.321 1.393-.321 2.034 0l2.7 1.35a.5.5 0 00.65-.16l-1.35-2.7c-.321-.64-.321-1.393 0-2.034l1.35-2.7a.5.5 0 00-.65-.16l-2.7-1.35z" clipRule="evenodd" />
    </svg>
);
const DownloadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
        <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
        <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
    </svg>
);


export default Reports;