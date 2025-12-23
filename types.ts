
export interface UploadSection {
  id: 'model' | 'shirt' | 'pants';
  title: string;
  icon: string;
  image: string | null;
  description: string;
}

export interface GeneratedResult {
  imageUrl: string;
  prompt: string;
}
