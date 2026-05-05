'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Activity, mockActivities, RevenueData, mockRevenueData } from '@/data/dashboard-mock';

// Simulated WebSocket/polling for real-time updates
export function useRealTimeActivities(initialActivities: Activity[] = mockActivities) {
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [newActivityId, setNewActivityId] = useState<string | null>(null);

  useEffect(() => {
    const activityTypes = ['order', 'product', 'campaign', 'alert', 'customer'] as const;
    const messages = {
      order: [
        'New order #ORD-{id} placed by Customer',
        'Order #ORD-{id} shipped successfully',
        'Express order #ORD-{id} requires attention',
      ],
      product: [
        'Product inventory updated for SKU-{id}',
        'New product added to catalog',
        'Product review submitted (4.5 stars)',
      ],
      campaign: [
        'Email campaign delivered to {id} subscribers',
        'Flash sale generated ${id} in revenue',
        'Social campaign reached {id}K impressions',
      ],
      alert: [
        'AI detected sales anomaly in Region {id}',
        'System performance optimized by {id}%',
        'Security scan completed successfully',
      ],
      customer: [
        'New VIP customer registered',
        'Customer loyalty milestone reached',
        'Support ticket resolved in {id} mins',
      ],
    };
    const icons = {
      order: 'shopping-cart',
      product: 'package',
      campaign: 'zap',
      alert: 'alert-triangle',
      customer: 'user-check',
    };

    const interval = setInterval(() => {
      const type = activityTypes[Math.floor(Math.random() * activityTypes.length)];
      const messageTemplates = messages[type];
      const template = messageTemplates[Math.floor(Math.random() * messageTemplates.length)];
      const randomId = Math.floor(Math.random() * 9000) + 1000;
      const message = template.replace('{id}', String(randomId));

      const newActivity: Activity = {
        id: `activity-${Date.now()}`,
        type,
        message,
        timestamp: new Date(),
        icon: icons[type],
      };

      setActivities((prev) => [newActivity, ...prev.slice(0, 9)]);
      setNewActivityId(newActivity.id);

      setTimeout(() => setNewActivityId(null), 500);
    }, 8000); // New activity every 8 seconds

    return () => clearInterval(interval);
  }, []);

  return { activities, newActivityId };
}

export function useRealTimeRevenue(initialData: RevenueData[] = mockRevenueData) {
  const [data, setData] = useState<RevenueData[]>(initialData);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsUpdating(true);

      setData((prev) => {
        return prev.map((item, index) => {
          if (index === prev.length - 1) {
            const fluctuation = (Math.random() - 0.5) * 5000;
            return {
              ...item,
              revenue: Math.max(0, item.revenue + fluctuation),
            };
          }
          return item;
        });
      });

      setTimeout(() => setIsUpdating(false), 300);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return { data, isUpdating };
}

export function usePolling<T>(
  fetcher: () => Promise<T>,
  interval: number = 5000
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const fetchData = useCallback(async () => {
    try {
      const result = await fetcherRef.current();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, interval);
    return () => clearInterval(id);
  }, [fetchData, interval]);

  return { data, loading, error, refetch: fetchData };
}
