export type Vector = number[];

export interface DocumentRecord {
  id: string;
  fileName: string;
  originalName: string;
  status: "uploaded" | "processing" | "ready" | "failed";
  createdAt: string;
}

export interface ChunkRecord {
  id: string;
  documentId: string;
  text: string;
  embedding: Vector;
  createdAt: string;
}

export function chunkText(text: string, maxLength = 500): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  const chunks: string[] = [];

  for (let i = 0; i < cleaned.length; i += maxLength) {
    const part = cleaned.slice(i, i + maxLength).trim();
    if (part) chunks.push(part);
  }

  return chunks;
}

export function createMockEmbedding(text: string): Vector {
  const vector = new Array(16).fill(0);
  for (let i = 0; i < text.length; i++) {
    vector[i % vector.length] += text.charCodeAt(i) / 1000;
  }
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map(value => Number((value / magnitude).toFixed(6)));
}

export function cosineSimilarity(a: Vector, b: Vector): number {
  const dot = a.reduce((sum, value, index) => sum + value * (b[index] || 0), 0);
  const magA = Math.sqrt(a.reduce((sum, value) => sum + value * value, 0)) || 1;
  const magB = Math.sqrt(b.reduce((sum, value) => sum + value * value, 0)) || 1;
  return dot / (magA * magB);
}
