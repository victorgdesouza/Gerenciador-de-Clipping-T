
import React from 'react';
import type { Client, Clipping } from '../types';
import { Sentiment } from '../types';

interface DashboardProps {
  clients: Client[];
  clippings: Clipping[];
}

const StatCard: React.FC<{ title: string; value: string | number; Icon: React.ElementType }> = ({ title, value, Icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
        <div className="bg-sky-100 p-3 rounded-full">
            <Icon className="h-8 w-8 text-primary" />
        </div>
        <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="text-2xl font-bold text-dark">{value}</p>
        </div>
    </div>
);


const Dashboard: React.FC<DashboardProps> = ({ clients, clippings }) => {
    const recentClippings = [...clippings].sort((a, b) => new Date(b.publicationDate).getTime() - new Date(a.publicationDate).getTime()).slice(0, 5);

    const sentimentCounts = clippings.reduce((acc, c) => {
        acc[c.sentiment] = (acc[c.sentiment] || 0) + 1;
        return acc;
    }, {} as Record<Sentiment, number>);

    const getClientName = (clientId: string) => {
        return clients.find(c => c.id === clientId)?.name || 'Cliente desconhecido';
    }
    
    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-dark">Dashboard</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total de Clientes" value={clients.length} Icon={UserGroupIcon} />
                <StatCard title="Total de Clippings" value={clippings.length} Icon={NewspaperIcon} />
                <StatCard title="Clippings Positivos" value={sentimentCounts[Sentiment.Positive] || 0} Icon={TrendingUpIcon} />
                <StatCard title="Clippings Negativos" value={sentimentCounts[Sentiment.Negative] || 0} Icon={TrendingDownIcon} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold mb-4 text-dark">Clippings Recentes</h3>
                    <div className="space-y-4">
                        {recentClippings.length > 0 ? (
                            recentClippings.map(clipping => (
                                <div key={clipping.id} className="border-b pb-2 last:border-b-0">
                                    <p className="font-semibold">{clipping.subject}</p>
                                    <p className="text-sm text-slate-500">
                                        {getClientName(clipping.clientId)} | {clipping.outletName} | {new Date(clipping.publicationDate).toLocaleDateString('pt-BR')}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <p className="text-slate-500">Nenhum clipping cadastrado ainda.</p>
                        )}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold mb-4 text-dark">Clientes Ativos</h3>
                    <ul className="space-y-3">
                        {clients.length > 0 ? (
                            clients.map(client => (
                                <li key={client.id} className="flex items-center space-x-3">
                                    <div className="bg-slate-200 rounded-full h-8 w-8 flex-shrink-0"></div>
                                    <span className="font-medium">{client.name}</span>
                                </li>
                            ))
                        ) : (
                            <p className="text-slate-500">Nenhum cliente cadastrado.</p>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};


// Icons
const UserGroupIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const NewspaperIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 12h6M7 8h6" />
    </svg>
);

const TrendingUpIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
);

const TrendingDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
    </svg>
);

export default Dashboard;
