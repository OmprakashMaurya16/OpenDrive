import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  FileText, Image as ImageIcon, FileVideo, FileAudio, FileArchive, FileCode, File as FileIcon,
  HardDrive, LayoutList, LayoutGrid, Clock, UploadCloud, Download, Eye, Globe, Lock, Loader2, ArrowRight
} from "lucide-react";
import DashboardLayout from "../layout/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import FilePreviewModal from "../components/FilePreviewModal";

const API_URL = import.meta.env.VITE_API_URL;

const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getFileCategory = (type = "", name = "") => {
  const m = type.toLowerCase();
  const ext = (name.split(".").pop() ?? "").toLowerCase();
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("audio/")) return "audio";
  if (m.includes("pdf")) return "pdf";
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return "archive";
  if (["js","ts","jsx","tsx","py","java","c","cpp","cs","go","rb","php","html","css","json","xml","yaml","yml","sh","bat"].includes(ext)) return "code";
  if (["doc","docx","txt","md","rtf","odt","csv","xls","xlsx","ppt","pptx"].includes(ext)) return "doc";
  return "file";
};

const FILE_META = {
  image:   { Icon: ImageIcon,   color: "#a855f7", bg: "rgba(168,85,247,0.12)",  label: "Image"    },
  video:   { Icon: FileVideo,   color: "#3b82f6", bg: "rgba(59,130,246,0.12)",  label: "Video"    },
  audio:   { Icon: FileAudio,   color: "#22c55e", bg: "rgba(34,197,94,0.12)",   label: "Audio"    },
  pdf:     { Icon: FileText,    color: "#ef4444", bg: "rgba(239,68,68,0.12)",   label: "PDF"      },
  archive: { Icon: FileArchive, color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  label: "Archive"  },
  code:    { Icon: FileCode,    color: "#06b6d4", bg: "rgba(6,182,212,0.12)",   label: "Code"     },
  doc:     { Icon: FileText,    color: "#f97316", bg: "rgba(249,115,22,0.12)",  label: "Document" },
  file:    { Icon: FileIcon,    color: "#6b7280", bg: "rgba(107,114,128,0.12)", label: "File"     },
};

