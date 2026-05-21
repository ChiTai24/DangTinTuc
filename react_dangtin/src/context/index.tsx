import React from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { PostProvider, usePost } from './PostContext';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <AuthProvider>
      <PostProvider>
        {children}
      </PostProvider>
    </AuthProvider>
  );
};

// Bridge hook to maintain compatibility with legacy useApp() calls
export const useApp = () => {
  const auth = useAuth();
  const post = usePost();

  return {
    ...auth,
    ...post,
  };
};

export { useAuth, usePost };
export * from './AuthContext';
export * from './PostContext';
