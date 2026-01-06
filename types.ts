export interface EditResult {
  imageUrl: string | null;
  textDescription: string | null;
}

export interface HistoryItem {
  id: string;
  originalImage: string;
  resultImage: string;
  prompt: string;
  timestamp: number;
}
