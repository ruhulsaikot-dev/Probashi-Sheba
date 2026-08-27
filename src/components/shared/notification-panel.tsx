'use client';

import { useAppStore } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, CheckCircle2, Info, AlertTriangle, XCircle } from 'lucide-react';

export default function NotificationPanel() {
  const { currentUser, getNotificationsByUser, getUnreadNotificationCount, markNotificationRead } = useAppStore();
  const { t } = useI18n();
  if (!currentUser) return null;

  const notifications = getNotificationsByUser(currentUser.id);
  const unread = getUnreadNotificationCount(currentUser.id);

  const typeIcons: Record<string, any> = {
    info: Info,
    success: CheckCircle2,
    warning: AlertTriangle,
    error: XCircle,
  };

  const typeColors: Record<string, string> = {
    info: 'text-blue-500',
    success: 'text-emerald-500',
    warning: 'text-yellow-500',
    error: 'text-red-500',
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 sm:w-96 p-0" align="end">
        <div className="p-3 border-b flex items-center justify-between">
          <h4 className="font-semibold text-sm">{t('notification.title')}</h4>
          {unread > 0 && <Badge variant="secondary" className="text-xs">{unread} {t('notification.new')}</Badge>}
        </div>
        <ScrollArea className="max-h-80">
          {notifications.length === 0 ? (
            <div className="py-8 text-center text-gray-500 text-sm">{t('notification.no_notifications')}</div>
          ) : (
            <div className="divide-y">
              {notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(n => {
                const Icon = typeIcons[n.type] || Info;
                return (
                  <div
                    key={n.id}
                    className={`p-3 hover:bg-gray-50 cursor-pointer transition-colors ${!n.read ? 'bg-blue-50/50' : ''}`}
                    onClick={() => markNotificationRead(n.id)}
                  >
                    <div className="flex items-start gap-2">
                      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${typeColors[n.type]}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-sm ${!n.read ? 'font-semibold' : 'font-medium'} text-gray-900 truncate`}>{n.title}</p>
                          {!n.read && <div className="h-2 w-2 rounded-full bg-blue-500 shrink-0"></div>}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-xs text-gray-400 mt-1" suppressHydrationWarning>{new Date(n.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}