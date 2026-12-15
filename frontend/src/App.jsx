import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "";

const emptyFarmer = { name: "", phone: "", village: "", district: "", crops: "", language: "te", smsOptIn: false };
const emptyPrice = { crop: "Rice", market: "", district: "", price: "", unit: "quintal", date: new Date().toISOString().slice(0, 10) };

export default function App() {
  const [language, setLanguage] = useState("en");
  const [prices, setPrices] = useState([]);
  const [farmer, setFarmer] = useState(emptyFarmer);
  const [priceForm, setPriceForm] = useState(emptyPrice);
  const [adminKey, setAdminKey] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const words = {
    en: { title: "Farmer Market Support", subtitle: "Market information to help farmers make informed selling decisions.", dashboard: "Dashboard", register: "Farmer Registration", markets: "Market Prices", recommend: "Smart Price Comparison", name: "Farmer name", phone: "Mobile number", village: "Village", district: "District", crops: "Crops (comma separated)", submit: "Register farmer", add: "Add market price", refresh: "Refresh prices" },
    te: { title: "రైతు మార్కెట్ సహాయ వ్యవస్థ", subtitle: "రైతులకు మార్కెట్ సమాచారం మరియు ధరల వివరాలు.", dashboard: "డాష్‌బోర్డ్", register: "రైతు నమోదు", markets: "మార్కెట్ ధరలు", recommend: "ధరల పోలిక", name: "రైతు పేరు", phone: "మొబైల్ నంబర్", village: "గ్రామం", district: "జిల్లా", crops: "పంటలు (కామాతో వేరు చేయండి)", submit: "రైతును నమోదు చేయండి", add: "మార్కెట్ ధర జోడించండి", refresh: "ధరలను రిఫ్రెష్ చేయండి" }
  }[language];

  async function loadPrices() {
    try {
      const response = await fetch(`${API_BASE}/api/prices`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load prices");
      setPrices(Array.isArray(data) ? data : []);
    } catch (error) {
      setNotice(`${error.message}. Make sure the backend is running.`);
    }
  }

  useEffect(() => { loadPrices(); }, []);

  const bestByCrop = useMemo(() => {
    const best = {};
    for (const item of prices) {
      if (!best[item.crop] || Number(item.price) > Number(best[item.crop].price)) best[item.crop] = item;
    }
    return Object.values(best);
  }, [prices]);

  async function registerFarmer(e) {
    e.preventDefault();
    setLoading(true);
    setNotice("");
    try {
      const response = await fetch(`${API_BASE}/api/farmers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...farmer, crops: farmer.crops.split(",").map(x => x.trim()).filter(Boolean) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Registration failed");
      setNotice("Farmer registered successfully in Supabase.");
      setFarmer(emptyFarmer);
    } catch (error) { setNotice(error.message); }
    finally { setLoading(false); }
  }

  async function addPrice(e) {
    e.preventDefault();
    setLoading(true);
    setNotice("");
    try {
      const response = await fetch(`${API_BASE}/api/prices`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ ...priceForm, price: Number(priceForm.price) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not add price");
      setNotice("Market price saved successfully.");
      setPriceForm(emptyPrice);
      await loadPrices();
    } catch (error) { setNotice(error.message); }
    finally { setLoading(false); }
  }

  return <div className="app">
    <header className="topbar">
      <div className="brand"><span className="logo">🌾</span><div><h1>{words.title}</h1><p>AI-Based Agriculture Information Platform</p></div></div>
      <select aria-label="Select language" value={language} onChange={e => setLanguage(e.target.value)}>
        <option value="en">English</option><option value="te">తెలుగు</option>
      </select>
    </header>

    <nav className="nav">
      <a href="#home">{words.dashboard}</a><a href="#register">{words.register}</a><a href="#prices">{words.markets}</a><a href="#recommend">{words.recommend}</a><a href="#admin">Admin</a>
    </nav>

    <main>
      <section id="home" className="hero">
        <div className="hero-copy"><span className="eyebrow">SMART FARMING • BETTER DECISIONS</span><h2>{words.subtitle}</h2><p>Register as a farmer, check sample market prices and compare available markets for your crops.</p><a className="primary-link" href="#prices">View market prices ↓</a></div>
        <div className="hero-art" aria-label="Agriculture illustration">🌱<span>🌾</span><span>🚜</span></div>
      </section>

      {notice && <div className="notice" role="status">{notice}<button className="close" onClick={() => setNotice("")}>×</button></div>}

      <section className="stats">
        <article className="stat"><span>📊</span><strong>{prices.length}</strong><p>Price records loaded</p></article>
        <article className="stat"><span>👨‍🌾</span><strong>Farmer</strong><p>Registration portal</p></article>
        <article className="stat"><span>🌐</span><strong>2</strong><p>English and Telugu</p></article>
      </section>

      <section id="register" className="panel">
        <div className="section-heading"><div><span className="eyebrow">JOIN THE PLATFORM</span><h2>👨‍🌾 {words.register}</h2></div><span className="tag">Farmer form</span></div>
        <form className="form-grid" onSubmit={registerFarmer}>
          <label>{words.name}<input required value={farmer.name} onChange={e => setFarmer({...farmer, name:e.target.value})} placeholder="Enter full name" /></label>
          <label>{words.phone}<input required value={farmer.phone} onChange={e => setFarmer({...farmer, phone:e.target.value})} placeholder="+91..." /></label>
          <label>{words.village}<input required value={farmer.village} onChange={e => setFarmer({...farmer, village:e.target.value})} placeholder="Village name" /></label>
          <label>{words.district}<input required value={farmer.district} onChange={e => setFarmer({...farmer, district:e.target.value})} placeholder="District name" /></label>
          <label className="wide">{words.crops}<input value={farmer.crops} onChange={e => setFarmer({...farmer, crops:e.target.value})} placeholder="Rice, Cotton, Maize" /></label>
          <label>Preferred language<select value={farmer.language} onChange={e => setFarmer({...farmer, language:e.target.value})}><option value="te">Telugu</option><option value="en">English</option></select></label>
          <label className="consent"><input type="checkbox" checked={farmer.smsOptIn} onChange={e => setFarmer({...farmer, smsOptIn:e.target.checked})} /> I consent to receive market information by SMS.</label>
          <button className="primary wide" disabled={loading}>{loading ? "Please wait..." : words.submit}</button>
        </form>
      </section>

      <section id="prices" className="panel">
        <div className="section-heading"><div><span className="eyebrow">MARKET INFORMATION</span><h2>📈 {words.markets}</h2></div><button className="secondary" onClick={loadPrices}>{words.refresh}</button></div>
        {prices.length === 0 ? <div className="empty">No prices found yet. Add a demonstration price in the Admin section below.</div> :
          <div className="cards">{prices.map((p, i) => <article className="price-card" key={p.id || i}><div className="crop-icon">🌾</div><h3>{p.crop}</h3><p>{p.market}</p><strong>₹{Number(p.price).toLocaleString("en-IN")}</strong><small>per {p.unit || "quintal"} · {p.district}</small><small>{p.date}</small></article>)}</div>}
      </section>

      <section id="recommend" className="panel">
        <div className="section-heading"><div><span className="eyebrow">DECISION SUPPORT</span><h2>🤖 {words.recommend}</h2></div></div>
        <p className="muted">Demo logic: selects the highest entered price for each crop. This is a basic rule-based comparison, not a trained AI prediction.</p>
        <div className="cards">{bestByCrop.map((p, i) => <article className="recommend-card" key={p.id || i}><span className="tag">Highest listed price</span><h3>{p.crop}</h3><strong>₹{Number(p.price).toLocaleString("en-IN")}</strong><p>{p.market}, {p.district}</p></article>)}</div>
      </section>

      <section id="admin" className="panel admin-panel">
        <div className="section-heading"><div><span className="eyebrow">DEMO ADMIN AREA</span><h2>🛠️ Add Market Price</h2></div></div>
        <p className="muted">Enter the private ADMIN_KEY configured in backend/.env. This shared-key form is for local demonstration only.</p>
        <form className="form-grid" onSubmit={addPrice}>
          <label className="wide">Admin key<input type="password" value={adminKey} onChange={e => setAdminKey(e.target.value)} required placeholder="Your backend ADMIN_KEY" /></label>
          <label>Crop<input required value={priceForm.crop} onChange={e => setPriceForm({...priceForm,crop:e.target.value})} /></label>
          <label>Market<input required value={priceForm.market} onChange={e => setPriceForm({...priceForm,market:e.target.value})} placeholder="Nalgonda Market" /></label>
          <label>District<input required value={priceForm.district} onChange={e => setPriceForm({...priceForm,district:e.target.value})} /></label>
          <label>Price (₹)<input required type="number" min="0" value={priceForm.price} onChange={e => setPriceForm({...priceForm,price:e.target.value})} /></label>
          <label>Unit<input value={priceForm.unit} onChange={e => setPriceForm({...priceForm,unit:e.target.value})} /></label>
          <label>Date<input required type="date" value={priceForm.date} onChange={e => setPriceForm({...priceForm,date:e.target.value})} /></label>
          <button className="primary wide" disabled={loading}>{loading ? "Saving..." : words.add}</button>
        </form>
      </section>
    </main>
    <footer><strong>🌾 Farmer Market Information and Support System</strong><p>React.js · Express.js · Supabase PostgreSQL | Student project prototype</p><small>Prices shown are demonstration data unless verified from an official market source.</small></footer>
  </div>;
}
