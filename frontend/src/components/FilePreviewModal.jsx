import { X, ExternalLink, Download } from "lucide-react";
import { useEffect } from "react";

const getFileCategory = (type = "", name = "") => {
  const m = type.toLowerCase();
  const ext = (name.split(".").pop() ?? "").toLowerCase();
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("audio/")) return "audio";
  if (m.includes("pdf")) return "pdf";
  return "other";
};

const FilePreviewModal = ({ file, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!file) return null;

  const cat = getFileCategory(file.type || "", file.name || "");
  const src = file.fileLocation;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="relative w-full h-full max-w-5xl max-h-[90vh] flex flex-col m-4 bg-[var(--bg-surface)] border border-[var(--border-base)] rounded-2xl shadow-2xl overflow-hidden" 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-base)] bg-[var(--bg-surface)]">
          <h3 className="text-lg font-semibold text-[var(--text-base)] truncate max-w-[70%]" title={file.name}>
            {file.name}
          </h3>
          <div className="flex items-center gap-2">
            <a 
              href={src} 
              target="_blank" 
              rel="noreferrer"
              className="p-2 text-[var(--text-muted)] hover:text-[var(--text-base)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
              title="Open in new tab"
            >
              <ExternalLink size={18} />
            </a>
            <button 
              onClick={onClose}
              className="p-2 text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto flex items-center justify-center bg-[var(--bg-base)] p-4">
          {cat === "image" && (
            <img src={src} alt={file.name} className="max-w-full max-h-full object-contain rounded-lg" />
          )}
          
          {cat === "video" && (
            <video src={src} controls className="max-w-full max-h-full rounded-lg outline-none" autoPlay />
          )}

          {cat === "audio" && (
            <div className="w-full max-w-md p-8 bg-[var(--bg-surface)] rounded-2xl shadow-sm border border-[var(--border-base)] flex flex-col items-center">
              <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
                <div className="w-12 h-12 bg-green-500 rounded-full animate-pulse" />
              </div>
              <audio src={src} controls className="w-full" autoPlay />
            </div>
          )}

          {cat === "pdf" && (
            <iframe src={src} title={file.name} className="w-full h-full rounded-lg border-none" />
          )}

          {cat === "other" && (
            <div className="text-center p-8">
              <p className="text-[var(--text-muted)] mb-4">Preview not available for this file type.</p>
              <a 
                href={src}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--text-base)] text-[var(--bg-base)] rounded-xl font-medium"
              >
                <Download size={18} />
                Download File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilePreviewModal;
