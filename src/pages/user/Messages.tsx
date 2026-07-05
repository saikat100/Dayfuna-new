import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, MessageSquare, Building2 } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getBookings } from '@/api/booking.api'
import type { Booking } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import apiClient from '@/api/client'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: number
  senderId: number
  content: string
  createdAt: string
}

interface ChatThread {
  booking: Booking
  messages: ChatMessage[]
  unreadCount: number
  lastMessage?: ChatMessage
}

// ─── Mock chat fetcher — replace with real API when available ─────────────────

async function fetchChatMessages(bookingId: number): Promise<ChatMessage[]> {
  try {
    const res = await apiClient.get<{ data: ChatMessage[] }>(`/bookings/${bookingId}/messages`)
    return res.data?.data ?? []
  } catch {
    return []
  }
}

async function sendChatMessage(
  bookingId: number,
  content: string
): Promise<ChatMessage | null> {
  try {
    const res = await apiClient.post<{ data: ChatMessage }>(`/bookings/${bookingId}/messages`, {
      content,
    })
    return res.data?.data ?? null
  } catch {
    return null
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ChatListItem({
  thread,
  isActive,
  onSelect,
  currentUserId,
}: {
  thread: ChatThread
  isActive: boolean
  onSelect: () => void
  currentUserId: number
}) {
  const { booking, lastMessage, unreadCount } = thread
  const agencyName = booking.agency?.name ?? 'Agency'
  const agencyLogo = booking.agency?.logo

  return (
    <button
      onClick={onSelect}
      className={cn(
        'w-full text-left px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors duration-150',
        isActive && 'bg-indigo-50 hover:bg-indigo-50'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        {agencyLogo ? (
          <img
            src={agencyLogo}
            alt={agencyName}
            className="w-10 h-10 rounded-full object-cover border border-slate-200 flex-shrink-0"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-indigo-500" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <p
              className={cn(
                'text-sm font-semibold truncate',
                isActive ? 'text-indigo-900' : 'text-slate-900'
              )}
            >
              {booking.service?.title ?? 'Service'}
            </p>
            {lastMessage && (
              <span className="text-xs text-slate-400 flex-shrink-0">
                {formatDate(lastMessage.createdAt)}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 truncate mt-0.5">{agencyName}</p>
          {lastMessage && (
            <p className="text-xs text-slate-400 truncate mt-0.5">
              {lastMessage.senderId === currentUserId ? 'You: ' : ''}
              {lastMessage.content}
            </p>
          )}
        </div>

        {unreadCount > 0 && (
          <Badge variant="indigo" className="flex-shrink-0 mt-0.5">
            {unreadCount}
          </Badge>
        )}
      </div>
    </button>
  )
}

function MessageBubble({
  message,
  isMine,
}: {
  message: ChatMessage
  isMine: boolean
}) {
  return (
    <div className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[70%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
          isMine
            ? 'bg-indigo-600 text-white rounded-br-sm'
            : 'bg-slate-100 text-slate-800 rounded-bl-sm'
        )}
      >
        <p>{message.content}</p>
        <p
          className={cn(
            'text-xs mt-1',
            isMine ? 'text-indigo-200 text-right' : 'text-slate-400 text-left'
          )}
        >
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Messages() {
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null)
  const [messageText, setMessageText] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [chatMessages, setChatMessages] = useState<Record<number, ChatMessage[]>>({})
  const [loadingMessages, setLoadingMessages] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { data: bookingsResp, loading: bookingsLoading } = useApi<{ data: Booking[] }>(
    () => getBookings({ limit: 50 }),
    { immediate: true }
  )

  const bookings: Booking[] = bookingsResp?.data ?? []

  // Derive current user id from first booking (fallback 0)
  const currentUserId = bookings[0]?.userId ?? 0

  // Build threads from bookings
  const threads: ChatThread[] = bookings.map((b) => {
    const messages = chatMessages[b.id] ?? []
    const lastMessage = messages[messages.length - 1]
    return {
      booking: b,
      messages,
      unreadCount: 0, // real unread would come from API
      lastMessage,
    }
  })

  const selectedThread = threads.find((t) => t.booking.id === selectedBookingId) ?? null

  // Load messages when booking selected
  const loadMessages = useCallback(async (bookingId: number) => {
    if (chatMessages[bookingId]) return
    setLoadingMessages(true)
    const msgs = await fetchChatMessages(bookingId)
    setChatMessages((prev) => ({ ...prev, [bookingId]: msgs }))
    setLoadingMessages(false)
  }, [chatMessages])

  useEffect(() => {
    if (selectedBookingId !== null) {
      loadMessages(selectedBookingId)
    }
  }, [selectedBookingId])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [selectedThread?.messages.length])

  const handleSend = async () => {
    if (!messageText.trim() || selectedBookingId === null) return
    setSendingMessage(true)
    const optimistic: ChatMessage = {
      id: Date.now(),
      senderId: currentUserId,
      content: messageText.trim(),
      createdAt: new Date().toISOString(),
    }
    setChatMessages((prev) => ({
      ...prev,
      [selectedBookingId]: [...(prev[selectedBookingId] ?? []), optimistic],
    }))
    setMessageText('')
    const sent = await sendChatMessage(selectedBookingId, optimistic.content)
    if (sent) {
      setChatMessages((prev) => ({
        ...prev,
        [selectedBookingId]: (prev[selectedBookingId] ?? []).map((m) =>
          m.id === optimistic.id ? sent : m
        ),
      }))
    }
    setSendingMessage(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="space-y-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
        <p className="text-sm text-slate-500 mt-1">Chat with agencies about your bookings</p>
      </div>

      {/* Two-panel layout */}
      <div className="flex rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" style={{ height: 'calc(100vh - 240px)', minHeight: 480 }}>
        {/* Left panel — chat list */}
        <div className="w-80 flex-shrink-0 border-r border-slate-200 flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Conversations
            </p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {bookingsLoading ? (
              <div className="p-4 space-y-3 animate-pulse">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200" />
                    <div className="flex-1 space-y-1.5 py-1">
                      <div className="h-3 bg-slate-200 rounded w-3/4" />
                      <div className="h-2.5 bg-slate-100 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : threads.length === 0 ? (
              <div className="p-6 text-center">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No conversations yet</p>
              </div>
            ) : (
              threads.map((thread) => (
                <ChatListItem
                  key={thread.booking.id}
                  thread={thread}
                  isActive={selectedBookingId === thread.booking.id}
                  onSelect={() => setSelectedBookingId(thread.booking.id)}
                  currentUserId={currentUserId}
                />
              ))
            )}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1 flex flex-col min-w-0">
          {selectedThread === null ? (
            // Empty state
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">Select a conversation</p>
                <p className="text-xs text-slate-400 mt-1">
                  Choose a booking from the list to start messaging
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3">
                {selectedThread.booking.agency?.logo ? (
                  <img
                    src={selectedThread.booking.agency.logo}
                    alt={selectedThread.booking.agency.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-4 h-4 text-indigo-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {selectedThread.booking.service?.title ?? 'Service'}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {selectedThread.booking.agency?.name}
                  </p>
                </div>
                <StatusBadge status={selectedThread.booking.status} />
              </div>

              {/* Messages area */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
                {loadingMessages ? (
                  <div className="flex-1 flex items-center justify-center">
                    <span className="inline-block w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (chatMessages[selectedThread.booking.id] ?? []).length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
                    <MessageSquare className="w-8 h-8 text-slate-300 mb-2" />
                    <p className="text-xs text-slate-400">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  (chatMessages[selectedThread.booking.id] ?? []).map((msg) => (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      isMine={msg.senderId === currentUserId}
                    />
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message input */}
              <div className="px-4 py-3 border-t border-slate-100 flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    placeholder="Type a message…"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={sendingMessage}
                  />
                </div>
                <Button
                  size="md"
                  onClick={handleSend}
                  disabled={!messageText.trim() || sendingMessage}
                  isLoading={sendingMessage}
                  className="flex-shrink-0"
                  leftIcon={!sendingMessage ? <Send className="w-4 h-4" /> : undefined}
                >
                  Send
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
