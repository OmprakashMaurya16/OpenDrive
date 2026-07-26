import { useState, useRef, useCallback } from "react";
import { Upload as UploadIcon, File, X, CheckCircle, AlertCircle, Loader2, CloudUpload } from "lucide-react";
import DashboardLayout from "../layout/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const formatBytes = (bytes) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

const getFileIcon = (type) => {
  if (type.startsWith("image/")) return "🖼️";
  if (type.startsWith("video/")) return "🎬";
  if (type.startsWith("audio/")) return "🎵";
  if (type.includes("pdf")) return "📄";
  if (type.includes("zip") || type.includes("rar") || type.includes("7z")) return "📦";
  if (type.includes("word") || type.includes("document")) return "📝";
  if (type.includes("excel") || type.includes("sheet")) return "📊";
  return "📁";
};

const Upload = () => {
  const { token, fetchCredits } = useAuth();
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const addFiles = useCallback((newFiles) => {
    const fileArray = Array.from(newFiles).map((f) => ({
      id: `${f.name}-${f.size}-${Date.now()}-${Math.random()}`,
      file: f,
      status: "idle",
      progress: 0,
      errorMsg: "",
    }));
    setFiles((prev) => [...prev, ...fileArray]);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false);
  };

  const removeFile = (id) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const uploadFile = async (fileEntry) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === fileEntry.id ? { ...f, status: "uploading", progress: 0 } : f))
    );

    const formData = new FormData();
    formData.append("files", fileEntry.file);

    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setFiles((prev) =>
            prev.map((f) => (f.id === fileEntry.id ? { ...f, progress } : f))
          );
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileEntry.id ? { ...f, status: "done", progress: 100 } : f
            )
          );
        } else {
          let msg = "Upload failed";
          try {
            const data = JSON.parse(xhr.responseText);
            msg = data?.message || msg;
          } catch {}
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileEntry.id ? { ...f, status: "error", errorMsg: msg } : f
            )
          );
        }
        resolve();
      };

      xhr.onerror = () => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileEntry.id
              ? { ...f, status: "error", errorMsg: "Network error" }
              : f
          )
        );
        resolve();
      };

      xhr.open("POST", `${API_URL}/files/upload`);
      xhr.setRequestHeader("Authorization", `Bearer ${localStorage.getItem("token")}`);
      xhr.send(formData);
    });
  };

  const uploadAll = async () => {
    const pending = files.filter((f) => f.status === "idle" || f.status === "error");
    for (const f of pending) {
      await uploadFile(f);
    }
    if (fetchCredits) {
      await fetchCredits();
    }
  };

  const clearDone = () => {
    setFiles((prev) => prev.filter((f) => f.status !== "done"));
  };

  const pendingCount = files.filter((f) => f.status === "idle" || f.status === "error").length;
  const isUploading = files.some((f) => f.status === "uploading");

  return (
    <DashboardLayout>
      <div className="upload-page">
        <div
          className={`upload-dropzone ${dragging ? "upload-dropzone--active" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="upload-hidden-input"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />

          <div className={`upload-dropzone-icon ${dragging ? "upload-dropzone-icon--active" : ""}`}>
            <CloudUpload size={40} />
          </div>

          <p className="upload-dropzone-title">
            {dragging ? "Release to add files" : "Drag & drop files here"}
          </p>
          <p className="upload-dropzone-sub">or click to browse from your computer</p>

          <div className="upload-dropzone-badges">
            <span className="upload-badge">Any file type</span>
            <span className="upload-badge">Multiple files</span>
          </div>
        </div>

        {files.length > 0 && (
          <div className="upload-queue">
            <div className="upload-queue-header">
              <span className="upload-queue-title">
                Files ({files.length})
              </span>
              <div className="upload-queue-actions">
                {files.some((f) => f.status === "done") && (
                  <button className="upload-btn upload-btn--ghost" onClick={clearDone}>
                    Clear done
                  </button>
                )}
                <button
                  className="upload-btn upload-btn--primary"
                  onClick={uploadAll}
                  disabled={isUploading || pendingCount === 0}
                >
                  {isUploading ? (
                    <>
                      <Loader2 size={14} className="upload-spin" />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <UploadIcon size={14} />
                      Upload {pendingCount > 0 ? `(${pendingCount})` : ""}
                    </>
                  )}
                </button>
              </div>
            </div>

            <ul className="upload-file-list">
              {files.map((entry) => (
                <li key={entry.id} className="upload-file-item">
                  <span className="upload-file-emoji">{getFileIcon(entry.file.type)}</span>

                  <div className="upload-file-info">
                    <div className="upload-file-name-row">
                      <span className="upload-file-name">{entry.file.name}</span>
                      <span className="upload-file-size">{formatBytes(entry.file.size)}</span>
                    </div>

                    {entry.status === "uploading" && (
                      <div className="upload-progress-bar">
                        <div
                          className="upload-progress-fill"
                          style={{ width: `${entry.progress}%` }}
                        />
                      </div>
                    )}

                    {entry.status === "error" && (
                      <p className="upload-file-error">
                        <AlertCircle size={12} /> {entry.errorMsg}
                      </p>
                    )}
                  </div>

                  <div className="upload-file-status">
                    {entry.status === "idle" && (
                      <span className="upload-status-badge upload-status-badge--idle">Queued</span>
                    )}
                    {entry.status === "uploading" && (
                      <span className="upload-status-badge upload-status-badge--uploading">
                        <Loader2 size={11} className="upload-spin" /> {entry.progress}%
                      </span>
                    )}
                    {entry.status === "done" && (
                      <CheckCircle size={18} className="upload-icon-done" />
                    )}
                    {entry.status === "error" && (
                      <AlertCircle size={18} className="upload-icon-error" />
                    )}
                  </div>

                  {entry.status !== "uploading" && (
                    <button
                      className="upload-remove-btn"
                      onClick={() => removeFile(entry.id)}
                      title="Remove"
                    >
                      <X size={14} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Upload;
