import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import * as api from '../utils/api';
import { useAuth } from './AuthContext';
import { Post } from '../types';

interface PostContextType {
  posts: Post[];
  setPosts: (posts: Post[]) => void;
  categories: string[];
  hashtags: string[];
  favorites: Set<string>;
  favoritePosts: Post[];
  favoriteExternalItems: Record<string, string[]>;
  setFavoriteExternalItems: (items: Record<string, string[]>) => void;
  searchKeyword: string;
  setSearchKeyword: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  fetchPosts: () => Promise<void>;
  addPost: (postData: any) => Promise<boolean>;
  updatePost: (id: string, postData: any) => Promise<boolean>;
  deletePost: (id: string) => Promise<boolean>;
  addComment: (postId: string, content: string) => Promise<boolean>;
  updateComment: (commentId: string, content: string) => Promise<boolean>;
  deleteComment: (commentId: string) => Promise<boolean>;
  toggleFavorite: (postId: string) => Promise<void>;
  toggleFavoriteExternal: (url: string) => void;
  getUserPosts: (userId: string) => Promise<Post[]>;
  adminApprovePost: (id: string) => Promise<boolean>;
  adminRejectPost: (id: string) => Promise<boolean>;
}

const PostContext = createContext<PostContextType | undefined>(undefined);

