"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import {
  Film,
  Play,
  Trash2,
  Edit3,
  ExternalLink,
  Eye,
  X,
  Loader2,
  AlertCircle,
  Plus,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const YouTubeIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

interface GalleryVideo {
  _id: string;
  merchantId: string;
  title: string;
  description?: string;
  videoUrl: string;
  publicId?: string;
  thumbnailUrl?: string;
  duration?: number;
  aspectRatio: "portrait" | "landscape" | "square";
  tags: string[];
  views: number;
  createdAt: string;
}

interface GalleryManagerProps {
  storeSlug?: string;
}

export function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  return match ? match[1] : null;
}

export function getYouTubeEmbedUrl(url: string): string | null {
  const id = getYouTubeId(url);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}

export function getYouTubeThumbnail(url: string): string {
  const id = getYouTubeId(url);
  if (!id) return "";
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}

export default function GalleryManager({ storeSlug }: GalleryManagerProps) {
  const [videos, setVideos] = useState<GalleryVideo[]>([]);
  const [loading, setLoading] = useState(true);

  // Simple Add Video Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);

  // Edit State
  const [editingVideo, setEditingVideo] = useState<GalleryVideo | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete State
  const [deleteConfirmVideo, setDeleteConfirmVideo] = useState<GalleryVideo | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Preview / Playback Modal State
  const [previewVideo, setPreviewVideo] = useState<GalleryVideo | null>(null);

  // Get Auth Token
  const getToken = () => {
    return typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
  };

  // Fetch Merchant's Videos
  const fetchVideos = async () => {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch(apiUrl("/gallery"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setVideos(data);
      }
    } catch (e) {
      console.error("Error fetching merchant videos:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // Submit New Video (Title + URL only)
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim()) {
      setFormError("Please enter a title for the video");
      return;
    }
    if (!videoUrl.trim()) {
      setFormError("Please enter a YouTube video URL");
      return;
    }

    const token = getToken();
    if (!token) {
      setFormError("Authentication required. Please refresh or log in again.");
      return;
    }

    setFormError("");
    setSubmitting(true);

    try {
      const res = await fetch(apiUrl("/gallery/url"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: videoTitle.trim(),
          videoUrl: videoUrl.trim(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to add video");
      }

      setFormSuccess(true);
      await fetchVideos();

      setTimeout(() => {
        resetAddForm();
        setShowAddForm(false);
      }, 1000);
    } catch (err: any) {
      console.error("Add video error:", err);
      setFormError(err.message || "Failed to add video. Please check the URL.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetAddForm = () => {
    setVideoTitle("");
    setVideoUrl("");
    setFormError("");
    setFormSuccess(false);
  };

  // Open Edit Modal
  const openEditModal = (video: GalleryVideo) => {
    setEditingVideo(video);
    setEditTitle(video.title);
    setEditUrl(video.videoUrl);
  };

  // Submit Edit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo) return;
    if (!editTitle.trim() || !editUrl.trim()) {
      alert("Title and Video URL are required.");
      return;
    }

    setSavingEdit(true);
    try {
      const token = getToken();
      const res = await fetch(apiUrl(`/gallery/${editingVideo._id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          videoUrl: editUrl.trim(),
        }),
      });

      if (!res.ok) throw new Error("Failed to update video");

      await fetchVideos();
      setEditingVideo(null);
    } catch (err: any) {
      alert(err.message || "Failed to update video");
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete Video
  const handleDeleteVideo = async (video: GalleryVideo) => {
    setDeleting(true);
    try {
      const token = getToken();
      const res = await fetch(apiUrl(`/gallery/${video._id}`), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to delete video");

      setVideos((prev) => prev.filter((v) => v._id !== video._id));
      setDeleteConfirmVideo(null);
    } catch (err: any) {
      alert(err.message || "Error deleting video");
    } finally {
      setDeleting(false);
    }
  };

  const effectiveSlug =
    storeSlug || (typeof window !== "undefined" ? localStorage.getItem("website_slug") : "");

  // Live YouTube detection for the add form
  const liveYtId = getYouTubeId(videoUrl);
  const liveThumbnail = liveYtId ? `https://img.youtube.com/vi/${liveYtId}/hqdefault.jpg` : null;
  const liveIsShort = videoUrl.toLowerCase().includes("/shorts/");

  return (
    <div className="space-y-6">
      {/* ─── Top Bar & Actions ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-cream/70 border border-sand/20 rounded-xl p-4">
        <div>
          <h4 className="text-sm font-bold text-forest flex items-center gap-2">
            <Film className="w-4 h-4 text-forest" />
            Storefront Video Gallery
          </h4>
          <p className="text-xs text-bark/70 mt-0.5">
            Add YouTube videos and Shorts to showcase your products, recipes, and demos on your storefront.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {effectiveSlug && (
            <a
              href={`/${effectiveSlug}/gallery`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sand/30 bg-ivory hover:bg-cream text-bark/80 font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-forest" />
              View Storefront Gallery
            </a>
          )}

          <Button
            variant="contained"
            size="sm"
            startIcon={showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            onClick={() => {
              if (showAddForm) resetAddForm();
              setShowAddForm(!showAddForm);
            }}
          >
            {showAddForm ? "Cancel" : "Add Video"}
          </Button>
        </div>
      </div>

      {/* ─── Clean 2-Field Add Form (Expandable) ─── */}
      {showAddForm && (
        <div className="bg-cream border border-forest/20 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4 animate-slide-up">
          <div className="flex items-center justify-between pb-3 border-b border-sand/15">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center">
                <YouTubeIcon className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-bold text-forest uppercase tracking-wider">
                Add YouTube Video
              </h5>
            </div>

            <button
              onClick={() => {
                resetAddForm();
                setShowAddForm(false);
              }}
              className="text-bark/40 hover:text-bark/80 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Feedback messages */}
          {formError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Video successfully added to your gallery!</span>
            </div>
          )}

          <form onSubmit={handleAddSubmit} className="space-y-4">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-bark/80 block">
                Video Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. How We Prepare Our Signature Jollof Rice"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-ivory rounded-lg border border-sand/20 text-xs text-forest focus:border-forest outline-none transition-colors"
              />
            </div>

            {/* Video URL (YouTube) */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-bark/80 block">
                YouTube Video URL <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <YouTubeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-600" />
                <input
                  type="url"
                  required
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/... or Shorts URL"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-ivory rounded-lg border border-sand/20 text-xs text-forest focus:border-forest outline-none transition-colors"
                />
              </div>
              <p className="text-[11px] text-bark/60">
                Paste any standard YouTube link, short link (<span className="font-mono">youtu.be</span>), or YouTube Short.
              </p>
            </div>

            {/* Live Thumbnail Preview */}
            {liveThumbnail && (
              <div className="p-3 rounded-xl bg-ivory border border-sand/20 flex items-center gap-3">
                <div className={`relative ${liveIsShort ? "w-14 aspect-[9/16]" : "w-24 aspect-video"} bg-black rounded-lg overflow-hidden shrink-0`}>
                  <img
                    src={liveThumbnail}
                    alt="YouTube Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <Play className="w-4 h-4 text-white fill-white" />
                  </div>
                </div>
                <div className="space-y-0.5 overflow-hidden">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 flex items-center gap-1">
                    <YouTubeIcon className="w-3 h-3" />
                    {liveIsShort ? "YouTube Short Detected" : "YouTube Video Ready"}
                  </span>
                  <p className="text-xs font-semibold text-forest truncate">
                    {videoTitle || "Thumbnail auto-extracted"}
                  </p>
                  <p className="text-[10px] text-bark/60 truncate">
                    ID: {liveYtId}
                  </p>
                </div>
              </div>
            )}

            {/* Submit & Cancel Buttons */}
            <div className="flex justify-end items-center gap-2.5 pt-2 border-t border-sand/15">
              <Button
                type="button"
                variant="text"
                size="sm"
                onClick={() => {
                  resetAddForm();
                  setShowAddForm(false);
                }}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                size="sm"
                disabled={submitting}
                startIcon={submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              >
                {submitting ? "Adding..." : "Add to Gallery"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* ─── Video Listing Grid ─── */}
      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center space-y-2 text-bark/60">
          <Loader2 className="w-6 h-6 animate-spin text-forest" />
          <p className="text-xs font-semibold">Loading gallery videos...</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="bg-ivory/50 border border-dashed border-sand/40 rounded-xl p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mx-auto text-xl">
            <YouTubeIcon className="w-6 h-6" />
          </div>
          <h5 className="font-bold text-sm text-forest">No Videos in Gallery Yet</h5>
          <p className="text-xs text-bark/60 max-w-md mx-auto leading-relaxed">
            Add YouTube video links or Shorts to display on your storefront gallery. Visitors can watch directly without leaving your site.
          </p>
          <Button
            variant="outlined"
            size="sm"
            startIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setShowAddForm(true)}
          >
            Add Your First Video
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((video) => {
            const ytId = getYouTubeId(video.videoUrl);
            const thumb = video.thumbnailUrl || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "/my247shop-logo.png");
            const isShort = video.aspectRatio === "portrait" || video.videoUrl.toLowerCase().includes("/shorts/");

            return (
              <div
                key={video._id}
                className="bg-cream border border-sand/20 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
              >
                {/* Thumbnail / Play Preview */}
                <div
                  onClick={() => setPreviewVideo(video)}
                  className="relative aspect-video bg-black cursor-pointer overflow-hidden group/thumb"
                >
                  <img
                    src={thumb}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-300"
                  />

                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/30 group-hover/thumb:bg-black/20 flex items-center justify-center transition-all">
                    <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg transform group-hover/thumb:scale-110 transition-transform">
                      <Play className="w-5 h-5 ml-0.5 fill-white" />
                    </div>
                  </div>

                  {/* Top Badge */}
                  <div className="absolute top-2 left-2 flex items-center gap-1.5 pointer-events-none">
                    <span className="bg-black/75 text-white px-2 py-0.5 rounded text-[10px] font-medium backdrop-blur-xs flex items-center gap-1">
                      <YouTubeIcon className="w-3 h-3 text-red-500" />
                      {isShort ? "YouTube Short" : "YouTube"}
                    </span>
                  </div>
                </div>

                {/* Video Info & Controls */}
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h5
                      onClick={() => setPreviewVideo(video)}
                      className="font-bold text-xs text-forest line-clamp-2 hover:underline cursor-pointer"
                      title={video.title}
                    >
                      {video.title}
                    </h5>
                    <p className="text-[10px] text-bark/60 truncate font-mono">
                      {video.videoUrl}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-sand/10 flex items-center justify-between text-[11px] text-bark/60">
                    <span className="flex items-center gap-1 text-[11px]">
                      <Eye className="w-3 h-3 text-bark/40" />
                      {video.views || 0} views
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setPreviewVideo(video)}
                        className="px-2 py-1 rounded-md bg-forest/10 hover:bg-forest/20 text-forest text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        Preview
                      </button>
                      <button
                        onClick={() => openEditModal(video)}
                        className="p-1.5 rounded-md hover:bg-forest/10 text-forest transition-colors cursor-pointer"
                        title="Edit Title & URL"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmVideo(video)}
                        className="p-1.5 rounded-md hover:bg-red-50 text-red-600 transition-colors cursor-pointer"
                        title="Delete Video"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── Video Preview Modal ─── */}
      {previewVideo && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-stone-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10 space-y-3 p-4 animate-scale-up">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-white">
              <h5 className="font-bold text-sm truncate pr-4">{previewVideo.title}</h5>
              <button
                onClick={() => setPreviewVideo(null)}
                className="text-stone-400 hover:text-white p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black rounded-xl overflow-hidden">
              {getYouTubeId(previewVideo.videoUrl) ? (
                <iframe
                  src={getYouTubeEmbedUrl(previewVideo.videoUrl) || ""}
                  title={previewVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={previewVideo.videoUrl} controls autoPlay className="w-full h-full" />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── Edit Modal (Title + URL only) ─── */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-cream rounded-2xl p-6 shadow-xl border border-sand/20 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between pb-2 border-b border-sand/15">
              <h5 className="font-bold text-sm text-forest">Edit Video</h5>
              <button
                onClick={() => setEditingVideo(null)}
                className="text-bark/40 hover:text-bark/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-bark/80 block">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-ivory rounded-lg border border-sand/20 text-xs text-forest focus:border-forest outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-bark/80 block">YouTube Video URL</label>
                <input
                  type="url"
                  required
                  value={editUrl}
                  onChange={(e) => setEditUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-ivory rounded-lg border border-sand/20 text-xs text-forest focus:border-forest outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-sand/15">
                <Button
                  type="button"
                  variant="text"
                  size="sm"
                  onClick={() => setEditingVideo(null)}
                  disabled={savingEdit}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  size="sm"
                  disabled={savingEdit}
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation Modal ─── */}
      {deleteConfirmVideo && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-cream rounded-2xl p-5 shadow-xl border border-sand/20 text-center space-y-4 animate-scale-up">
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <h5 className="font-bold text-sm text-bark">Delete Video?</h5>
              <p className="text-xs text-bark/70 leading-relaxed">
                Are you sure you want to remove <span className="font-semibold text-forest">"{deleteConfirmVideo.title}"</span> from your storefront gallery?
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 pt-1">
              <Button
                type="button"
                variant="outlined"
                size="sm"
                onClick={() => setDeleteConfirmVideo(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <button
                type="button"
                onClick={() => handleDeleteVideo(deleteConfirmVideo)}
                disabled={deleting}
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {deleting ? "Deleting..." : "Delete Video"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
