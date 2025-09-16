// Real Data Hook for Production
import { useState, useEffect, useCallback } from 'react';
import { realDataService } from '@/lib/services/real-data-service';
import { useToast } from './use-toast';

export interface UseRealDataOptions {
  limit?: number;
  filters?: any;
  enabled?: boolean;
}

export function useRealUsers(options: UseRealDataOptions = {}) {
  const { limit = 20, enabled = true } = options;
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const { toast } = useToast();

  const fetchUsers = useCallback(async (reset = false) => {
    if (!enabled) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const snapshot = await realDataService.getUsers(
        limit, 
        reset ? null : lastDoc
      );
      
      const newUsers = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      if (reset) {
        setUsers(newUsers);
      } else {
        setUsers(prev => [...prev, ...newUsers]);
      }
      
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === limit);
      
    } catch (err: any) {
      setError(err.message);
      toast({
        title: 'خطا',
        description: 'خطا در بارگذاری کاربران',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [enabled, limit, lastDoc, toast]);

  const refresh = useCallback(() => {
    setLastDoc(null);
    setHasMore(true);
    fetchUsers(true);
  }, [fetchUsers]);

  useEffect(() => {
    if (enabled) {
      fetchUsers(true);
    }
  }, [enabled]);

  return {
    users,
    loading,
    error,
    hasMore,
    fetchMore: () => fetchUsers(false),
    refresh
  };
}

export function useRealRequests(options: UseRealDataOptions = {}) {
  const { limit = 20, filters = {}, enabled = true } = options;
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const { toast } = useToast();

  const fetchRequests = useCallback(async (reset = false) => {
    if (!enabled) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const snapshot = await realDataService.getRequests(
        filters,
        limit, 
        reset ? null : lastDoc
      );
      
      const newRequests = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      if (reset) {
        setRequests(newRequests);
      } else {
        setRequests(prev => [...prev, ...newRequests]);
      }
      
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === limit);
      
    } catch (err: any) {
      setError(err.message);
      toast({
        title: 'خطا',
        description: 'خطا در بارگذاری درخواست‌ها',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [enabled, limit, filters, lastDoc, toast]);

  const refresh = useCallback(() => {
    setLastDoc(null);
    setHasMore(true);
    fetchRequests(true);
  }, [fetchRequests]);

  useEffect(() => {
    if (enabled) {
      fetchRequests(true);
    }
  }, [enabled, filters]);

  return {
    requests,
    loading,
    error,
    hasMore,
    fetchMore: () => fetchRequests(false),
    refresh
  };
}

export function useRealAds(options: UseRealDataOptions = {}) {
  const { limit = 20, filters = {}, enabled = true } = options;
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const { toast } = useToast();

  const fetchAds = useCallback(async (reset = false) => {
    if (!enabled) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const snapshot = await realDataService.getAds(
        filters,
        limit, 
        reset ? null : lastDoc
      );
      
      const newAds = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      if (reset) {
        setAds(newAds);
      } else {
        setAds(prev => [...prev, ...newAds]);
      }
      
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === limit);
      
    } catch (err: any) {
      setError(err.message);
      toast({
        title: 'خطا',
        description: 'خطا در بارگذاری آگهی‌ها',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [enabled, limit, filters, lastDoc, toast]);

  const refresh = useCallback(() => {
    setLastDoc(null);
    setHasMore(true);
    fetchAds(true);
  }, [fetchAds]);

  useEffect(() => {
    if (enabled) {
      fetchAds(true);
    }
  }, [enabled, filters]);

  return {
    ads,
    loading,
    error,
    hasMore,
    fetchMore: () => fetchAds(false),
    refresh
  };
}

export function useRealConversations(userId: string, options: UseRealDataOptions = {}) {
  const { limit = 20, enabled = true } = options;
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const { toast } = useToast();

  const fetchConversations = useCallback(async (reset = false) => {
    if (!enabled || !userId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const snapshot = await realDataService.getConversations(
        userId,
        limit, 
        reset ? null : lastDoc
      );
      
      const newConversations = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      if (reset) {
        setConversations(newConversations);
      } else {
        setConversations(prev => [...prev, ...newConversations]);
      }
      
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === limit);
      
    } catch (err: any) {
      setError(err.message);
      toast({
        title: 'خطا',
        description: 'خطا در بارگذاری گفتگوها',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [enabled, userId, limit, lastDoc, toast]);

  const refresh = useCallback(() => {
    setLastDoc(null);
    setHasMore(true);
    fetchConversations(true);
  }, [fetchConversations]);

  useEffect(() => {
    if (enabled && userId) {
      fetchConversations(true);
    }
  }, [enabled, userId]);

  return {
    conversations,
    loading,
    error,
    hasMore,
    fetchMore: () => fetchConversations(false),
    refresh
  };
}

// Real-time hooks
export function useRealTimeUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = realDataService.subscribeToUsers((snapshot) => {
      const newUsers = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(newUsers);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);

  return { users, loading };
}

export function useRealTimeRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = realDataService.subscribeToRequests((snapshot) => {
      const newRequests = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRequests(newRequests);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);

  return { requests, loading };
}

export function useRealTimeAds() {
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = realDataService.subscribeToAds((snapshot) => {
      const newAds = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAds(newAds);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);

  return { ads, loading };
}
