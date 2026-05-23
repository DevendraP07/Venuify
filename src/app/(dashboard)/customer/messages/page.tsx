"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";
import { api } from "@/trpc/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, Send, Loader2 } from "lucide-react";

const QUICK_TEMPLATES = [
  "Can you confirm the hall setup details?",
  "Is catering service available?",
  "What is the parking capacity?",
  "Can we reschedule the booking?",
  "Please share the event checklist.",
];

export default function CustomerMessagesPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") ?? undefined;
  const [content, setContent] = useState("");
  const [receiverId, setReceiverId] = useState("");
  const [sending, setSending] = useState(false);
  const utils = api.useUtils();

  const { data: inbox, isLoading } = api.message.inbox.useQuery();
  const sendMsg = api.message.send.useMutation({
    onSuccess: () => {
      setContent("");
      void utils.message.inbox.invalidate();
      toast.success("Message sent!");
    },
  });

  const conversations = inbox?.reduce(
    (acc, m) => {
      const other = m.sender?.id === receiverId ? m.receiver : m.sender;
      if (other && !acc.find((c) => c.id === other.id)) {
        acc.push({ id: other.id ?? "", name: other.name ?? "", role: other.role ?? "" });
      }
      return acc;
    },
    [] as { id: string; name: string; role: string }[],
  ) ?? [];

  const currentMessages =
    inbox?.filter((m) => m.sender?.id === receiverId || m.receiver?.id === receiverId) ?? [];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !receiverId) {
      toast.error("Select a recipient and enter a message");
      return;
    }
    setSending(true);
    try {
      await sendMsg.mutateAsync({ receiverId, content, bookingId });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0d1f3c]">Messages</h1>
        <p className="text-sm text-muted-foreground mt-1">Communicate with hall management</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Inbox list */}
        <Card className="border-black/[0.07]">
          <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Conversations</CardTitle></CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-2">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
              </div>
            ) : conversations.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground text-center">No messages yet.</p>
            ) : (
              <div className="divide-y">
                {conversations.map((c) => (
                  // FIX: added type="button" to all bare button elements
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setReceiverId(c.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#f7f8fc] transition ${receiverId === c.id ? "bg-[#f0f2f8]" : ""}`}
                  >
                    <div className="h-9 w-9 rounded-full bg-[#1a2f5e] flex items-center justify-center text-sm font-bold text-white shrink-0">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0d1f3c]">{c.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{c.role?.replace("_", " ")}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Chat area */}
        <div className="lg:col-span-2">
          <Card className="border-black/[0.07] flex flex-col h-[520px]">
            <CardHeader className="border-b pb-3">
              <CardTitle className="text-sm text-[#0d1f3c]">
                {receiverId
                  ? (conversations.find((c) => c.id === receiverId)?.name ?? "Conversation")
                  : "Select a conversation"}
              </CardTitle>
            </CardHeader>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {!receiverId && (
                <div className="flex h-full items-center justify-center">
                  <div className="text-center">
                    <MessageSquare className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Select a conversation to start messaging</p>
                  </div>
                </div>
              )}
              {currentMessages.map((m) => {
                const isMe = m.sender?.id !== receiverId;
                return (
                  <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isMe ? "bg-[#1a2f5e] text-white rounded-br-sm" : "bg-[#f0f2f8] text-[#0d1f3c] rounded-bl-sm"}`}>
                      <p className="text-sm">{m.content}</p>
                      <p className={`text-[10px] mt-1 ${isMe ? "text-white/60" : "text-muted-foreground"}`}>
                        {format(new Date(m.createdAt), "hh:mm a")}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {receiverId && (
              <div className="border-t p-3 space-y-2">
                {/* Quick templates */}
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {QUICK_TEMPLATES.map((t) => (
                    // FIX: type="button"
                    <button
                      type="button"
                      key={t}
                      onClick={() => setContent(t)}
                      className="shrink-0 rounded-full border border-black/10 bg-[#f7f8fc] px-3 py-1 text-[11px] text-[#555] hover:border-[#1a2f5e] hover:text-[#1a2f5e] transition"
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSend} className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="bg-[#1a2f5e] text-white shrink-0"
                    disabled={sending}
                  >
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </form>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}