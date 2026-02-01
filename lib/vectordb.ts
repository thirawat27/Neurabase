import { create, insert, search, remove, type Orama } from '@orama/orama';

export interface DocumentChunk {
    id: string;
    documentId: number;
    content: string;
    embedding?: number[];
    metadata: {
        filename: string;
        pageNumber?: number;
        chunkIndex: number;
    };
}

let db: any = null;

export async function initVectorDB() {
    if (db) return db;

    db = await create({
        schema: {
            id: 'string',
            documentId: 'number',
            content: 'string',
            filename: 'string',
            pageNumber: 'number',
            chunkIndex: 'number',
        },
    });

    return db;
}

export async function addDocumentChunks(chunks: DocumentChunk[]) {
    const database = await initVectorDB();

    for (const chunk of chunks) {
        await insert(database, {
            id: chunk.id,
            documentId: chunk.documentId,
            content: chunk.content,
            filename: chunk.metadata.filename,
            pageNumber: chunk.metadata.pageNumber || 0,
            chunkIndex: chunk.metadata.chunkIndex,
        });
    }
}

export async function searchDocuments(query: string, limit = 5) {
    const database = await initVectorDB();

    const results = await search(database, {
        term: query,
        properties: ['content'],
        limit,
    });

    return results.hits.map(hit => ({
        id: hit.document.id,
        documentId: hit.document.documentId,
        content: hit.document.content,
        filename: hit.document.filename,
        pageNumber: hit.document.pageNumber,
        score: hit.score,
    }));
}

export async function removeDocumentFromDB(documentId: number) {
    const database = await initVectorDB();

    // Search for all chunks with this documentId
    const results = await search(database, {
        term: '',
        properties: ['content'],
        limit: 10000,
        where: {
            documentId: { eq: documentId },
        },
    });

    // Remove each chunk
    for (const hit of results.hits) {
        await remove(database, hit.id);
    }
}

// Text chunking utilities
export function chunkText(text: string, chunkSize = 500, overlap = 50): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
        const end = Math.min(start + chunkSize, text.length);
        let chunk = text.slice(start, end);

        // Try to break at sentence boundary
        if (end < text.length) {
            const lastPeriod = chunk.lastIndexOf('.');
            const lastNewline = chunk.lastIndexOf('\n');
            const breakPoint = Math.max(lastPeriod, lastNewline);

            if (breakPoint > chunkSize * 0.5) {
                chunk = chunk.slice(0, breakPoint + 1);
            }
        }

        chunks.push(chunk.trim());
        start += chunk.length - overlap;
    }

    return chunks.filter(c => c.length > 0);
}

// Parse different file types
export async function parseFile(file: File): Promise<string> {
    const type = file.type;
    const name = file.name.toLowerCase();

    if (type === 'text/plain' || name.endsWith('.txt') || name.endsWith('.md')) {
        return await file.text();
    }

    if (type === 'application/pdf' || name.endsWith('.pdf')) {
        return await parsePDF(file);
    }

    // Default: try to read as text
    return await file.text();
}

async function parsePDF(file: File): Promise<string> {
    // Dynamic import for PDF.js
    const pdfjsLib = await import('pdfjs-dist');

    // In many modern setups, especially with Next.js/Webpack, setting workerSrc explicitly 
    // to a CDN might cause issues if not configured correctly. 
    // We will try to rely on the library's default behavior or a simpler approach.
    // If specific worker configuration is needed, it should be done carefully matching versions.

    // For now, let's try without explicit workerSrc setting or use a specific known good version if needed.
    // However, pdf.js requires a worker. 
    // Let's try to set it to a standard CDN URL but purely string based to avoid "fake worker" if possible,
    // or use a try-catch block to handle the error gracefully.

    try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;
    } catch (e) {
        console.warn("Failed to set PDF worker, falling back", e);
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
            .map((item: any) => item.str)
            .join(' ');
        text += `\n--- Page ${i} ---\n${pageText}`;
    }

    return text;
}
