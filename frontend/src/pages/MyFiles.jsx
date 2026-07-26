import { useState, useEffect, useCallback, useMemo } from "react";
import {
  LayoutList,
  LayoutGrid,
  Download,
  Trash2,
  Eye,
  Globe,
  Lock,
  Copy,
  Check,
  Loader2,
  FolderOpen,
  Image,
  FileAudio,
  FileVideo,
  FileText,
  FileCode,
  FileArchive,
  File,
  Search,
  SortAsc,
  SortDesc,
  UploadCloud,
  RefreshCw,
  X,
  ToggleLeft,
  ToggleRight,
  HardDrive,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import DashboardLayout from "../layout/DashboardLayout";
import { useAuth } from "../context/AuthContext";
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
  image:   { Icon: Image,       color: "#a855f7", bg: "rgba(168,85,247,0.12)",  label: "Image"    },
  video:   { Icon: FileVideo,   color: "#3b82f6", bg: "rgba(59,130,246,0.12)",  label: "Video"    },
  audio:   { Icon: FileAudio,   color: "#22c55e", bg: "rgba(34,197,94,0.12)",   label: "Audio"    },
  pdf:     { Icon: FileText,    color: "#ef4444", bg: "rgba(239,68,68,0.12)",   label: "PDF"      },
  archive: { Icon: FileArchive, color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  label: "Archive"  },
  code:    { Icon: FileCode,    color: "#06b6d4", bg: "rgba(6,182,212,0.12)",   label: "Code"     },
  doc:     { Icon: FileText,    color: "#f97316", bg: "rgba(249,115,22,0.12)",  label: "Document" },
  file:    { Icon: File,        color: "#6b7280", bg: "rgba(107,114,128,0.12)", label: "File"     },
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

const CopyLinkBtn = ({ url }) => {
  const [copied, setCopied] = useState(false);
  const handle = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        toast.success("Link copied to clipboard!");
      })
      .catch(() => toast.error("Failed to copy link"));
  };
  return (
    <button className="mf-copy-btn" onClick={handle} title="Copy public link">
      {copied ? <Check size={12} /> : <Copy size={12} />}
      <span>{copied ? "Copied!" : "Copy Link"}</span>
    </button>
  );
};

const SortBtn = ({ label, field, current, dir, onSort }) => {
  const active = current === field;
  return (
    <button className={`mf-th-btn ${active ? "mf-th-btn--active" : ""}`} onClick={() => onSort(field)}>
      {label}
      {active
        ? dir === "asc" ? <SortAsc size={12} /> : <SortDesc size={12} />
        : <SortAsc size={12} style={{ opacity: 0.25 }} />
      }
    </button>
  );
};

const EmptyState = ({ filtered }) => (
  <div className="mf-empty">
    <div className="mf-empty-icon-wrap">
      {filtered ? <Search size={30} /> : <FolderOpen size={30} />}
    </div>
    <h3 className="mf-empty-title">
      {filtered ? "No files match your search" : "No files yet"}
    </h3>
    <p className="mf-empty-sub">
      {filtered
        ? "Try adjusting your search term or clearing the filter."
        : "Upload your first file to get started — all your files will appear here."}
    </p>
    {!filtered && (
      <Link to="/upload" className="mf-upload-cta">
        <UploadCloud size={16} />
        Upload Files
      </Link>
    )}
  </div>
);

const SkeletonRow = ({ i }) => (
  <div className="mf-skeleton-row" style={{ animationDelay: `${i * 80}ms` }}>
    <div className="mf-sk mf-sk-icon" />
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.35rem" }}>
      <div className="mf-sk" style={{ width: "55%", height: 12, borderRadius: 6 }} />
      <div className="mf-sk" style={{ width: "30%", height: 10, borderRadius: 6 }} />
    </div>
    <div className="mf-sk" style={{ width: 60, height: 12, borderRadius: 6 }} />
    <div className="mf-sk" style={{ width: 80, height: 12, borderRadius: 6 }} />
    <div className="mf-sk" style={{ width: 70, height: 22, borderRadius: 999 }} />
    <div className="mf-sk" style={{ width: 88, height: 28, borderRadius: 8 }} />
  </div>
);

