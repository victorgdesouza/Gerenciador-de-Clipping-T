import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import type { Clipping, Client, DiscoveredArticle } from "../types";


if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const parseGeminiResponse = (responseText: string): DiscoveredArticle[] => {
    if (!responseText) {
        return [];
    }
    
    const parsableText = responseText.trim();
    
    const jsonStartIndex = parsableText.indexOf('[');
    const jsonEndIndex = parsableText.lastIndexOf(']');

    if (jsonStartIndex === -1 || jsonEndIndex === -1 || jsonEndIndex < jsonStartIndex) {
        console.warn("Could not find a JSON array in the Gemini response.", { responseText });
        return []; 
    }

    const jsonString = parsableText.substring(jsonStartIndex, jsonEndIndex + 1);

    try {
        const parsed = JSON.parse(jsonString);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Failed to parse extracted JSON string from Gemini response.", { error, jsonString });
        // Instead of crashing, we return an empty array. The UI will handle this gracefully.
        return [];
    }
};

export const searchNews = async (keywords: string): Promise<DiscoveredArticle[]> => {
    try {
        const prompt = `Realize uma busca aprofundada na web para encontrar as notícias mais importantes e relevantes em português sobre "${keywords}" publicadas nos últimos dois anos.
        Seu objetivo é retornar uma lista abrangente, com pelo menos 10 a 15 resultados, se disponíveis.
        Para cada notícia, extraia: título, um resumo detalhado, o nome do veículo de notícias, a data de publicação (formato AAAA-MM-DD) e a URL original da notícia.
        Formate a saída como um array JSON de objetos, cada um com as chaves "title", "summary", "outlet", "publicationDate", e "url".
        Se nenhuma notícia for encontrada, retorne um array JSON vazio.`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        return parseGeminiResponse(response.text);

    } catch (error) {
        console.error("Error searching news with Gemini:", error);
        throw new Error("Falha ao buscar notícias. Verifique o console para mais detalhes.");
    }
};

export const amplifyNewsSearch = async (
    keywords: string,
    existingArticles: DiscoveredArticle[],
    specificDate?: string
): Promise<DiscoveredArticle[]> => {
    try {
        const existingTitles = existingArticles.map(a => `- "${a.title}"`).join('\n');

        let prompt = `Esta é uma busca continuada para encontrar mais notícias em português sobre "${keywords}".
        Por favor, encontre de 10 a 15 notícias adicionais que ainda não foram listadas.
        **NÃO inclua** nenhuma das seguintes notícias que já foram encontradas:
        ${existingTitles}

        Para cada nova notícia, extraia: título, um resumo detalhado, o nome do veículo, a data de publicação (formato AAAA-MM-DD) e a URL original.
        Formate a saída como um array JSON de objetos, cada um com as chaves "title", "summary", "outlet", "publicationDate", e "url".`;

        if (specificDate) {
            prompt += `\nDê foco especial para notícias publicadas em ou perto da data: ${specificDate}.`;
        } else {
            prompt += `\nContinue buscando nos últimos dois anos.`;
        }
         prompt += `\nSe nenhuma notícia nova for encontrada, retorne um array JSON vazio.`;

         const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        return parseGeminiResponse(response.text);

    } catch (error) {
        console.error("Error amplifying news search with Gemini:", error);
        throw new Error("Falha ao ampliar a busca. Verifique o console para mais detalhes.");
    }
};


export const generateExecutiveSummary = async (clippings: Clipping[], clients: Client[]): Promise<string> => {
    if (clippings.length === 0) {
        return "Não há dados de clippings para gerar um resumo.";
    }

    const getClientName = (clientId: string) => clients.find(c => c.id === clientId)?.name || 'Desconhecido';

    const clippingsDataForPrompt = clippings.map(c => ({
        assunto: c.subject,
        cliente: getClientName(c.clientId),
        sentimento: c.sentiment,
        veiculo: c.outletName,
        data: c.publicationDate,
    }));

    const prompt = `
        Com base nos seguintes dados de clipping, gere um resumo executivo conciso em português.
        O resumo deve ser profissional, objetivo e apresentado em formato de parágrafos.
        Analise os seguintes pontos:
        1.  Visão geral do período: Destaque o volume total de clippings.
        2.  Distribuição de sentimentos: Comente sobre a proporção de notícias positivas, negativas e neutras.
        3.  Clientes em destaque: Identifique quais clientes tiveram mais menções.
        4.  Principais assuntos e temas: Mencione os tópicos mais recorrentes nas notícias.
        5.  Veículos de mídia relevantes: Aponte os veículos que mais publicaram sobre os clientes.

        **Dados de Clippings:**
        ${JSON.stringify(clippingsDataForPrompt, null, 2)}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating executive summary with Gemini:", error);
        throw new Error("Falha ao gerar o resumo executivo. Verifique o console para mais detalhes.");
    }
};