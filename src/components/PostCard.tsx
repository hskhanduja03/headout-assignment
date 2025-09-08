// src/components/PostCard.tsx
import React, { useState, useEffect } from "react";
import {
  Heart,
  MessageCircle,
  Share,
  MoreHorizontal,
  MapPin,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

interface Location {
  type?: string;
  coordinates?: [number, number];
  name?: string;
}

interface Post {
  _id: string;
  userId: {
    username: string;
    profilePic?: string;
    isVerified?: boolean;
  };
  image: {
    url: string;
  };
  caption?: string;
  location?: Location;
  likesCount?: number;
  sharesCount?: number;
  commentsCount?: number;
  createdAt?: string;
  likedByMe?: boolean;
}

interface CommentItem {
  _id: string;
  postId: string;
  userId: {
    username: string;
    profilePic?: string;
  };
  text: string;
  createdAt: string;
}

interface CommentsListProps {
  postId: string;
  backendURL: string;
  token: string | null;
  onNewComment: (c: CommentItem) => void;
}

const CommentsList: React.FC<CommentsListProps> = ({
  postId,
  backendURL,
  token,
  onNewComment,
}) => {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${backendURL}/api/posts/${postId}/comments`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments(res.data.comments || []);
    } catch (err) {
      console.error("Failed to load comments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handlePostComment = async () => {
    if (!token) {
      alert("Please login to comment");
      return;
    }
    if (!text.trim()) return;
    setPosting(true);
    try {
      const res = await axios.post(
        `${backendURL}/api/posts/${postId}/comments`,
        { text: text.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.status === 201) {
        const created = res.data;
        setComments((prev) => [created, ...prev]);
        setText("");
        onNewComment(created);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to post comment.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="mt-3">
      {/* Input */}
      <div className="space-y-2 mb-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 resize-none focus:outline-none"
          rows={2}
        />
        <div className="flex justify-end">
          <button
            onClick={handlePostComment}
            disabled={posting}
            className="bg-purple-500 text-white px-4 py-2 rounded-xl disabled:opacity-50"
          >
            {posting ? "Posting…" : "Post"}
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <p className="text-gray-400 text-sm">Loading comments...</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {comments.map((c) => (
            <div
              key={c._id}
              className="bg-white/5 p-3 rounded-lg space-y-2 shadow-sm hover:bg-white/10 transition"
            >
              {/* Header: Avatar + Username */}
              <div className="flex items-center space-x-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold">
                  {c.username.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-gray-200">
                  {c.username}
                </span>
              </div>

              {/* Comment text */}
              <p className="text-sm text-gray-100">{c.text}</p>

              {/* Timestamp */}
              <span className="block text-xs text-gray-500">
                {new Date(c.createdAt).toLocaleString()}
              </span>
            </div>
          ))}

          {comments.length === 0 && (
            <p className="text-gray-400 text-sm">No comments yet</p>
          )}
        </div>
      )}
    </div>
  );
};

const PostCard: React.FC<{ post: Post }> = ({ post }) => {
  const { backendURL } = useAuth();
  const token = localStorage.getItem("vistagram_token");
  const navigate = useNavigate();

  const [likesCount, setLikesCount] = useState(post.likesCount ?? 0);
  const [liked, setLiked] = useState(!!post.likedByMe);
  const [sharesCount, setSharesCount] = useState(post.sharesCount ?? 0);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount ?? 0);
  const [liking, setLiking] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    setLikesCount(post.likesCount ?? 0);
    setLiked(!!post.likedByMe);
    setSharesCount(post.sharesCount ?? 0);
    setCommentsCount(post.commentsCount ?? 0);
  }, [post]);

  const handleLike = async () => {
    if (!token) {
      alert("Please login to like posts");
      return;
    }
    setLiking(true);
    const prevLiked = liked;
    setLiked(!prevLiked);
    setLikesCount((prev) => prev + (prevLiked ? -1 : 1));

    try {
      const res = await axios.post(
        `${backendURL}/api/posts/${post._id}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (typeof res.data.likesCount === "number")
        setLikesCount(res.data.likesCount);
      if (typeof res.data.liked === "boolean") setLiked(res.data.liked);
    } catch {
      setLiked(prevLiked);
      setLikesCount((prev) => prev + (prevLiked ? 1 : -1));
    } finally {
      setLiking(false);
    }
  };

  const handleShare = async () => {
    if (!token) {
      alert("Please login to share posts");
      return;
    }
    setSharing(true);
    try {
      const res = await axios.post(
        `${backendURL}/api/posts/${post._id}/share`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data) {
        setSharesCount(res.data.sharesCount ?? sharesCount + 1);
        const shareUrl = res.data.shareUrl;
        if ((navigator as any).share) {
          await (navigator as any).share({
            title: post.userId.username,
            text: post.caption ?? "",
            url: shareUrl,
          });
        } else {
          await navigator.clipboard?.writeText(shareUrl);
          window.open(shareUrl, "_blank");
          alert("Share link copied!");
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="bg-black/20 backdrop-blur-sm rounded-3xl overflow-hidden border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <div
            onClick={() => navigate(`/profile/${post.userId.username}`)}
            className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 p-0.5 cursor-pointer"
          >
            <img
              src={
                post.userId.profilePic ||
                "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
              }
              alt={post.userId.username}
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <div>
            <div
              onClick={() => navigate(`/profile/${post.userId.username}`)}
              className="flex items-center space-x-1 cursor-pointer"
            >
              <p className="text-white font-semibold text-sm">
                {post.userId.username}
              </p>
              {post.userId.isVerified && (
                <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
            </div>
            {post.location && (
              <div className="flex items-center space-x-1">
                <MapPin size={12} className="text-gray-400" />
                <p className="text-gray-400 text-xs">
                  {post.location.name ?? "Unknown Location"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image */}
      <div className="relative">
        <img
          src={post.image.url}
          alt="Post"
          className="w-full aspect-square object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
      </div>

      {/* Body */}
      <div className="p-4">
        {/* Actions */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLike}
              disabled={liking}
              className={`transition-transform ${
                liked ? "text-pink-400" : "text-gray-400"
              }`}
            >
              <Heart size={24} fill={liked ? "currentColor" : "none"} />
            </button>
            <button
              onClick={() => setShowComments((s) => !s)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <MessageCircle size={24} />
            </button>
            <button
              onClick={handleShare}
              disabled={sharing}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <Share size={24} />
            </button>
          </div>
          <p className="text-gray-400 text-sm">
            {post.createdAt && new Date(post.createdAt).toLocaleString()}
          </p>
        </div>

        {/* Stats */}
        <p className="text-white font-semibold text-sm mb-1">
          {likesCount.toLocaleString()} likes
        </p>
        <p className="text-gray-400 text-xs mb-2">
          {sharesCount.toLocaleString()} shares •{" "}
          {commentsCount.toLocaleString()} comments
        </p>

        {/* Caption */}
        <div className="text-sm mb-2">
          <span className="text-white font-semibold mr-2">
            {post.userId.username}
          </span>
          <span className="text-gray-300">{post.caption}</span>
        </div>

        {/* Comments */}
        {showComments && (
          <CommentsList
            postId={post._id}
            backendURL={backendURL}
            token={token}
            onNewComment={() => setCommentsCount((c) => c + 1)}
          />
        )}
      </div>
    </div>
  );
};

export default PostCard;