export const PostProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [favoritePosts, setFavoritePosts] = useState<Post[]>([]);
  const [favoriteExternalItems, setFavoriteExternalItems] = useState<Record<string, string[]>>({});
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Tất cả");

  const fetchPosts = useCallback(async () => {
    try {
      const res = await api.getPosts();
      const data = res.data;
      if (data && data.success) {
        const rawPosts = Array.isArray(data.data) ? data.data : [];
        const normalized = rawPosts.map((p: any) => ({
          ...p,
          category: typeof p.category === 'object' ? p.category?.name : p.category,
          tags: Array.isArray(p.tags) ? p.tags.map((t: any) => typeof t === 'object' ? t.name : t) : []
        }));
        setPosts(normalized);
      } else {
        const raw = Array.isArray(data) ? data : Array.isArray(res.data) ? res.data : [];
        const normalized = raw.map((p: any) => ({
          ...p,
          category: typeof p.category === 'object' ? p.category?.name : p.category,
          tags: Array.isArray(p.tags) ? p.tags.map((t: any) => typeof t === 'object' ? t.name : t) : []
        }));
        setPosts(normalized);
      }
    } catch (err) {
      console.error("[PostContext] Lỗi fetchPosts:", err);
      setPosts([]);
    }
  }, []);

  const fetchSuggestions = useCallback(async () => {
    try {
      const res = await api.getSuggestions();
      const data = res.data;
      
      if (data && data.success && data.data) {
        const cats = Array.isArray(data.data.categories) 
          ? data.data.categories.map((c: any) => typeof c === 'object' ? c.name : c) 
          : [];
        const tgs = Array.isArray(data.data.hashtags) 
          ? data.data.hashtags.map((h: any) => typeof h === 'object' ? h.name || h : h) 
          : [];
        
        setCategories(cats);
        setHashtags(tgs);
      }
    } catch (err: any) {
      // Graceful error handling for suggestions (non-critical)
      if (err.response?.status === 401) {
        console.warn("[PostContext] API Suggestions đang yêu cầu Auth (lỗi backend), bỏ qua nạp dữ liệu.");
      } else {
        console.error("[PostContext] Lỗi fetchSuggestions:", err);
      }
    }
  }, []);

  const fetchFavorites = useCallback(async () => {
    if (!currentUser) {
      setFavorites(new Set());
      setFavoritePosts([]);
      return;
    }
    try {
      const res = await api.getFavorites();
      const data = res.data;
      if (data && data.success && Array.isArray(data.data)) {
        const favIds = new Set<string>();
        const favPosts: Post[] = [];
        
        data.data.forEach((fav: any) => {
          if (fav.post) {
            const p = fav.post;
            const normalized = {
              ...p,
              category: typeof p.category === 'object' ? p.category?.name : p.category,
              tags: Array.isArray(p.tags) ? p.tags.map((t: any) => typeof t === 'object' ? t.name : t) : []
            };
            favIds.add(normalized._id || normalized.id);
            favPosts.push(normalized);
          }
        });
        
        setFavorites(favIds);
        setFavoritePosts(favPosts);
      }
    } catch (err) {
      console.error("[PostContext] Lỗi fetchFavorites:", err);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchPosts();
    fetchSuggestions();
  }, [fetchPosts, fetchSuggestions]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites, currentUser]);

  const addPost = useCallback(async (postData: any) => {
    try {
      const res = await api.createPost(postData);
      if (res.data && res.data.success) {
        fetchPosts();
        return true;
      }
      return false;
    } catch (err) { return false; }
  }, [fetchPosts]);

  const updatePost = useCallback(async (id: string, postData: any) => {
    try {
      const res = await api.updatePost(id, postData);
      if (res.data && res.data.success) {
        fetchPosts();
        return true;
      }
      return false;
    } catch (err) { return false; }
  }, [fetchPosts]);

  const deletePost = useCallback(async (id: string) => {
    try {
      const res = await api.deletePost(id);
      if (res.data && res.data.success) {
        fetchPosts();
        return true;
      }
      return false;
    } catch (err) { return false; }
  }, [fetchPosts]);

  const addComment = useCallback(async (postId: string, content: string) => {
    try {
      const res = await api.addPostComment(postId, content);
      if (res.data && res.data.success) {
        fetchPosts();
        return true;
      }
      return false;
    } catch (err) { return false; }
  }, [fetchPosts]);

  const updateComment = useCallback(async (commentId: string, content: string) => {
    try {
      const res = await api.updateComment(commentId, content);
      if (res.data && res.data.success) {
        fetchPosts();
        return true;
      }
      return false;
    } catch (err) { return false; }
  }, [fetchPosts]);

  const deleteComment = useCallback(async (commentId: string) => {
    try {
      const res = await api.deleteComment(commentId);
      if (res.data && res.data.success) {
        fetchPosts();
        return true;
      }
      return false;
    } catch (err) { return false; }
  }, [fetchPosts]);

  const toggleFavorite = useCallback(async (postId: string) => {
    if (!currentUser) return;
    try {
      const res = await api.toggleFavorite(postId);
      const data = res.data;
      if (data && data.success) {
        const newIds = new Set(favorites);
        if (data.isFavorite) {
          newIds.add(postId);
          // Find post in current feed to add to favoritePosts list
          const postToFav = posts.find(p => (p._id === postId || p.id === postId));
          if (postToFav) {
            setFavoritePosts(prev => [postToFav, ...prev]);
          } else {
            // If post not in feed, just sync full list
            fetchFavorites();
          }
        } else {
          newIds.delete(postId);
          setFavoritePosts(prev => prev.filter(p => (p._id !== postId && p.id !== postId)));
        }
        setFavorites(newIds);
      }
    } catch (err) {
      console.error("[PostContext] Lỗi toggleFavorite:", err);
    }
  }, [favorites, currentUser, posts, fetchFavorites]);

  const toggleFavoriteExternal = useCallback((url: string) => {
    setFavoriteExternalItems(prev => {
      const next = { ...prev };
      if (next[url]) delete next[url];
      else next[url] = [];
      return next;
    });
  }, []);

  const getUserPosts = useCallback(async (userId: string) => {
    try {
      const res = await api.getUserPosts(userId);
      const data = res.data;
      if (data && data.success) {
        const raw = Array.isArray(data.data) ? data.data : [];
        return raw.map((p: any) => ({
          ...p,
          category: typeof p.category === 'object' ? p.category?.name : p.category,
          tags: Array.isArray(p.tags) ? p.tags.map((t: any) => typeof t === 'object' ? t.name : t) : []
        }));
      }
      return [];
    } catch (err) { return []; }
  }, []);

  const adminApprovePost = useCallback(async (id: string) => {
    try {
      const res = await api.adminApprovePost(id);
      if (res.data && res.data.success) {
        fetchPosts();
        return true;
      }
      return false;
    } catch (err) { return false; }
  }, [fetchPosts]);

  const adminRejectPost = useCallback(async (id: string) => {
    try {
      const res = await api.adminRejectPost(id);
      if (res.data && res.data.success) {
        fetchPosts();
        return true;
      }
      return false;
    } catch (err) { return false; }
  }, [fetchPosts]);

  const value = useMemo(() => ({
    posts, setPosts, categories, hashtags, favorites, favoritePosts, favoriteExternalItems,
    setFavoriteExternalItems, searchKeyword, setSearchKeyword,
    selectedCategory, setSelectedCategory, fetchPosts, addPost, updatePost,
    deletePost, addComment, updateComment, deleteComment, toggleFavorite,
    toggleFavoriteExternal, getUserPosts, adminApprovePost, adminRejectPost
  }), [
    posts, categories, hashtags, favorites, favoritePosts, favoriteExternalItems,
    searchKeyword, selectedCategory, fetchPosts, addPost, updatePost,
    deletePost, addComment, updateComment, deleteComment, toggleFavorite,
    toggleFavoriteExternal, getUserPosts, adminApprovePost, adminRejectPost
  ]);

  return <PostContext.Provider value={value}>{children}</PostContext.Provider>;
};

export const usePost = () => {
  const context = useContext(PostContext);
  if (context === undefined) {
    throw new Error('usePost must be used within a PostProvider');
  }
  return context;
};
