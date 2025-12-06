
export enum ClothingCategory {
  HEADWEAR = '头饰',
  GLASSES = '眼镜',
  NECKLACES = '项链',
  TOPS = '上装',
  OUTERWEAR = '外套',
  BELTS = '腰带',
  BOTTOMS = '下装',
  SOCKS = '袜子',
  SHOES = '鞋子',
  BAGS = '背包'
}

export enum ModelType {
  FEMALE_REGULAR = '常规女模',
  FEMALE_PLUS = '大码女模',
  MALE = '男模',
  CHILD = '童模'
}

export type UserRole = 'guest' | 'employee' | 'admin';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface ClothingItem {
  id: string;
  name: string;
  description: string; // The text prompt sent to AI
  category: ClothingCategory;
  colorPreview?: string; // Hex code or css color for UI, optional if image exists
  image?: string; // Base64 string of the clothing item itself
  imagePath?: string; // Local path to image file (e.g., ./images/...)
  compatibleTypes: ModelType[]; // Which model types can wear this
  type?: 'system' | 'user' | 'guest'; // Ownership type
  ownerId?: string; // ID of the user who uploaded it
  createdAt?: number;
}

export interface SelectionState {
  [key: string]: ClothingItem | null;
}

export interface ImageState {
  base64: string | null;
  mimeType: string;
}

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export type TuckStyle = 'original' | 'tucked' | 'french_tuck' | 'untucked';

export interface GenerationSettings {
  prompt: string;      // Custom text prompt (lighting, style)
  tuckStyle: TuckStyle; // New field for tucking style
  pose: string;        // Preset pose or "Original"
  poseImage?: string;  // Base64 image for pose reference
  background: string;  // Preset background or "Original"
  backgroundImage?: string; // Base64 image for background reference
  aspectRatio: AspectRatio;
}
