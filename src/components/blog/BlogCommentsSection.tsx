"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Send,
  Trash2,
  AlertCircle,
} from "lucide-react";

export interface PublicBlogComment {
  _id: string;
  blogSlug: string;
  authorName: string;
  message: string;
  createdAt: string;
}

interface BlogCommentsSectionProps {
  blogSlug: string;
  blogTitle: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "R";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatCommentDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function BlogCommentsSection({
  blogSlug,
  blogTitle,
}: BlogCommentsSectionProps) {
  const [comments, setComments] = useState<PublicBlogComment[]>([]);
  const [canModerate, setCanModerate] = useState(false);
  const [loading, setLoading] = useState(true);

  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Anti-bot honeypot

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/blogs/comments?slug=${encodeURIComponent(blogSlug)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.success && Array.isArray(data.comments)) {
          setComments(data.comments);
          setCanModerate(Boolean(data.canModerate));
        }
      })
      .catch(() => {
        // Keep silent on load fallback
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [blogSlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (authorName.trim().length < 2) {
      setStatusMsg({
        type: "error",
        text: "Please enter your full name (minimum 2 characters).",
      });
      return;
    }

    if (message.trim().length < 5) {
      setStatusMsg({
        type: "error",
        text: "Please write a comment of at least 5 characters.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/blogs/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blogSlug,
          blogTitle,
          authorName: authorName.trim(),
          authorEmail: authorEmail.trim(),
          message: message.trim(),
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to submit comment");
      }
      if (data.comment) {
        setComments((prev) => [data.comment, ...prev]);
      }
      setAuthorName("");
      setAuthorEmail("");
      setMessage("");
      setStatusMsg({
        type: "success",
        text: "Thank you! Your comment has been published below.",
      });
    } catch (err: unknown) {
      setStatusMsg({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Something went wrong while posting your comment.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!window.confirm("Delete this comment?")) return;
    setDeletingId(commentId);
    try {
      const res = await fetch(
        `/api/blogs/comments?id=${encodeURIComponent(commentId)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete comment");
      }
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err: unknown) {
      setStatusMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="comments"
      className="mt-10 p-5 sm:p-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1e3e8a] border border-blue-200/80 flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-tiempos text-xl sm:text-2xl font-normal text-[#002147]">
              Student &amp; Parent Discussion
            </h2>
            <p className="text-xs text-slate-500">
              Have a question about this article or MBBS admissions? Leave a comment below.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-[#002147] border border-slate-200 w-fit shrink-0">
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </span>
      </div>

      {/* Comment Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-4 sm:p-5 space-y-4"
      >
        {/* Honeypot anti-spam field */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Your Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={80}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#002147]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address{" "}
              <span className="text-[11px] font-normal text-slate-400">
                (Optional — kept private)
              </span>
            </label>
            <input
              type="email"
              maxLength={120}
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#002147]"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Your Comment / Question <span className="text-rose-500">*</span>
            </label>
            <span className="text-[11px] text-slate-400">
              {message.length}/1500
            </span>
          </div>
          <textarea
            rows={3}
            required
            maxLength={1500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your thoughts or ask our medical admissions team..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#002147] resize-y"
          />
        </div>

        {statusMsg && (
          <div
            className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
              statusMsg.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            {statusMsg.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-slate-500 hidden sm:block">
            Keep comments respectful and relevant to MBBS abroad admissions.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#00152e] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer ml-auto"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{submitting ? "Posting..." : "Post Comment"}</span>
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-3.5">
        {loading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#002147]" />
            <span>Loading comments...</span>
          </div>
        ) : comments.length === 0 ? (
          <div className="py-8 px-4 rounded-xl border border-dashed border-slate-200 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-700">
              No comments yet
            </p>
            <p className="text-xs text-slate-500">
              Be the first student or parent to ask a question or share feedback!
            </p>
          </div>
        ) : (
          comments.map((comment) => (
            <div
              key={comment._id}
              className="p-4 rounded-xl border border-slate-200/80 bg-white flex items-start gap-3.5"
            >
              <div className="w-9 h-9 rounded-full bg-[#002147] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {getInitials(comment.authorName)}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-slate-900">
                      {comment.authorName}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatCommentDate(comment.createdAt)}
                    </span>
                  </div>
                  {canModerate && (
                    <button
                      type="button"
                      onClick={() => handleDelete(comment._id)}
                      disabled={deletingId === comment._id}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                      title="Delete comment"
                    >
                      {deletingId === comment._id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line break-words">
                  {comment.message}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
