import { useState, useEffect, useMemo } from "react";

const CATEGORIES_INCOME = ["Maaşlar", "Freelance", "Yatırım", "Kira Geliri", "Diğer Gelir"];
const CATEGORIES_EXPENSE = ["Kira", "Market", "Faturalar", "Ulaşım", "Sağlık", "Eğitim", "Eğlence", "Giyim", "Yemek", "Abonelikler", "Marka İşbirlikleri", "Diğer Gider"];

const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

const CATEGORY_ICONS = {
  "Maaşlar": "💰", "Freelance": "💻", "Yatırım": "📈", "Kira Geliri": "🏠", "Diğer Gelir": "💵",
  "Kira": "🏡", "Market": "🛒", "Faturalar": "📄", "Ulaşım": "🚌", "Sağlık": "🏥",
  "Eğitim": "📚", "Eğlence": "🎮", "Giyim": "👕", "Yemek": "🍽️", "Abonelikler": "📱",
  "Marka İşbirlikleri": "🤝", "Diğer Gider": "📦"
};

const CATEGORY_COLORS = {
  "Maaşlar": "#22c55e", "Freelance": "#10b981", "Yatırım": "#06b6d4", "Kira Geliri": "#8b5cf6", "Diğer Gelir": "#6366f1",
  "Kira": "#ef4444", "Market": "#f97316", "Faturalar": "#eab308", "Ulaşım": "#ec4899",
  "Sağlık": "#14b8a6", "Eğitim": "#3b82f6", "Eğlence": "#a855f7", "Giyim": "#f43f5e",
  "Yemek": "#fb923c", "Abonelikler": "#64748b", "Marka İşbirlikleri": "#f59e0b", "Diğer Gider": "#78716c"
};

const CATEGORY_NAME_PLACEHOLDER = {
  "Maaşlar": "Kişi adı (ör: Duhan)",
  "Freelance": "Müşteri / Proje adı",
  "Yatırım": "Yatırım detayı",
  "Kira Geliri": "Kiracı adı",
  "Diğer Gelir": "Gelir kaynağı",
  "Kira": "Ev sahibi / Yer",
  "Market": "Market adı (ör: Migros)",
  "Faturalar": "Fatura türü (ör: Elektrik)",
  "Ulaşım": "Detay (ör: Akbil)",
  "Sağlık": "Hastane / Eczane",
  "Eğitim": "Kurum / Kurs adı",
  "Eğlence": "Detay",
  "Giyim": "Mağaza adı",
  "Yemek": "Restoran / Yer",
  "Abonelikler": "Servis adı (ör: Netflix)",
  "Marka İşbirlikleri": "Marka adı (ör: MediaMarkt)",
  "Diğer Gider": "Detay"
};

// localStorage helpers
const storage = {
  get(key) {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch {}
  }
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function DonutChart({ segments, size = 120, thickness = 20 }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  if (total === 0) return <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7f6e", fontSize: 12 }}>Veri yok</div>;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {segments.filter(s => s.value > 0).map((seg, i) => {
        const pct = seg.value / total;
        const dashLen = pct * circumference;
        const dashOff = -offset;
        offset += dashLen;
        return (
          <circle key={i} cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke={seg.color} strokeWidth={thickness}
            strokeDasharray={`${dashLen} ${circumference - dashLen}`}
            strokeDashoffset={dashOff}
            style={{ transition: "all 0.5s ease", transform: "rotate(-90deg)", transformOrigin: "center" }}
          />
        );
      })}
      <text x={size / 2} y={size / 2 - 6} textAnchor="middle" fill="#c8d8cc" fontSize={14} fontWeight={700}>
        {formatCurrency(total)}
      </text>
      <text x={size / 2} y={size / 2 + 12} textAnchor="middle" fill="#7a8a7e" fontSize={10}>toplam</text>
    </svg>
  );
}

