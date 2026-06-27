/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, CheckCheck, Inbox, Award, Calendar, RefreshCw, AlertCircle, Info } from 'lucide-react';
import { FCMNotification } from '../types';

interface NotificationCenterProps {
  notifications: FCMNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  isOpen,
  onClose
}) => {
  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: FCMNotification['type']) => {
    switch (type) {
      case 'spin_ready':
        return <RefreshCw className="text-amber-400" size={16} />;
      case 'daily_ready':
        return <Calendar className="text-emerald-400" size={16} />;
      case 'withdrawal_update':
        return <Award className="text-gold-400" size={16} />;
      case 'admin_push':
        return <AlertCircle className="text-rose-400" size={16} />;
      default:
        return <Info className="text-sky-400" size={16} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-140"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-dark-card border-l border-gold-400/10 z-150 flex flex-col shadow-2xl font-sans"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-dark-bg">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-gold-400/10 text-gold-400 rounded-lg">
                  <Bell size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-display">
                    FCM Notifications
                  </h3>
                  <p className="text-[10px] text-white/50">
                    {unreadCount} unread message{unreadCount !== 1 && 's'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllRead}
                    title="Mark all as read"
                    className="p-1.5 text-white/40 hover:text-gold-400 transition-colors"
                  >
                    <CheckCheck size={16} />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-1.5 text-white/40 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-white/30">
                  <Inbox size={48} className="mb-2 opacity-30" />
                  <p className="text-xs font-semibold">Your inbox is clean</p>
                  <p className="text-[10px] text-white/40 max-w-[200px] mt-1">
                    System messages, rewards reminders, and updates will show up here.
                  </p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <motion.div
                    key={notif.id}
                    layoutId={`notif-${notif.id}`}
                    className={`p-3 rounded-xl border transition-all flex gap-3 relative ${
                      notif.read
                        ? 'bg-white/[0.02] border-white/5 opacity-70'
                        : 'bg-gold-400/[0.03] border-gold-400/15 hover:border-gold-400/30'
                    }`}
                  >
                    {/* Unread indicator */}
                    {!notif.read && (
                      <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-gold-400 animate-pulse" />
                    )}

                    <div className="p-2 bg-white/5 rounded-lg shrink-0 h-9 w-9 flex items-center justify-center border border-white/5">
                      {getNotificationIcon(notif.type)}
                    </div>

                    <div className="flex-1 min-w-0 pr-4">
                      <h4 className={`text-xs font-bold leading-snug truncate ${notif.read ? 'text-white/80' : 'text-white'}`}>
                        {notif.title}
                      </h4>
                      <p className="text-[11px] text-white/50 leading-relaxed mt-0.5">
                        {notif.body}
                      </p>
                      <span className="text-[9px] font-mono text-white/30 block mt-2">
                        {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {!notif.read && (
                      <button
                        onClick={() => onMarkRead(notif.id)}
                        className="absolute bottom-2 right-2 text-[10px] font-bold text-gold-400 bg-gold-400/10 px-1.5 py-0.5 rounded transition-all hover:bg-gold-400 hover:text-black cursor-pointer"
                      >
                        Read
                      </button>
                    )}
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer Clear All button */}
            {notifications.length > 0 && (
              <div className="p-3 border-t border-white/5 bg-dark-bg text-center">
                <button
                  onClick={onClearAll}
                  className="text-[11px] font-bold text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  Clear All History
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Global Floating Toast Container and Component
interface FloatingPushAlertProps {
  notification: FCMNotification | null;
  onClose: () => void;
}

export const FloatingPushAlert: React.FC<FloatingPushAlertProps> = ({ notification, onClose }) => {
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [notification, onClose]);

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-200 bg-black/90 border border-gold-400/40 backdrop-blur-md rounded-2xl p-3.5 shadow-2xl flex items-start gap-3 pointer-events-auto cursor-pointer"
          onClick={onClose}
        >
          <div className="p-2 bg-gold-400 text-black rounded-xl">
            <Bell size={18} className="animate-bounce" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[9px] bg-gold-400/15 text-gold-400 px-1.5 py-0.5 rounded font-bold font-mono">
                COINARA FCM
              </span>
              <span className="text-[8px] text-white/40">just now</span>
            </div>
            <h4 className="text-xs font-bold text-white font-display mt-1 truncate">
              {notification.title}
            </h4>
            <p className="text-[10px] text-white/60 leading-normal mt-0.5">
              {notification.body}
            </p>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-1 text-white/40 hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
