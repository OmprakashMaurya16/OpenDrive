import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "../layout/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import {
  Receipt,
  Search,
  SortAsc,
  SortDesc,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw
} from "lucide-react";
import { toast } from "react-toastify";

const API_URL = import.meta.env.VITE_API_URL;

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const formatCurrency = (amount, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
  }).format(amount / 100); 
};

const StatusBadge = ({ status }) => {
  const s = (status || "").toLowerCase();
  if (s === "captured" || s === "success" || s === "paid") {
    return (
      <span className="mf-badge" style={{ color: "#22c55e", background: "rgba(34,197,94,0.12)" }}>
        <CheckCircle size={12} /> {status}
      </span>
    );
  }
  if (s === "failed") {
    return (
      <span className="mf-badge" style={{ color: "#ef4444", background: "rgba(239,68,68,0.12)" }}>
        <XCircle size={12} /> {status}
      </span>
    );
  }
  return (
    <span className="mf-badge" style={{ color: "#f59e0b", background: "rgba(245,158,11,0.12)" }}>
      <Clock size={12} /> {status}
    </span>
  );
};

const Transactions = () => {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("transactionDate");
  const [sortDir, setSortDir] = useState("desc");

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/transactions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Failed to load transactions (${res.status})`);
      const data = await res.json();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const handleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("desc"); }
  };

  const displayed = transactions
    .filter((t) => (t.paymentId || "").toLowerCase().includes(search.toLowerCase()) || (t.planId || "").toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      let av = a[sortField] ?? "", bv = b[sortField] ?? "";
      if (sortField === "amount" || sortField === "creditsAdded") {
        av = Number(av); bv = Number(bv);
      }
      return sortDir === "asc" ? (av < bv ? -1 : av > bv ? 1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0);
    });

  return (
    <DashboardLayout>
      <div className="mf-page animate-fade-in">
        <header className="mf-header">
          <div className="mf-header-left">
            <h1 className="mf-title">Transactions</h1>
            <span className="mf-count-chip">
              {transactions.length} {transactions.length === 1 ? "record" : "records"}
            </span>
          </div>
          <div className="mf-header-right">
            <div className="mf-search-bar">
              <Search size={14} className="mf-search-ico" />
              <input
                type="text"
                className="mf-search-input"
                placeholder="Search payment ID or plan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button className="mf-search-clear" onClick={() => setSearch("")}>
                   <XCircle size={14} />
                </button>
              )}
            </div>
            <button className="mf-icon-btn" onClick={fetchTransactions} title="Refresh" disabled={loading}>
              <RefreshCw size={16} className={loading ? "mf-spin" : ""} />
            </button>
          </div>
        </header>

        {loading && transactions.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="mf-skeleton-row" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="mf-sk" style={{ width: 36, height: 36, borderRadius: 8 }} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.35rem", marginLeft: "1rem" }}>
                  <div className="mf-sk" style={{ width: "30%", height: 12, borderRadius: 6 }} />
                  <div className="mf-sk" style={{ width: "15%", height: 10, borderRadius: 6 }} />
                </div>
                <div className="mf-sk" style={{ width: 60, height: 12, borderRadius: 6, marginRight: "1rem" }} />
                <div className="mf-sk" style={{ width: 80, height: 12, borderRadius: 6, marginRight: "1rem" }} />
                <div className="mf-sk" style={{ width: 70, height: 22, borderRadius: 999 }} />
              </div>
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="mf-empty">
            <div className="mf-empty-icon-wrap">
              <Receipt size={30} />
            </div>
            <h3 className="mf-empty-title">No transactions found</h3>
            <p className="mf-empty-sub">
              {search ? "Try adjusting your search criteria." : "You haven't made any transactions yet."}
            </p>
          </div>
        ) : (
          <div className="mf-table-shell">
            <div className="mf-thead">
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <button className={`mf-th-btn ${sortField === "paymentId" ? "mf-th-btn--active" : ""}`} onClick={() => handleSort("paymentId")}>
                  Payment Details
                  {sortField === "paymentId" ? sortDir === "asc" ? <SortAsc size={12} /> : <SortDesc size={12} /> : <SortAsc size={12} style={{ opacity: 0.25 }} />}
                </button>
              </div>
              <div style={{ width: 120, display: "flex", alignItems: "center" }}>
                <button className={`mf-th-btn ${sortField === "amount" ? "mf-th-btn--active" : ""}`} onClick={() => handleSort("amount")}>
                  Amount
                  {sortField === "amount" ? sortDir === "asc" ? <SortAsc size={12} /> : <SortDesc size={12} /> : <SortAsc size={12} style={{ opacity: 0.25 }} />}
                </button>
              </div>
              <div style={{ width: 120, display: "flex", alignItems: "center" }}>
                <button className={`mf-th-btn ${sortField === "creditsAdded" ? "mf-th-btn--active" : ""}`} onClick={() => handleSort("creditsAdded")}>
                  Credits
                  {sortField === "creditsAdded" ? sortDir === "asc" ? <SortAsc size={12} /> : <SortDesc size={12} /> : <SortAsc size={12} style={{ opacity: 0.25 }} />}
                </button>
              </div>
              <div style={{ width: 160, display: "flex", alignItems: "center" }}>
                <button className={`mf-th-btn ${sortField === "transactionDate" ? "mf-th-btn--active" : ""}`} onClick={() => handleSort("transactionDate")}>
                  Date
                  {sortField === "transactionDate" ? sortDir === "asc" ? <SortAsc size={12} /> : <SortDesc size={12} /> : <SortAsc size={12} style={{ opacity: 0.25 }} />}
                </button>
              </div>
              <div style={{ width: 120, display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
                <button className={`mf-th-btn ${sortField === "status" ? "mf-th-btn--active" : ""}`} onClick={() => handleSort("status")}>
                  Status
                  {sortField === "status" ? sortDir === "asc" ? <SortAsc size={12} /> : <SortDesc size={12} /> : <SortAsc size={12} style={{ opacity: 0.25 }} />}
                </button>
              </div>
            </div>
            
            <ul className="mf-list">
              {displayed.map((t, idx) => (
                <li key={t.id || idx} className="mf-row animate-fade-in-up" style={{ animationDelay: `${idx * 40}ms` }}>
                  <div className="mf-row-cell" style={{ flex: 1, display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: "0.5rem",
                      background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.28)",
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                    }}>
                      <Receipt size={16} color="#3b82f6" />
                    </div>
                    <div className="mf-name-stack">
                      <span className="mf-filename" title={t.paymentId || t.orderId}>{t.paymentId || t.orderId || "—"}</span>
                      <span className="mf-type-label">Plan: {t.planId || "—"}</span>
                    </div>
                  </div>
                  <div className="mf-row-cell" style={{ width: 120, fontWeight: 500, color: "var(--text-base)" }}>
                    {formatCurrency(t.amount, t.currency)}
                  </div>
                  <div className="mf-row-cell" style={{ width: 120, color: "var(--text-muted)" }}>
                    +{t.creditsAdded} Credits
                  </div>
                  <div className="mf-row-cell" style={{ width: 160, color: "var(--text-muted)", fontSize: "0.8125rem" }}>
                    {formatDate(t.transactionDate)}
                  </div>
                  <div className="mf-row-cell" style={{ width: 120, justifyContent: "flex-end" }}>
                    <StatusBadge status={t.status} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Transactions;