const DeleteModal = ({ file, onConfirm, onCancel, loading }) => {
  const name = file?.name || "this file";
  return (
    <div className="mf-overlay" onClick={() => !loading && onCancel()}>
      <div className="mf-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mf-modal-danger-icon">
          <Trash2 size={20} />
        </div>
        <h3 className="mf-modal-title">Delete File?</h3>
        <p className="mf-modal-sub">
          <strong className="mf-modal-filename">{name}</strong> will be permanently deleted and cannot be recovered.
        </p>
        <div className="mf-modal-btns">
          <button className="mf-btn mf-btn-ghost" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button className="mf-btn mf-btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <Loader2 size={14} className="mf-spin" /> : <Trash2 size={14} />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

const FileRow = ({ file, idx, onDownload, onDelete, onTogglePublic, toggling, onPreview }) => {
  const isPublic = file.isPublic === true || file.public === true;
  const shareUrl = isPublic ? `${window.location.origin}/f/${file.id}` : null;

  return (
    <li 
      className="mf-row animate-fade-in-up hover:cursor-pointer" 
      style={{ animationDelay: `${idx * 40}ms` }}
      onClick={(e) => {
        if (e.target.closest('button') || e.target.closest('.mf-copy-btn')) return;
        if (file.fileLocation) onPreview(file);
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
            <>
              <span className="mf-badge mf-badge-public"><Globe size={10} /> Public</span>
              {shareUrl && <CopyLinkBtn url={shareUrl} />}
            </>
          ) : (
            <span className="mf-badge mf-badge-private"><Lock size={10} /> Private</span>
          )}
        </div>
      </div>

      <div className="mf-row-cell mf-cell-actions">
        <button
          className={`mf-act-btn ${isPublic ? "mf-act-toggle-on" : "mf-act-toggle-off"}`}
          onClick={onTogglePublic}
          disabled={toggling}
          title={isPublic ? "Make Private" : "Make Public"}
        >
          {toggling
            ? <Loader2 size={13} className="mf-spin" />
            : isPublic ? <ToggleRight size={15} /> : <ToggleLeft size={15} />
          }
        </button>
        <button className="mf-act-btn mf-act-dl" onClick={onDownload} title="Download">
          <Download size={14} />
        </button>
        {isPublic && shareUrl && (
          <button className="mf-act-btn mf-act-view" onClick={() => window.open(shareUrl, "_blank")} title="View file">
            <Eye size={14} />
          </button>
        )}
        <button className="mf-act-btn mf-act-del" onClick={onDelete} title="Delete">
          <Trash2 size={14} />
        </button>
      </div>
    </li>
  );
};

const FileCard = ({ file, idx, onDownload, onDelete, onTogglePublic, toggling, onPreview }) => {
  const isPublic = file.isPublic === true || file.public === true;
  const shareUrl = isPublic ? `${window.location.origin}/f/${file.id}` : null;
  const cat = getFileCategory(file.type || "", file.name || "");
  const { color, bg } = FILE_META[cat];

  return (
    <div 
      className="mf-card animate-fade-in-up hover:cursor-pointer" 
      style={{ animationDelay: `${idx * 50}ms` }}
      onClick={(e) => {
        if (e.target.closest('button') || e.target.closest('.mf-copy-btn')) return;
        if (file.fileLocation) onPreview(file);
      }}
    >
      <div className="mf-card-top" style={{ background: bg }}>
        <FileIconBox type={file.type || ""} name={file.name || ""} size={28} boxSize={56} />
        <div className="mf-card-top-row">
          <span className="mf-card-cat" style={{ color, background: `${color}16`, border: `1px solid ${color}28` }}>
            {FILE_META[cat].label}
          </span>
          <button
            className={`mf-card-toggle ${isPublic ? "mf-card-toggle-on" : ""}`}
            onClick={onTogglePublic}
            disabled={toggling}
            title={isPublic ? "Make Private" : "Make Public"}
          >
            {toggling
              ? <Loader2 size={12} className="mf-spin" />
              : isPublic ? <ToggleRight size={14} /> : <ToggleLeft size={14} />
            }
            <span>{isPublic ? "Public" : "Private"}</span>
          </button>
        </div>
      </div>

      <div className="mf-card-body">
        <p className="mf-card-name" title={file.name}>{file.name || "Untitled"}</p>
        <p className="mf-card-meta">
          {formatBytes(file.size)} &middot; {formatDate(file.uploadedAt)}
        </p>
        {isPublic && shareUrl && <CopyLinkBtn url={shareUrl} />}
      </div>

      <div className="mf-card-footer">
        <button className="mf-card-act mf-act-dl" onClick={onDownload} title="Download">
          <Download size={14} />
        </button>
        {isPublic && shareUrl && (
          <button className="mf-card-act mf-act-view" onClick={() => window.open(shareUrl, "_blank")} title="View">
            <Eye size={14} />
          </button>
        )}
        <button className="mf-card-act mf-act-del" onClick={onDelete} title="Delete">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

const MyFiles = () => {
  const { token } = useAuth();
  const [files,         setFiles        ] = useState([]);
  const [loading,       setLoading      ] = useState(true);
  const [view,          setView         ] = useState(window.innerWidth < 768 ? "list" : "grid");
  const [search,        setSearch       ] = useState("");
  const [sortField,     setSortField    ] = useState("uploadedAt");
  const [sortDir,       setSortDir      ] = useState("desc");
  const [deleteTarget,  setDeleteTarget ] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [togglingId,    setTogglingId   ] = useState(null);
  const [previewFile,   setPreviewFile  ] = useState(null);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/files/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Failed to load files (${res.status})`);
      const data = await res.json();
      setFiles(Array.isArray(data) ? data : (data.files ?? []));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchFiles(); }, [fetchFiles]);

  const handleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("asc"); }
  };

  const displayed = files
    .filter((f) => (f.name || "").toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      let av = a[sortField] ?? "", bv = b[sortField] ?? "";
      if (sortField === "size") { av = Number(av); bv = Number(bv); }
      return sortDir === "asc" ? (av < bv ? -1 : av > bv ? 1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0);
    });

  const handleDownload = async (file) => {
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

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`${API_URL}/files/${deleteTarget.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Delete failed");
      setFiles((p) => p.filter((f) => f.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success(`"${deleteTarget.name}" deleted`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleTogglePublic = async (file) => {
    setTogglingId(file.id);
    try {
      const res = await fetch(`${API_URL}/files/${file.id}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to update sharing");
      const updated = await res.json();
      setFiles((prev) => prev.map((f) => f.id === file.id ? updated : f));
      const nowPublic = updated.isPublic === true || updated.public === true;
      toast.success(nowPublic ? "File is now Public" : "File is now Private");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleRefresh = () => {
    fetchFiles();
    toast.info("Refreshing…", { autoClose: 1500 });
  };

  const totalSize = useMemo(() => files.reduce((acc, f) => acc + (Number(f.size) || 0), 0), [files]);
  const imageCount = useMemo(() => files.filter(f => getFileCategory(f.type || "", f.name || "") === "image").length, [files]);

  return (
    <DashboardLayout>
      <div className="mf-page">
        <div className="mf-header">
          <div className="mf-header-left">
            <h1 className="mf-title">My Files</h1>
            {!loading && (
              <span className="mf-count-chip">
                {files.length} {files.length === 1 ? "file" : "files"}
              </span>
            )}
          </div>
          <div className="mf-header-right">
            <button className="mf-icon-btn" onClick={handleRefresh} title="Refresh">
              <RefreshCw size={15} />
            </button>
            <div className="mf-view-toggle">
              <button className={`mf-view-btn ${view === "list" ? "mf-view-active" : ""}`} onClick={() => setView("list")} title="List view">
                <LayoutList size={15} />
              </button>
              <button className={`mf-view-btn ${view === "grid" ? "mf-view-active" : ""}`} onClick={() => setView("grid")} title="Grid view">
                <LayoutGrid size={15} />
              </button>
            </div>
            <Link to="/upload" className="mf-upload-btn">
              <UploadCloud size={14} />
              <span className="mf-upload-btn-label">Upload</span>
            </Link>
          </div>
        </div>

        {/* Stats bar */}
        {!loading && files.length > 0 && (
          <div className="mf-stats-bar">
            <div className="mf-stat-card">
              <div className="mf-stat-icon" style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)" }}>
                <FolderOpen size={22} color="#818cf8" />
              </div>
              <div className="mf-stat-text">
                <span className="mf-stat-value">{files.length}</span>
                <span className="mf-stat-label">Total Files</span>
              </div>
            </div>
            <div className="mf-stat-card">
              <div className="mf-stat-icon" style={{ background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.2)" }}>
                <Image size={22} color="#c084fc" />
              </div>
              <div className="mf-stat-text">
                <span className="mf-stat-value">{imageCount}</span>
                <span className="mf-stat-label">Images</span>
              </div>
            </div>
            <div className="mf-stat-card">
              <div className="mf-stat-icon" style={{ background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.2)" }}>
                <HardDrive size={22} color="#60a5fa" />
              </div>
              <div className="mf-stat-text">
                <span className="mf-stat-value">{formatBytes(totalSize)}</span>
                <span className="mf-stat-label">Storage Used</span>
              </div>
            </div>
          </div>
        )}

        <div className="mf-search-bar">
          <Search size={14} className="mf-search-ico" />
          <input
            type="text"
            className="mf-search-input"
            placeholder="Search files…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="mf-search-clear" onClick={() => setSearch("")}>
              <X size={13} />
            </button>
          )}
        </div>

        {loading && (
          <div className="mf-table-shell">
            {[...Array(6)].map((_, i) => <SkeletonRow key={i} i={i} />)}
          </div>
        )}

        {!loading && (
          displayed.length === 0 ? (
            <EmptyState filtered={search.length > 0} />
          ) : view === "list" ? (
            <div className="mf-table-shell">
              <div className="mf-thead">
                <SortBtn label="Name"     field="name"       current={sortField} dir={sortDir} onSort={handleSort} />
                <SortBtn label="Size"     field="size"       current={sortField} dir={sortDir} onSort={handleSort} />
                <SortBtn label="Uploaded" field="uploadedAt" current={sortField} dir={sortDir} onSort={handleSort} />
                <div className="mf-th-static">Sharing</div>
                <div className="mf-th-static mf-th-actions-label">Actions</div>
              </div>
              <ul className="mf-list">
                {displayed.map((f, i) => (
                  <FileRow
                    key={f.id}
                    file={f}
                    idx={i}
                    onDownload={() => handleDownload(f)}
                    onDelete={() => setDeleteTarget(f)}
                    onTogglePublic={() => handleTogglePublic(f)}
                    toggling={togglingId === f.id}
                    onPreview={() => setPreviewFile(f)}
                  />
                ))}
              </ul>
            </div>
          ) : (
            <div className="mf-grid">
              {displayed.map((f, i) => (
                <FileCard
                  key={f.id}
                  file={f}
                  idx={i}
                  onDownload={() => handleDownload(f)}
                  onDelete={() => setDeleteTarget(f)}
                  onTogglePublic={() => handleTogglePublic(f)}
                  toggling={togglingId === f.id}
                  onPreview={() => setPreviewFile(f)}
                />
              ))}
            </div>
          )
        )}
      </div>

        {deleteTarget && (
          <DeleteModal
            file={deleteTarget}
            loading={deleteLoading}
            onConfirm={handleDelete}
            onCancel={() => setDeleteTarget(null)}
          />
        )}
        
        {previewFile && (
          <FilePreviewModal 
            file={previewFile} 
            onClose={() => setPreviewFile(null)} 
          />
        )}
    </DashboardLayout>
  );
};

export default MyFiles;
