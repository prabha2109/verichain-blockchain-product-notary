export interface UserProfile {
  uid: string;
  email: string;
  role: 'manufacturer' | 'consumer';
  name: string;
  company?: string;
}

export interface ProductData {
  brand: string;
  name: string;
  batch: string;
  manufacturingDate: string;
  expiryDate: string;
  productId: string;
  price: string;
  size: string;
  type: string;
  description?: string;
  imageUrl?: string;
}

export interface Block {
  index: number;
  timestamp: string;
  prevHash: string;
  hash: string;
  data: ProductData;
  manufacturerId: string;
}

export interface ChainState {
  lastHash: string;
  blockCount: number;
}
