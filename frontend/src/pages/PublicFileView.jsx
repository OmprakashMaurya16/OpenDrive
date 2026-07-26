import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  FileText, Image, FileVideo, FileAudio, FileArchive, FileCode, File,
  Download, Loader2, AlertCircle, Info, HardDrive
} from "lucide-react";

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

const PublicFileView = () => {
  const { id } = useParams();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchFile = async () => {
      try {
        const res = await fetch(`${API_URL}/files/public/${id}`);
        if (!res.ok) {
          if (res.status === 404) throw new Error("File not found or is no longer public.");
          throw new Error("Failed to load file information.");
        }
        const data = await res.json();
        setFile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFile();
  }, [id]);

  const handleDownload = async () => {
    if (!file) return;
    setDownloading(true);
    try {
      if (file.fileLocation) {
        const res = await fetch(file.fileLocation);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name || "download";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to download file.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--text-muted)]" />
      </div>
    );
  }

  if (error || !file) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-base)] rounded-2xl p-8 text-center shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-[var(--text-base)] mb-2">Unavailable</h2>
          <p className="text-[var(--text-muted)] mb-6">{error}</p>
          <Link to="/" className="inline-flex items-center px-4 py-2 bg-[var(--text-base)] text-[var(--bg-base)] rounded-lg font-medium transition-transform active:scale-95">
            Return to OpenDrive
          </Link>
        </div>
      </div>
    );
  }

  const cat = getFileCategory(file.type || "", file.name || "");
  const { Icon, color, bg } = FILE_META[cat];

  return (
    <div className="min-h-screen bg-[var(--bg-base)] flex flex-col font-sans">
      <header className="h-16 border-b border-[var(--border-base)] bg-[var(--bg-surface)] flex items-center justify-between px-6 sticky top-0 z-10">
        <div className="flex items-center gap-2 text-[var(--text-base)]">
          <HardDrive className="w-6 h-6 text-blue-500" />
          <span className="font-bold text-lg tracking-tight">OpenDrive</span>
        </div>
        <Link to="/" className="text-sm font-medium text-blue-500 hover:text-blue-600 bg-blue-500/10 px-4 py-1.5 rounded-full transition-colors">
          Get OpenDrive
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center py-12 px-4 sm:px-6 animate-fade-in-up">
        
        <div className="max-w-2xl w-full bg-[var(--bg-surface)] border border-[var(--border-base)] rounded-2xl shadow-sm overflow-hidden">
          
          <div className="p-8 md:p-12 flex flex-col items-center text-center">
            <div 
              className="w-24 h-24 rounded-full flex items-center justify-center mb-6 ring-4" 
              style={{ background: bg, ringColor: `${color}15`, ringOffsetColor: "var(--bg-surface)", ringOffsetWidth: "4px" }}
            >
              <Icon size={40} color={color} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-base)] mb-2 truncate w-full max-w-lg" title={file.name}>
              {file.name}
            </h1>
            
            <p className="text-sm text-[var(--text-muted)] mb-6 flex items-center justify-center gap-2 w-full">
              <span>{formatBytes(file.size)}</span>
              <span>&bull;</span>
              <span>Shared on {formatDate(file.uploadedAt)}</span>
            </p>

            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase mb-8 border border-[var(--border-strong)] text-[var(--text-muted)] bg-[var(--bg-hover)]">
              {file.type || FILE_META[cat].label}
            </span>

            <button 
              onClick={handleDownload}
              disabled={downloading}
              className="w-full sm:w-auto min-w-[200px] flex items-center justify-center gap-2 px-6 py-3.5 bg-[var(--text-base)] text-[var(--bg-base)] rounded-xl font-semibold hover:opacity-90 transition-all active:scale-95 disabled:opacity-70 shadow-sm"
            >
              {downloading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
              {downloading ? "Downloading..." : "Download File"}
            </button>
          </div>

          <div className="border-t border-[var(--border-base)] px-8 py-6 bg-[var(--bg-hover)]/30">
            <h3 className="text-[var(--text-base)] font-semibold mb-4 text-sm uppercase tracking-wider">File Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 text-sm">
              <div className="flex justify-between sm:flex-col sm:gap-1">
                <span className="text-[var(--text-muted)]">File Name</span>
                <span className="text-[var(--text-base)] font-medium truncate max-w-[150px] sm:max-w-[250px]" title={file.name}>{file.name}</span>
              </div>
              <div className="flex justify-between sm:flex-col sm:gap-1">
                <span className="text-[var(--text-muted)]">File Type</span>
                <span className="text-[var(--text-base)] font-medium truncate" title={file.type}>{file.type || "Unknown"}</span>
              </div>
              <div className="flex justify-between sm:flex-col sm:gap-1">
                <span className="text-[var(--text-muted)]">File Size</span>
                <span className="text-[var(--text-base)] font-medium">{formatBytes(file.size)}</span>
              </div>
              <div className="flex justify-between sm:flex-col sm:gap-1">
                <span className="text-[var(--text-muted)]">Shared</span>
                <span className="text-[var(--text-base)] font-medium">{formatDate(file.uploadedAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-2xl w-full mt-6 bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl p-4 flex gap-3 items-start">
          <Info className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm font-medium leading-relaxed">
            This file has been shared publicly. Anyone with this link can view and download it.
          </p>
        </div>

      </main>
    </div>
  );
};

export default PublicFileView;
