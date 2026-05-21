export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  isVerified?: boolean;
  verificationStatus?: 'none' | 'pending' | 'verified' | 'rejected';
}

export interface Category {
  _id: string;
  name: string;
}

export interface Tag {
  _id: string;
  name: string;
}

export interface Comment {
  _id: string;
  id?: string;
  content: string;
  user: User;
  post: string;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  _id: string;
  id?: string;
  title: string;
  content: string;
  image?: string;
  user: User;
  category: string;
  tags: string[];
  isApproved: boolean;
  comments?: Comment[];
  createdAt: string;
  updatedAt: string;
  expiresAt?: string | null;
}