export default function App() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState("income");
  const [formData, setFormData] = useState({ amount: "", category: "", name: "", description: "", date: new Date().toISOString().slice(0, 10) });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const saved = storage.get("pusholder-entries");
    if (saved) setEntries(saved);
    setLoading(false);
  }, []);

  const saveEntries = (newEntries) => {
    setEntries(newEntries);
    storage.set("pusholder-entries", newEntries);
  };

  const monthEntries = useMemo(() =>
    entries.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    }), [entries, selectedMonth, selectedYear]);

  const totalIncome = useMemo(() => monthEntries.filter(e => e.type === "income").reduce((s, e) => s + e.amount, 0), [monthEntries]);
  const totalExpense = useMemo(() => monthEntries.filter(e => e.type === "expense").reduce((s, e) => s + e.amount, 0), [monthEntries]);
  const balance = totalIncome - totalExpense;

  const expenseByCategory = useMemo(() => {
    const map = {};
    monthEntries.filter(e => e.type === "expense").forEach(e => { map[e.category] = (map[e.category] || 0) + e.amount; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([cat, val]) => ({ category: cat, value: val, color: CATEGORY_COLORS[cat] }));
  }, [monthEntries]);

  const incomeByCategory = useMemo(() => {
    const map = {};
    monthEntries.filter(e => e.type === "income").forEach(e => { map[e.category] = (map[e.category] || 0) + e.amount; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([cat, val]) => ({ category: cat, value: val, color: CATEGORY_COLORS[cat] }));
  }, [monthEntries]);

  const groupedIncome = useMemo(() => {
    const map = {};
    monthEntries.filter(e => e.type === "income").forEach(e => {
      if (!map[e.category]) map[e.category] = [];
      map[e.category].push(e);
    });
    return Object.entries(map).sort((a, b) => {
      const totalA = a[1].reduce((s, x) => s + x.amount, 0);
      const totalB = b[1].reduce((s, x) => s + x.amount, 0);
      return totalB - totalA;
    });
  }, [monthEntries]);

  const groupedExpense = useMemo(() => {
    const map = {};
    monthEntries.filter(e => e.type === "expense").forEach(e => {
      if (!map[e.category]) map[e.category] = [];
      map[e.category].push(e);
    });
    return Object.entries(map).sort((a, b) => {
      const totalA = a[1].reduce((s, x) => s + x.amount, 0);
      const totalB = b[1].reduce((s, x) => s + x.amount, 0);
      return totalB - totalA;
    });
  }, [monthEntries]);

  const monthlyTrend = useMemo(() => {
    const result = [];
    for (let i = 5; i >= 0; i--) {
      let m = selectedMonth - i;
      let y = selectedYear;
      while (m < 0) { m += 12; y--; }
      const monthData = entries.filter(e => { const d = new Date(e.date); return d.getMonth() === m && d.getFullYear() === y; });
      const inc = monthData.filter(e => e.type === "income").reduce((s, e) => s + e.amount, 0);
      const exp = monthData.filter(e => e.type === "expense").reduce((s, e) => s + e.amount, 0);
      result.push({ label: MONTHS_TR[m].slice(0, 3), income: inc, expense: exp });
    }
    return result;
  }, [entries, selectedMonth, selectedYear]);

  const handleSubmit = () => {
    const amount = parseFloat(formData.amount);
    if (!amount || amount <= 0 || !formData.category || !formData.name.trim()) return;
    const entry = {
      id: editingId || generateId(),
      type: formType,
      amount,
      category: formData.category,
      name: formData.name.trim(),
      description: formData.description.trim(),
      date: formData.date
    };
    let newEntries;
    if (editingId) {
      newEntries = entries.map(e => e.id === editingId ? entry : e);
    } else {
      newEntries = [...entries, entry];
    }
    saveEntries(newEntries);
    resetForm();
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ amount: "", category: "", name: "", description: "", date: new Date().toISOString().slice(0, 10) });
  };

  const deleteEntry = (id) => saveEntries(entries.filter(e => e.id !== id));

  const startEdit = (entry) => {
    setFormType(entry.type);
    setFormData({ amount: entry.amount.toString(), category: entry.category, name: entry.name || "", description: entry.description || "", date: entry.date });
    setEditingId(entry.id);
    setShowForm(true);
  };

  const prevMonth = () => {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1); }
    else setSelectedMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1); }
    else setSelectedMonth(m => m + 1);
  };

  const clearAllData = () => {
    if (confirm("Tüm veriler silinecek. Emin misiniz?")) {
      setEntries([]);
      storage.remove("pusholder-entries");
    }
  };

  const categories = formType === "income" ? CATEGORIES_INCOME : CATEGORIES_EXPENSE;

  const s = {
    app: { minHeight: "100vh", background: "#0c1410", color: "#d4e4d8", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" },
    header: { background: "linear-gradient(135deg, #0f1f17 0%, #162920 100%)", borderBottom: "1px solid #1e3328", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" },
    logo: { fontSize: 22, fontWeight: 800, letterSpacing: -1, background: "linear-gradient(135deg, #4ade80, #22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
    monthNav: { display: "flex", alignItems: "center", gap: 12, background: "#111f18", borderRadius: 12, padding: "6px 12px" },
    navBtn: { background: "none", border: "none", color: "#6b9b7a", fontSize: 18, cursor: "pointer", padding: "4px 8px", borderRadius: 8 },
    card: { background: "#111f18", borderRadius: 16, padding: 20, border: "1px solid #1a2e23" },
    statCard: (accent) => ({ background: `linear-gradient(135deg, ${accent}12, ${accent}08)`, borderRadius: 16, padding: "18px 20px", border: `1px solid ${accent}25`, flex: 1, minWidth: 140 }),
    tab: (active) => ({ padding: "10px 16px", border: "none", borderRadius: 10, background: active ? "#1a3528" : "transparent", color: active ? "#4ade80" : "#5a7a64", fontWeight: 600, cursor: "pointer", fontSize: 13, transition: "all 0.2s" }),
    fab: { position: "fixed", bottom: 24, right: 24, width: 56, height: 56, borderRadius: "50%", border: "none", background: "linear-gradient(135deg, #22c55e, #14b8a6)", color: "#fff", fontSize: 28, cursor: "pointer", boxShadow: "0 8px 32px #22c55e40", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 },
    input: { width: "100%", padding: "12px 16px", borderRadius: 10, border: "1px solid #1e3328", background: "#0c1a13", color: "#d4e4d8", fontSize: 14, outline: "none", boxSizing: "border-box" },
    catBtn: (selected, color) => ({ padding: "8px 14px", borderRadius: 10, border: `1px solid ${selected ? color : "#1e3328"}`, background: selected ? color + "20" : "#0c1a13", color: selected ? color : "#6b8b74", cursor: "pointer", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, transition: "all 0.2s", whiteSpace: "nowrap" }),
    overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center" },
    modal: { background: "#111f18", borderRadius: "24px 24px 0 0", width: "100%", maxWidth: 480, maxHeight: "85vh", overflow: "auto", padding: 24, border: "1px solid #1e3328", borderBottom: "none" },
    primaryBtn: { padding: "14px 32px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #22c55e, #14b8a6)", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer", width: "100%" },
    ghostBtn: { padding: "14px 32px", borderRadius: 12, border: "1px solid #1e3328", background: "transparent", color: "#8a9a8e", fontWeight: 600, fontSize: 14, cursor: "pointer", width: "100%" },
  };

  if (loading) return <div style={{ ...s.app, display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}><div style={s.logo}>Pusholder</div></div>;

  const renderGroupedEntries = (grouped, type) => {
    if (grouped.length === 0) return (
      <div style={{ ...s.card, textAlign: "center", padding: 32 }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>{type === "income" ? "💰" : "💸"}</div>
        <div style={{ fontSize: 13, color: "#5a7a64" }}>{type === "income" ? "Bu ay gelir kaydı yok" : "Bu ay gider kaydı yok"}</div>
      </div>
    );
    return grouped.map(([category, items]) => {
      const catTotal = items.reduce((s, e) => s + e.amount, 0);
      const color = CATEGORY_COLORS[category] || "#6b8b74";
      return (
        <div key={category} style={{ ...s.card, marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid #1a2e2340" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                {CATEGORY_ICONS[category] || "📌"}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#d4e4d8" }}>{category}</div>
                <div style={{ fontSize: 11, color: "#5a7a64" }}>{items.length} kayıt</div>
              </div>
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color }}>{formatCurrency(catTotal)}</div>
          </div>
          {items.sort((a, b) => new Date(b.date) - new Date(a.date)).map((entry, i) => (
            <div key={entry.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0 10px 8px", borderBottom: i < items.length - 1 ? "1px solid #1a2e2318" : "none" }}>
              <div style={{ width: 3, height: 32, borderRadius: 2, background: color + "50", flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#c8d8cc" }}>{entry.name}</div>
                {entry.description && <div style={{ fontSize: 11, color: "#5a7a64", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }}>{entry.description}</div>}
                <div style={{ fontSize: 10, color: "#3a5a44", marginTop: 2 }}>{new Date(entry.date).toLocaleDateString("tr-TR")}</div>
              </div>
              <div style={{ fontSize: 14, fontWeight: 800, color: type === "income" ? "#4ade80" : "#f87171", flexShrink: 0 }}>
                {type === "income" ? "+" : "-"}{formatCurrency(entry.amount)}
              </div>
              <div style={{ display: "flex", gap: 2, flexShrink: 0 }}>
                <button onClick={() => startEdit(entry)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, padding: 3, opacity: 0.6 }}>✏️</button>
                <button onClick={() => deleteEntry(entry.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, padding: 3, opacity: 0.6 }}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      );
    });
  };

  return (
    <div style={s.app}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      <div style={s.header}>
        <div>
          <div style={s.logo}>Pusholder</div>
          <div style={{ fontSize: 11, color: "#5a7a64", marginTop: 2 }}>Gelir & Gider Takip</div>
        </div>
        <div style={s.monthNav}>
          <button onClick={prevMonth} style={s.navBtn}>‹</button>
          <span style={{ fontWeight: 700, fontSize: 14, minWidth: 110, textAlign: "center" }}>
            {MONTHS_TR[selectedMonth]} {selectedYear}
          </span>
          <button onClick={nextMonth} style={s.navBtn}>›</button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, padding: "12px 20px", background: "#0e1812", overflowX: "auto" }}>
        {[["dashboard", "Özet"], ["income", "Gelirler"], ["expense", "Giderler"], ["stats", "İstatistik"]].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)} style={s.tab(activeTab === key)}>{label}</button>
        ))}
      </div>

      <div style={{ padding: "16px 20px 100px", maxWidth: 520, margin: "0 auto" }}>

        {activeTab === "dashboard" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <div style={s.statCard("#22c55e")}>
                <div style={{ fontSize: 11, color: "#5a9a6a", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Gelir</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#4ade80", marginTop: 4 }}>{formatCurrency(totalIncome)}</div>
              </div>
              <div style={s.statCard("#ef4444")}>
                <div style={{ fontSize: 11, color: "#9a5a5a", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Gider</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#f87171", marginTop: 4 }}>{formatCurrency(totalExpense)}</div>
              </div>
            </div>
            <div style={{ ...s.card, textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#6b8b74", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Bakiye</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: balance >= 0 ? "#4ade80" : "#f87171", marginTop: 6 }}>{formatCurrency(balance)}</div>
              {totalIncome > 0 && <div style={{ fontSize: 12, color: "#5a7a64", marginTop: 8 }}>
                Tasarruf oranı: <span style={{ color: balance >= 0 ? "#4ade80" : "#f87171", fontWeight: 700 }}>{Math.round((balance / totalIncome) * 100)}%</span>
              </div>}
            </div>

            <div style={s.card}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: "#8aaa92" }}>Son 6 Ay Trendi</div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 110 }}>
                {monthlyTrend.map((m, i) => {
                  const max = Math.max(...monthlyTrend.map(x => Math.max(x.income, x.expense)), 1);
                  return (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                      <div style={{ display: "flex", gap: 2, alignItems: "flex-end", height: 80 }}>
                        <div style={{ width: 12, borderRadius: "3px 3px 0 0", height: Math.max(3, (m.income / max) * 70), background: "#22c55e", transition: "height 0.4s" }} />
                        <div style={{ width: 12, borderRadius: "3px 3px 0 0", height: Math.max(3, (m.expense / max) * 70), background: "#ef4444", transition: "height 0.4s" }} />
                      </div>
                      <span style={{ fontSize: 9, color: "#5a7a64" }}>{m.label}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 10 }}>
                <span style={{ fontSize: 10, color: "#22c55e" }}>● Gelir</span>
                <span style={{ fontSize: 10, color: "#ef4444" }}>● Gider</span>
              </div>
            </div>

            {monthEntries.length > 0 && (
              <div style={s.card}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: "#8aaa92" }}>Bu Ayın En Büyük Kalemleri</div>
                {[...monthEntries].sort((a, b) => b.amount - a.amount).slice(0, 6).map((entry, i) => (
                  <div key={entry.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < 5 ? "1px solid #1a2e2318" : "none" }}>
                    <span style={{ fontSize: 16 }}>{CATEGORY_ICONS[entry.category] || "📌"}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{entry.name}</div>
                      <div style={{ fontSize: 10, color: "#5a7a64" }}>{entry.category}</div>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: entry.type === "income" ? "#4ade80" : "#f87171" }}>
                      {entry.type === "income" ? "+" : "-"}{formatCurrency(entry.amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {monthEntries.length === 0 && (
              <div style={{ ...s.card, textAlign: "center", padding: 40 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📊</div>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>Bu ay henüz işlem yok</div>
                <div style={{ fontSize: 13, color: "#5a7a64" }}>Sağ alttaki + butonuyla gelir veya gider ekleyin</div>
              </div>
            )}
          </div>
        )}

        {activeTab === "income" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>💰 Gelirler</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#4ade80" }}>{formatCurrency(totalIncome)}</div>
            </div>
            {renderGroupedEntries(groupedIncome, "income")}
          </div>
        )}

        {activeTab === "expense" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>💸 Giderler</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#f87171" }}>{formatCurrency(totalExpense)}</div>
            </div>
            {renderGroupedEntries(groupedExpense, "expense")}
          </div>
        )}

        {activeTab === "stats" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={s.card}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: "#8aaa92" }}>Gelir Dağılımı</div>
              {incomeByCategory.length === 0 ? <div style={{ color: "#5a7a64", fontSize: 13, textAlign: "center", padding: 20 }}>Veri yok</div> :
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><DonutChart segments={incomeByCategory} /></div>}
              {incomeByCategory.map((c, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: c.color }} />
                    <span style={{ fontSize: 13 }}>{c.category}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#4ade80" }}>{formatCurrency(c.value)}</span>
                </div>
              ))}
            </div>
            <div style={s.card}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: "#8aaa92" }}>Gider Dağılımı</div>
              {expenseByCategory.length === 0 ? <div style={{ color: "#5a7a64", fontSize: 13, textAlign: "center", padding: 20 }}>Veri yok</div> :
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><DonutChart segments={expenseByCategory} /></div>}
              {expenseByCategory.map((c, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: c.color }} />
                    <span style={{ fontSize: 13 }}>{c.category}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#f87171" }}>{formatCurrency(c.value)}</span>
                </div>
              ))}
            </div>
            <div style={s.card}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: "#8aaa92" }}>Aylık Karşılaştırma</div>
              {monthlyTrend.map((m, i) => {
                const max = Math.max(...monthlyTrend.map(x => Math.max(x.income, x.expense)), 1);
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0" }}>
                    <span style={{ fontSize: 12, color: "#5a7a64", minWidth: 30 }}>{m.label}</span>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
                      <div style={{ height: 6, borderRadius: 3, background: "#22c55e", width: `${Math.max(2, (m.income / max) * 100)}%`, transition: "width 0.4s" }} />
                      <div style={{ height: 6, borderRadius: 3, background: "#ef4444", width: `${Math.max(2, (m.expense / max) * 100)}%`, transition: "width 0.4s" }} />
                    </div>
                    <div style={{ textAlign: "right", minWidth: 80 }}>
                      <div style={{ fontSize: 10, color: "#4ade80" }}>{formatCurrency(m.income)}</div>
                      <div style={{ fontSize: 10, color: "#f87171" }}>{formatCurrency(m.expense)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={clearAllData} style={{ ...s.ghostBtn, color: "#f87171", borderColor: "#f8717130", marginTop: 8 }}>
              🗑️ Tüm Verileri Sil
            </button>
          </div>
        )}
      </div>

      {!showForm && <button onClick={() => setShowForm(true)} style={s.fab}>+</button>}

      {showForm && (
        <div style={s.overlay} onClick={(e) => e.target === e.currentTarget && resetForm()}>
          <div style={s.modal}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{editingId ? "Düzenle" : "Yeni İşlem"}</h3>
              <button onClick={resetForm} style={{ background: "none", border: "none", color: "#6b8b74", fontSize: 22, cursor: "pointer" }}>✕</button>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 20, background: "#0c1a13", borderRadius: 12, padding: 4 }}>
              {[["income", "Gelir", "#22c55e"], ["expense", "Gider", "#ef4444"]].map(([type, label, color]) => (
                <button key={type} onClick={() => { setFormType(type); setFormData(p => ({ ...p, category: "", name: "" })); }}
                  style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "none", background: formType === type ? color + "20" : "transparent", color: formType === type ? color : "#5a7a64", fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "all 0.2s" }}>
                  {label}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#6b8b74", textTransform: "uppercase", letterSpacing: 1 }}>Kategori *</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                {categories.map(cat => (
                  <button key={cat} onClick={() => setFormData(p => ({ ...p, category: cat }))}
                    style={s.catBtn(formData.category === cat, CATEGORY_COLORS[cat] || "#6b8b74")}>
                    {CATEGORY_ICONS[cat] || "📌"} {cat}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#6b8b74", textTransform: "uppercase", letterSpacing: 1 }}>
                {formType === "income" ? "Gelir Adı / Kişi" : "Gider Adı / Firma"} *
              </label>
              <input type="text"
                placeholder={formData.category ? CATEGORY_NAME_PLACEHOLDER[formData.category] || "İsim girin..." : "Önce kategori seçin..."}
                value={formData.name}
                onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                style={{ ...s.input, marginTop: 6, fontSize: 15, fontWeight: 600 }} />
              {formData.category && (
                <div style={{ fontSize: 10, color: "#4a6a54", marginTop: 4, paddingLeft: 4 }}>
                  ör: {formData.category === "Maaşlar" ? "Duhan, Ahmet..." : formData.category === "Marka İşbirlikleri" ? "MediaMarkt, Samsung..." : CATEGORY_NAME_PLACEHOLDER[formData.category]}
                </div>
              )}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#6b8b74", textTransform: "uppercase", letterSpacing: 1 }}>Tutar (₺) *</label>
              <input type="number" placeholder="0" value={formData.amount} onChange={e => setFormData(p => ({ ...p, amount: e.target.value }))}
                style={{ ...s.input, marginTop: 6, fontSize: 22, fontWeight: 800, textAlign: "center" }} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#6b8b74", textTransform: "uppercase", letterSpacing: 1 }}>Tarih</label>
              <input type="date" value={formData.date} onChange={e => setFormData(p => ({ ...p, date: e.target.value }))}
                style={{ ...s.input, marginTop: 6 }} />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#6b8b74", textTransform: "uppercase", letterSpacing: 1 }}>Not (opsiyonel)</label>
              <input type="text" placeholder="Ek açıklama..." value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                style={{ ...s.input, marginTop: 6 }} />
            </div>

            <button onClick={handleSubmit}
              style={{ ...s.primaryBtn, opacity: (!formData.amount || !formData.category || !formData.name.trim()) ? 0.4 : 1 }}>
              {editingId ? "Güncelle" : "Kaydet"}
            </button>

            {(!formData.category || !formData.name.trim() || !formData.amount) && (
              <div style={{ fontSize: 11, color: "#5a7a64", textAlign: "center", marginTop: 10 }}>
                * Kategori, isim ve tutar zorunludur
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