const FileIconBox = ({ type = "", name = "", size = 18, boxSize = 36 }) => {
  const cat = getFileCategory(type, name);
  const { Icon, color, bg } = FILE_META[cat];
  return (
    <div style={{
      width: boxSize, height: boxSize, borderRadius: "0.5rem",
      background: bg, border: `1px solid ${color}28`,
      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}>
      <Icon size={size} color={color} />
    </div>
  );
};

const Dashboard = () => {
  const { token, user } = useAuth();
  const [stats, setStats] = useState({ credits: 0, plan: "Free", totalFiles: 0, totalSize: 0 });
  const [recentFiles, setRecentFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState(window.innerWidth < 768 ? "list" : "grid");
  const [previewFile, setPreviewFile] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch credits
      const creditsRes = await fetch(`${API_URL}/user/credits`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let creditsData = { credits: 0, plan: "Free" };
      if (creditsRes.ok) {
        creditsData = await creditsRes.json();
      }

      // Fetch files
      const filesRes = await fetch(`${API_URL}/files/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let files = [];
      if (filesRes.ok) {
        const data = await filesRes.json();
        files = Array.isArray(data) ? data : (data.files ?? []);
      }

      // Sort files by date descending
      files.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
      
      const totalSize = files.reduce((acc, f) => acc + (f.size || 0), 0);

      setStats({
        credits: creditsData.credits || 0,
        plan: creditsData.plan || "Free",
        totalFiles: files.length,
        totalSize
      });
      
      setRecentFiles(files.slice(0, 6)); // top 6 recent

    } catch (err) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleDownload = async (file, e) => {
    if (e) e.stopPropagation();
    const toastId = toast.loading(`Downloading ${file.name}…`);
    try {
      const res = await fetch(`${API_URL}/files/download/${file.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
      toast.update(toastId, { render: "Download started!", type: "success", isLoading: false, autoClose: 3000 });
    } catch (err) {
      toast.update(toastId, { render: err.message, type: "error", isLoading: false, autoClose: 4000 });
    }
  };

  return (
    <DashboardLayout>
      <div className="mf-page animate-fade-in">
        <header className="mf-header" style={{ marginBottom: "2rem" }}>
          <div className="mf-header-left">
            <h1 className="text-3xl font-bold text-[var(--text-base)] tracking-tight">
              Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ""}!
            </h1>
          </div>
          <div className="mf-header-right">
            <Link to="/upload" className="mf-upload-btn">
              <UploadCloud size={16} />
              <span>Upload Files</span>
            </Link>
          </div>
        </header>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-base)] rounded-2xl p-6 shadow-sm animate-fade-in-up">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                <HardDrive size={24} />
              </div>
              <div>
                <p className="text-sm text-[var(--text-muted)] font-medium">Available Credits</p>
                <h3 className="text-2xl font-bold text-[var(--text-base)]">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : stats.credits}
                </h3>
              </div>
            </div>
            <Link to="/subscriptions" className="text-sm text-blue-500 hover:text-blue-600 font-medium flex items-center gap-1">
              Get more credits <ArrowRight size={14} />
            </Link>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-base)] rounded-2xl p-6 shadow-sm animate-fade-in-up delay-100">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                <FileIcon size={24} />
              </div>
              <div>
                <p className="text-sm text-[var(--text-muted)] font-medium">Total Files</p>
                <h3 className="text-2xl font-bold text-[var(--text-base)]">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : stats.totalFiles}
                </h3>
              </div>
            </div>
            <Link to="/my-files" className="text-sm text-purple-500 hover:text-purple-600 font-medium flex items-center gap-1">
              View all files <ArrowRight size={14} />
            </Link>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-base)] rounded-2xl p-6 shadow-sm animate-fade-in-up delay-200">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-500">
                <LayoutGrid size={24} />
              </div>
              <div>
                <p className="text-sm text-[var(--text-muted)] font-medium">Storage Used</p>
                <h3 className="text-2xl font-bold text-[var(--text-base)]">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : formatBytes(stats.totalSize)}
                </h3>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)] font-medium">
              Current Plan: <span className="text-[var(--text-base)] font-bold">{loading ? "..." : stats.plan}</span>
            </p>
          </div>
        </div>

        {/* Recent Files Section */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[var(--text-base)] flex items-center gap-2">
            <Clock size={20} className="text-[var(--text-muted)]" /> Recent Files
          </h2>
          <div className="mf-view-toggle">
            <button className={`mf-view-btn ${view === "list" ? "mf-view-active" : ""}`} onClick={() => setView("list")} title="List view">
              <LayoutList size={14} />
            </button>
            <button className={`mf-view-btn ${view === "grid" ? "mf-view-active" : ""}`} onClick={() => setView("grid")} title="Grid view">
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--text-muted)]" />
          </div>
        ) : recentFiles.length === 0 ? (
          <div className="mf-empty">
            <div className="mf-empty-icon-wrap">
              <UploadCloud size={30} />
            </div>
            <h3 className="mf-empty-title">No files yet</h3>
            <p className="mf-empty-sub">Upload your first file to see it here.</p>
            <Link to="/upload" className="mf-upload-cta">
              <UploadCloud size={16} />
              Upload Files
            </Link>
          </div>
        ) : view === "list" ? (
          <div className="mf-table-shell">
            <div className="mf-thead">
              <div className="mf-th-static" style={{ flex: 1 }}>Name</div>
              <div className="mf-th-static" style={{ width: 120 }}>Size</div>
              <div className="mf-th-static" style={{ width: 140 }}>Uploaded</div>
              <div className="mf-th-static" style={{ width: 100 }}>Sharing</div>
              <div className="mf-th-static mf-th-actions-label">Actions</div>
            </div>
            <ul className="mf-list">
              {recentFiles.map((file, idx) => {
                const isPublic = file.isPublic === true || file.public === true;
                return (
                  <li 
                    key={file.id} 
                    className="mf-row animate-fade-in-up hover:cursor-pointer" 
                    style={{ animationDelay: `${idx * 40}ms` }}
                    onClick={(e) => {
                      if (e.target.closest('button')) return;
                      if (file.fileLocation) setPreviewFile(file);
                    }}
                  >
                    <div className="mf-row-cell mf-cell-name">
                      <FileIconBox type={file.type || ""} name={file.name || ""} size={16} boxSize={36} />
                      <div className="mf-name-stack">
                        <span className="mf-filename" title={file.name}>{file.name || "Untitled"}</span>
                        <span className="mf-type-label">{FILE_META[getFileCategory(file.type || "", file.name || "")].label}</span>
                      </div>
                    </div>
                    <div className="mf-row-cell mf-cell-size">{formatBytes(file.size)}</div>
                    <div className="mf-row-cell mf-cell-date">{formatDate(file.uploadedAt)}</div>
                    <div className="mf-row-cell mf-cell-sharing">
                      <div className="mf-sharing-wrap">
                        {isPublic ? (
                          <span className="mf-badge mf-badge-public"><Globe size={10} /> Public</span>
                        ) : (
                          <span className="mf-badge mf-badge-private"><Lock size={10} /> Private</span>
                        )}
                      </div>
                    </div>
                    <div className="mf-row-cell mf-cell-actions">
                      <button className="mf-act-btn mf-act-view" onClick={(e) => { e.stopPropagation(); setPreviewFile(file); }} title="Preview">
                        <Eye size={14} />
                      </button>
                      <button className="mf-act-btn mf-act-dl" onClick={(e) => handleDownload(file, e)} title="Download">
                        <Download size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="mf-grid">
            {recentFiles.map((file, idx) => {
              const isPublic = file.isPublic === true || file.public === true;
              const cat = getFileCategory(file.type || "", file.name || "");
              const { color, bg } = FILE_META[cat];
              return (
                <div 
                  key={file.id} 
                  className="mf-card animate-fade-in-up hover:cursor-pointer" 
                  style={{ animationDelay: `${idx * 50}ms` }}
                  onClick={(e) => {
                    if (e.target.closest('button')) return;
                    if (file.fileLocation) setPreviewFile(file);
                  }}
                >
                  <div className="mf-card-top" style={{ background: bg }}>
                    <FileIconBox type={file.type || ""} name={file.name || ""} size={28} boxSize={56} />
                    <div className="mf-card-top-row">
                      <span className="mf-card-cat" style={{ color, background: `${color}16`, border: `1px solid ${color}28` }}>
                        {FILE_META[cat].label}
                      </span>
                      {isPublic ? (
                        <span className="mf-badge mf-badge-public" style={{ padding: "0.25rem 0.5rem" }}><Globe size={10} /> Public</span>
                      ) : (
                        <span className="mf-badge mf-badge-private" style={{ padding: "0.25rem 0.5rem" }}><Lock size={10} /> Private</span>
                      )}
                    </div>
                  </div>
                  <div className="mf-card-body">
                    <p className="mf-card-name" title={file.name}>{file.name || "Untitled"}</p>
                    <p className="mf-card-meta">
                      {formatBytes(file.size)} &middot; {formatDate(file.uploadedAt)}
                    </p>
                  </div>
                  <div className="mf-card-footer">
                    <button className="mf-card-act mf-act-view" onClick={(e) => { e.stopPropagation(); setPreviewFile(file); }} title="Preview">
                      <Eye size={14} />
                    </button>
                    <button className="mf-card-act mf-act-dl" onClick={(e) => handleDownload(file, e)} title="Download">
                      <Download size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {previewFile && (
          <FilePreviewModal 
            file={previewFile} 
            onClose={() => setPreviewFile(null)} 
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
