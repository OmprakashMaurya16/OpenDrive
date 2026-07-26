import { useState } from "react";
import { Check, Zap, Crown, Rocket, ArrowRight, Sparkles, Star } from "lucide-react";
import DashboardLayout from "../layout/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;
const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID;

const PLANS = [
  {
    id: "free",
    planId: "FREE",
    name: "Free",
    subtitle: "Just getting started",
    price: 0,
    amount: 0,
    credits: 100,
    icon: Zap,
    color: "#6b7280",
    gradient: "linear-gradient(135deg, #374151 0%, #1f2937 100%)",
    glowColor: "rgba(107,114,128,0.15)",
    borderColor: "rgba(107,114,128,0.2)",
    features: [
      "100 credits on signup",
      "Up to 50 MB per file",
      "Public file links",
      "Standard support",
    ],
    disabled: true,
  },
  {
    id: "premium",
    planId: "PREMIUM",
    name: "Premium",
    subtitle: "For power users",
    price: 99,
    amount: 9900,
    credits: 500,
    icon: Crown,
    color: "#3b82f6",
    gradient: "linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)",
    glowColor: "rgba(59,130,246,0.3)",
    borderColor: "rgba(59,130,246,0.5)",
    badge: "Most Popular",
    features: [
      "500 credits instantly",
      "Up to 500 MB per file",
      "Custom short links",
      "Priority support",
      "Advanced analytics",
    ],
    popular: true,
  },
  {
    id: "ultimate",
    planId: "ULTIMATE",
    name: "Ultimate",
    subtitle: "Maximum power",
    price: 249,
    amount: 24900,
    credits: 1500,
    icon: Rocket,
    color: "#8b5cf6",
    gradient: "linear-gradient(135deg, #6d28d9 0%, #8b5cf6 100%)",
    glowColor: "rgba(139,92,246,0.3)",
    borderColor: "rgba(139,92,246,0.5)",
    badge: "Best Value",
    features: [
      "1,500 credits instantly",
      "Up to 2 GB per file",
      "Branded short links",
      "24/7 dedicated support",
      "Full analytics suite",
      "API access",
    ],
  },
];

