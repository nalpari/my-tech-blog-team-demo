export interface User {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: string;
  title: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface ArticleResponse {
  id: number;
  title: string;
  slug: string;
  content: string;
  summary: string | null;
  coverImageUrl: string | null;
  status: string;
  readTimeMinutes: number;
  viewCount: number;
  author: User;
  category: CategoryResponse;
  tags: TagResponse[];
  publishedAt: string | null;
  createdAt: string | null;
}

export interface ArticleListResponse {
  content: ArticleResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface ArticleRequest {
  title: string;
  content: string;
  summary?: string;
  coverImageUrl?: string;
  categoryId: number;
  tags: string[];
}

export interface CategoryResponse {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface TagResponse {
  id: number;
  name: string;
  slug: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}
