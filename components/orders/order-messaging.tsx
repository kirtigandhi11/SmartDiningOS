"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle, Send, User, UserCheck } from "lucide-react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { Socket } from "socket.io-client";

interface OrderMessage {
  id: string;
  orderId?: string;
  senderId?: string;
  senderRole?: string;
  userId?: string;
  message: string;
  createdAt: Date;
  isRead?: boolean;
}

interface OrderMessagingProps {
  orderId: string;
  socket: Socket | null;
  userId?: string;
  userRole?: string;
}

export function OrderMessaging({
  orderId,
  socket,
  userId,
  userRole = "CUSTOMER",
}: OrderMessagingProps) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<OrderMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUserId = userId || (session?.user as any)?.id;
  const currentUserRole = userRole || (session?.user as any)?.role || "CUSTOMER";

  // Fetch messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/orders/${orderId}/messages`);
        if (response.ok) {
          const data = await response.json();
          setMessages(data.messages || []);
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [orderId]);

  // Listen for new messages via Socket.io
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (data: OrderMessage & { orderId?: string }) => {
      if (data.id && (!data.orderId || data.orderId === orderId)) {
        // Ensure senderId and senderRole are set for socket messages
        const messageWithSender = {
          ...data,
          senderId: data.senderId || data.userId,
          senderRole: data.senderRole || (data as any).user?.role,
        };
        setMessages((prev) => [...prev, messageWithSender]);
        scrollToBottom();
      }
    };

    socket.on("new-message", handleNewMessage);

    return () => {
      socket.off("new-message", handleNewMessage);
    };
  }, [socket, orderId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch(`/api/orders/${orderId}/messages`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error("Failed to fetch messages:", error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || loading) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/orders/${orderId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: newMessage.trim(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessages((prev) => [...prev, data.message]);
        setNewMessage("");
        scrollToBottom();
      } else {
        throw new Error("Failed to send message");
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      alert("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Messages
        </CardTitle>
        <CardDescription>
          Chat with restaurant staff about your order
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Messages List */}
        <div className="h-64 overflow-y-auto space-y-3 p-2 border rounded-lg bg-muted/20">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
              No messages yet. Start a conversation!
            </div>
          ) : (
            <AnimatePresence>
              {messages.map((message) => {
                // Use senderId if available, fallback to userId
                const messageSenderId = message.senderId || message.userId;
                // Use senderRole if available, fallback to user.role
                const messageSenderRole = message.senderRole || (message as any).user?.role;
                const isOwnMessage = messageSenderId === currentUserId;
                const isStaff = messageSenderRole && messageSenderRole !== "CUSTOMER";

                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex gap-2 ${isOwnMessage ? "flex-row-reverse" : ""}`}
                  >
                    <div
                      className={`flex flex-col gap-1 max-w-[80%] ${
                        isOwnMessage ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`rounded-lg px-3 py-2 ${
                          isOwnMessage
                            ? "bg-primary text-primary-foreground"
                            : isStaff
                            ? "bg-blue-500 text-white"
                            : "bg-muted"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words">
                          {message.message}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        {isStaff && (
                          <UserCheck className="h-3 w-3" />
                        )}
                        <span>
                          {formatDistanceToNow(new Date(message.createdAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="flex gap-2">
          <Textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            rows={2}
            className="resize-none"
          />
          <Button
            onClick={sendMessage}
            disabled={!newMessage.trim() || loading}
            size="icon"
            className="flex-shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