export default function Subscription() {
  const { plan: currentPlan, token, fetchCredits } = useAuth();
  const [loading, setLoading] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });

  const handleSelect = async (plan) => {
    setLoading(plan.id);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) {
        showToast("Failed to load payment gateway.", "error");
        setLoading(null);
        return;
      }

      const orderRes = await fetch(`${API_URL}/payments/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ planId: plan.planId, amount: plan.amount, currency: "INR" }),
      });

      if (!orderRes.ok) {
        const err = await orderRes.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create order");
      }

      const order = await orderRes.json();
      const orderId = order.orderId || order.order_id || order.id;

      const options = {
        key: RAZORPAY_KEY,
        amount: order.amount,
        currency: "INR",
        name: "OpenDrive",
        description: `${plan.name} — ${plan.credits} Credits`,
        image: "https://i.imgur.com/n5tjHFD.png",
        order_id: orderId,
        handler: async (response) => {
          try {
            const verifyRes = await fetch(`${API_URL}/payments/verify`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                planId: plan.planId.toLowerCase(),
              }),
            });
            if (!verifyRes.ok) throw new Error("Payment verification failed");
            await fetchCredits();
            showToast(`🎉 ${plan.name} activated! ${plan.credits} credits added.`);
          } catch (err) {
            showToast(err.message || "Verification failed.", "error");
          } finally {
            setLoading(null);
          }
        },
        modal: {
          ondismiss: () => setLoading(null),
          confirm_close: false,
          animation: true,
          backdropclose: false,
          escape: true,
          handleback: true,
        },
        config: {
          display: {
            blocks: {
              default: {
                name: "Payment Options",
              },
            },
            sequence: ["block.default"],
            preferences: {
              show_default_blocks: true,
            },
          },
        },
        theme: {
          color: plan.color,
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (r) => {
        showToast(r.error?.description || "Payment failed.", "error");
        setLoading(null);
      });
      rzp.open();
    } catch (err) {
      showToast(err.message || "Something went wrong.", "error");
      setLoading(null);
    }
  };

  return (
    <DashboardLayout>
      <style>{`
        @keyframes sp-spin { to { transform: rotate(360deg); } }
        @keyframes sp-toast { from { opacity:0; transform:translateY(16px) scale(0.96); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes sp-up { from { opacity:0; transform:translateY(22px); } to { opacity:1; transform:translateY(0); } }
        .sp-card {
          animation: sp-up 0.5s cubic-bezier(0.16,1,0.3,1) both;
          transition: transform 0.25s cubic-bezier(0.16,1,0.3,1), box-shadow 0.25s, border-color 0.2s;
        }
        .sp-card:nth-child(1){ animation-delay:0.04s; }
        .sp-card:nth-child(2){ animation-delay:0.11s; }
        .sp-card:nth-child(3){ animation-delay:0.18s; }
        .sp-cta-btn { transition: opacity 0.18s, transform 0.18s; }
        .sp-cta-btn:hover:not(:disabled) { opacity: 0.88; transform: translateY(-1px); }
        .sp-cta-btn:active:not(:disabled) { transform: scale(0.98); }
      `}</style>

      {toast && (
        <div style={{
          position:"fixed", bottom:"1.5rem", right:"1.5rem", zIndex:9999,
          padding:"0.875rem 1.125rem", borderRadius:"1rem",
          display:"flex", alignItems:"center", gap:"0.625rem",
          animation:"sp-toast 0.3s cubic-bezier(0.16,1,0.3,1) forwards",
          boxShadow:"0 8px 28px rgba(0,0,0,0.22)",
          background: toast.type==="success" ? "linear-gradient(135deg,#14532d,#16a34a)" : "linear-gradient(135deg,#7f1d1d,#dc2626)",
          border: toast.type==="success" ? "1px solid rgba(34,197,94,0.35)" : "1px solid rgba(239,68,68,0.35)",
          color:"#fff", fontSize:"0.85rem", fontWeight:500, maxWidth:380,
        }}>
          <span style={{fontSize:"1rem"}}>{toast.type==="success" ? "✅" : "❌"}</span>
          {toast.message}
        </div>
      )}

      <div style={{ maxWidth:1060, margin:"0 auto", padding:"2.5rem 1.5rem 5rem" }}>
        <div style={{ textAlign:"center", marginBottom:"2.5rem", display:"flex", flexDirection:"column", alignItems:"center", gap:"0.625rem" }}>
          <div style={{
            display:"inline-flex", alignItems:"center", gap:"0.4rem",
            padding:"0.35rem 0.9rem", borderRadius:"999px",
            background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.22)",
            color:"#818cf8", fontSize:"0.72rem", fontWeight:700,
            letterSpacing:"0.07em", textTransform:"uppercase",
          }}>
            <Star size={11} />
            Membership
          </div>
          <h1 style={{
            fontSize:"2rem", fontWeight:900, color:"var(--text-base)",
            margin:0, letterSpacing:"-0.04em", lineHeight:1.1,
          }}>
            Choose your plan
          </h1>
          <p style={{ fontSize:"0.9rem", color:"var(--text-muted)", margin:0 }}>
            One-time payment &nbsp;·&nbsp; Credits never expire
          </p>
        </div>

        <div style={{
          display:"grid",
          gridTemplateColumns:"repeat(3, 1fr)",
          gap:"1.25rem",
          alignItems:"center",
        }}>
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const isCurrent = currentPlan?.toLowerCase() === plan.id;
            const isLoading = loading === plan.id;
            const isHighlighted = isCurrent || plan.popular;

            return (
              <div
                key={plan.id}
                className="sp-card"
                style={{
                  position:"relative",
                  background:"var(--bg-surface)",
                  border:`1.5px solid ${isHighlighted ? plan.borderColor : "var(--border-base)"}`,
                  borderRadius:"1.5rem",
                  padding:"1.75rem",
                  display:"flex",
                  flexDirection:"column",
                  gap:"0",
                  transform: plan.popular ? "scale(1.03)" : "scale(1)",
                  boxShadow: plan.popular
                    ? `0 0 0 1px ${plan.borderColor}, 0 12px 40px ${plan.glowColor}`
                    : "0 2px 12px rgba(0,0,0,0.06)",
                  zIndex: plan.popular ? 1 : 0,
                  overflow:"visible",
                }}
                onMouseEnter={(e) => {
                  if (!plan.disabled) {
                    e.currentTarget.style.transform = plan.popular ? "scale(1.05)" : "scale(1.02)";
                    e.currentTarget.style.boxShadow = `0 0 0 1.5px ${plan.borderColor}, 0 20px 48px ${plan.glowColor}`;
                    e.currentTarget.style.borderColor = plan.borderColor;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!plan.disabled) {
                    e.currentTarget.style.transform = plan.popular ? "scale(1.03)" : "scale(1)";
                    e.currentTarget.style.boxShadow = plan.popular
                      ? `0 0 0 1px ${plan.borderColor}, 0 12px 40px ${plan.glowColor}`
                      : "0 2px 12px rgba(0,0,0,0.06)";
                    e.currentTarget.style.borderColor = isHighlighted ? plan.borderColor : "var(--border-base)";
                  }
                }}
              >
                {plan.badge && (
                  <div style={{
                    position:"absolute", top:0, left:"50%",
                    transform:"translateX(-50%) translateY(-50%)",
                    background:plan.gradient, color:"#fff",
                    fontSize:"0.62rem", fontWeight:800, letterSpacing:"0.08em",
                    textTransform:"uppercase", padding:"0.28rem 0.85rem",
                    borderRadius:"999px", whiteSpace:"nowrap",
                    boxShadow:`0 4px 14px ${plan.glowColor}`,
                  }}>
                    {plan.badge}
                  </div>
                )}

                <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>
                  <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between" }}>
                    <div style={{
                      width:48, height:48, borderRadius:"0.875rem",
                      background:plan.gradient, display:"flex",
                      alignItems:"center", justifyContent:"center",
                      boxShadow:`0 4px 14px ${plan.glowColor}`, flexShrink:0,
                    }}>
                      <Icon size={22} color="#fff" />
                    </div>
                    {isCurrent && (
                      <span style={{
                        fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.06em",
                        textTransform:"uppercase", padding:"0.25rem 0.65rem",
                        borderRadius:"999px", background:`color-mix(in srgb, ${plan.color} 12%, transparent)`,
                        border:`1px solid color-mix(in srgb, ${plan.color} 28%, transparent)`,
                        color:plan.color,
                      }}>
                        Active
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 style={{ fontSize:"1.15rem", fontWeight:800, color:"var(--text-base)", margin:"0 0 0.2rem", letterSpacing:"-0.025em" }}>
                      {plan.name}
                    </h3>
                    <p style={{ fontSize:"0.8rem", color:"var(--text-muted)", margin:0 }}>
                      {plan.subtitle}
                    </p>
                  </div>

                  <div style={{ display:"flex", alignItems:"baseline", gap:"0.3rem" }}>
                    {plan.price === 0 ? (
                      <span style={{ fontSize:"2.5rem", fontWeight:900, color:"var(--text-base)", letterSpacing:"-0.04em", lineHeight:1 }}>
                        Free
                      </span>
                    ) : (
                      <>
                        <span style={{ fontSize:"1rem", fontWeight:700, color:"var(--text-muted)", alignSelf:"flex-start", paddingTop:"0.5rem" }}>₹</span>
                        <span style={{ fontSize:"2.5rem", fontWeight:900, color:"var(--text-base)", letterSpacing:"-0.04em", lineHeight:1 }}>
                          {plan.price}
                        </span>
                        <span style={{ fontSize:"0.8rem", color:"var(--text-faint)", paddingBottom:"0.25rem" }}>one-time</span>
                      </>
                    )}
                  </div>

                  <div style={{
                    display:"flex", alignItems:"center", gap:"0.5rem",
                    padding:"0.55rem 0.875rem", borderRadius:"0.75rem",
                    background:`color-mix(in srgb, ${plan.color} 9%, transparent)`,
                    border:`1px solid color-mix(in srgb, ${plan.color} 22%, transparent)`,
                  }}>
                    <Sparkles size={13} color={plan.color} />
                    <span style={{ fontSize:"0.82rem", fontWeight:700, color:plan.color }}>
                      {plan.credits.toLocaleString()} credits included
                    </span>
                  </div>

                  <div style={{ width:"100%", height:"1px", background:"var(--border-base)" }} />

                  <ul style={{ listStyle:"none", margin:0, padding:0, display:"flex", flexDirection:"column", gap:"0.625rem" }}>
                    {plan.features.map((f, i) => (
                      <li key={i} style={{ display:"flex", alignItems:"center", gap:"0.625rem", fontSize:"0.84rem", color:"var(--text-muted)" }}>
                        <div style={{
                          width:20, height:20, borderRadius:"50%", flexShrink:0,
                          background:`color-mix(in srgb, ${plan.color} 12%, transparent)`,
                          border:`1px solid color-mix(in srgb, ${plan.color} 25%, transparent)`,
                          display:"flex", alignItems:"center", justifyContent:"center",
                        }}>
                          <Check size={10} color={plan.color} strokeWidth={3} />
                        </div>
                        {f}
                      </li>
                    ))}
                  </ul>

                  <button
                    className="sp-cta-btn"
                    onClick={() => !plan.disabled && !isCurrent && handleSelect(plan)}
                    disabled={plan.disabled || isCurrent || !!loading}
                    style={{
                      width:"100%", padding:"0.8rem 1.25rem",
                      borderRadius:"0.875rem", border:"none",
                      cursor: plan.disabled || isCurrent || loading ? "default" : "pointer",
                      fontWeight:700, fontSize:"0.875rem",
                      display:"flex", alignItems:"center", justifyContent:"center", gap:"0.45rem",
                      background: isCurrent || plan.disabled ? "var(--bg-hover)" : plan.gradient,
                      color: isCurrent || plan.disabled ? "var(--text-faint)" : "#fff",
                      boxShadow: !plan.disabled && !isCurrent ? `0 4px 16px ${plan.glowColor}` : "none",
                      opacity: loading && !isLoading ? 0.5 : 1,
                      marginTop:"0.25rem",
                    }}
                  >
                    {isLoading ? (
                      <>
                        <span style={{
                          width:14, height:14,
                          border:"2px solid rgba(255,255,255,0.3)",
                          borderTopColor:"#fff", borderRadius:"50%",
                          animation:"sp-spin 0.7s linear infinite",
                        }} />
                        Processing…
                      </>
                    ) : isCurrent ? (
                      <><Check size={14} strokeWidth={2.5} />Current Plan</>
                    ) : plan.disabled ? (
                      "Free Plan"
                    ) : (
                      <>Get {plan.name} <ArrowRight size={14} /></>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
