"use client";

import { useEffect, useMemo, useState } from "react";
import { categories, products, type Product, type ProductCategory } from "@/lib/products";

const whatsapp = "https://wa.me/919822644199";
const maps = "https://maps.app.goo.gl/okGQJ8RxSGM4eSEKA";

function Mark({ className = "" }: { className?: string }) {
  return <span className={`brand-mark ${className}`} aria-hidden="true"><span>MS</span><i /></span>;
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? "↗" : "→"}</span>;
}

function ProductCard({ product, onOpen }: { product: Product; onOpen: (product: Product) => void }) {
  const [imageIndex, setImageIndex] = useState(0);
  return (
    <article className="product-card">
      <button className="product-visual" onClick={() => onOpen(product)} aria-label={`View ${product.name}`} style={{ backgroundImage: `url('${product.images[imageIndex]}')` }}>
        <span className="demo-tag">DEMO IMAGE</span>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {product.images.length > 1 && <span className="image-count">0{imageIndex + 1} <i /> 0{product.images.length}</span>}
        <span className="zoom-icon" aria-hidden="true">↗</span>
      </button>
      <div className="product-info">
        <div className="product-meta"><span>{product.category}</span><span>{product.type}</span></div>
        <h3>{product.name}</h3>
        <div className="product-bottom"><span className="price-placeholder">{product.price == null ? "Ask for price" : `₹${product.price.toLocaleString("en-IN")}`}</span><button className="enquire-link" onClick={() => onOpen(product)}>Enquire <Arrow /></button></div>
        {product.images.length > 1 && <div className="image-dots" aria-label="Product image selection">{product.images.map((_, index) => <button key={index} aria-label={`Show image ${index + 1}`} className={index === imageIndex ? "active" : ""} onClick={() => setImageIndex(index)} />)}</div>}
      </div>
    </article>
  );
}

function ProductDetails({ product, onClose }: { product: Product; onClose: () => void }) {
  const message = encodeURIComponent(`Hi MS SPORTS AKOLA, I’m enquiring about the ${product.name}. Please share current price and availability.`);
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={onClose} aria-label="Close details">×</button><div className="modal-photo" style={{ backgroundImage: `url('${product.images[0]}')` }}><span className="demo-tag">DEMO IMAGE</span></div><div className="modal-copy"><div className="eyebrow">{product.category} / {product.type}</div><h2 id="modal-title">{product.name}</h2><p>{product.description}</p><p className="modal-note">Price and availability confirmed on enquiry.</p><a className="button button-red modal-cta" href={`${whatsapp}?text=${message}`} target="_blank" rel="noreferrer">Enquire on WhatsApp <Arrow diagonal /></a></div></section></div>;
}

export default function Home() {
  const [catalogProducts, setCatalogProducts] = useState(products);
  const [category, setCategory] = useState<ProductCategory | "All gear" | "Apparel">("All gear");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  useEffect(() => {
    fetch("/api/products").then((response) => response.ok ? response.json() : null).then((result) => {
      if (Array.isArray(result?.products)) setCatalogProducts(result.products);
    }).catch(() => undefined);
  }, []);
  const filtered = useMemo(() => catalogProducts.filter((product) => (category === "All gear" || (category === "Apparel" ? ["Trackpants", "Inners", "Tights"].includes(product.category) : product.category === category)) && `${product.name} ${product.category} ${product.type}`.toLowerCase().includes(query.toLowerCase())), [category, query, catalogProducts]);
  const selectCategory = (next: ProductCategory | "All gear") => { setCategory(next); setMobileOpen(false); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); };

  return <main>
    <div className="announcement"><span>AKOLA, MAHARASHTRA</span><span>GEAR UP. STEP OUT. PLAY HARD.</span><a href={whatsapp} target="_blank" rel="noreferrer">Talk to our team <Arrow diagonal /></a></div>
    <header className="site-header"><a href="#top" className="brand-lockup" aria-label="MS Sports Akola home"><Mark /><span className="brand-name">MS <b>SPORTS</b><small>AKOLA · EST. FOR THE GAME</small></span></a><nav className={mobileOpen ? "primary-nav open" : "primary-nav"} aria-label="Main navigation"><a href="#catalog" onClick={() => setMobileOpen(false)}>Shop all</a><a href="#categories" onClick={() => setMobileOpen(false)}>Categories</a><a href="#about" onClick={() => setMobileOpen(false)}>Our store</a></nav><div className="header-actions"><a href={maps} target="_blank" rel="noreferrer" className="location-link"><span className="pin">⌖</span><span>Visit our store<small>Akola, Maharashtra</small></span></a><a className="header-whatsapp" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp us <Arrow diagonal /></a></div><button className="mobile-toggle" aria-label="Toggle navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? "×" : "☰"}</button></header>

    <section id="top" className="hero"><div className="hero-image" /><div className="hero-shade" /><div className="hero-content"><div className="eyebrow hero-eyebrow"><span /> THE GAME STARTS HERE <span className="eyebrow-line" /></div><h1>MADE FOR<br /><em>THE BIG</em> <strong>HIT.</strong></h1><p>Your game. Your ground. Your gear.<br />Everything you need to own the pitch.</p><div className="hero-buttons"><button className="button button-red" onClick={() => selectCategory("All gear")}>Explore the collection <Arrow /></button><a href={maps} className="text-link" target="_blank" rel="noreferrer">Visit MS Sports <Arrow diagonal /></a></div></div><div className="hero-aside"><span>20°42&apos; N</span><i /><span>AKOLA · INDIA</span></div><div className="hero-bottom"><div className="hero-caption"><b>01</b><span>BUILT FOR THE BOUNDARY</span></div><a href="#categories" className="scroll-cue">SCROLL TO EXPLORE <span>↓</span></a><div className="hero-social">CRICKET IS OUR COMMON GROUND <span>✳</span></div></div><div className="hero-index">01 <i /> 03</div></section>

    <section className="ticker" aria-label="Store highlights"><div><span>●</span> LOCAL KNOWLEDGE. GAME DAY GEAR.</div><div><span>✳</span> MADE FOR AKOLA CRICKET</div><div><span>●</span> CONNECT DIRECTLY ON WHATSAPP</div><div><span>✳</span> LOCAL KNOWLEDGE. GAME DAY GEAR.</div></section>

    <section id="categories" className="category-section section-wrap"><div className="section-heading"><div><div className="eyebrow"><span className="red-dot" /> FIND YOUR GAME</div><h2>GEAR UP BY <em>GAME.</em></h2></div><span className="section-count">09 CATEGORIES <i /> ONE STOP</span></div><div className="category-grid">{categories.map((item, index) => <button key={item} className={`category-tile tile-${index + 1}`} onClick={() => selectCategory(item)}><span className="tile-number">0{index + 1}</span><span className="tile-name">{item}</span><span className="tile-arrow"><Arrow diagonal /></span><span className="tile-line" /></button>)}</div></section>

    <section id="catalog" className="catalog-section"><div className="section-wrap"><div className="section-heading catalog-heading"><div><div className="eyebrow"><span className="red-dot" /> THE MS SPORTS EDIT</div><h2>BUILT FOR <em>YOUR XI.</em></h2></div><p>From first ball to last over,<br />find the essentials for your game.</p></div><div className="catalog-controls"><div className="filter-tabs"><button className={category === "All gear" ? "active" : ""} onClick={() => setCategory("All gear")}>All gear <span>{catalogProducts.length}</span></button><button className={category === "Cricket Bats" ? "active" : ""} onClick={() => setCategory("Cricket Bats")}>Bats</button><button className={category === "Balls" ? "active" : ""} onClick={() => setCategory("Balls")}>Balls</button><button className={category === "Apparel" ? "active" : ""} onClick={() => setCategory("Apparel")}>Apparel</button></div><label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the collection" aria-label="Search products" /><kbd>⌘ K</kbd></label></div>{category !== "All gear" && <div className="active-filter">SHOWING {category.toUpperCase()} <button onClick={() => setCategory("All gear")}>CLEAR ×</button></div>}<div className="product-grid">{filtered.slice(0, 8).map((product) => <ProductCard key={product.id} product={product} onOpen={setSelectedProduct} />)}</div>{filtered.length === 0 && <div className="empty-state">No gear found for “{query}”. Try another search.</div>}<div className="catalog-end"><span>SHOWING {filtered.length} OF {catalogProducts.length} PRODUCTS</span><span>PRODUCT DETAILS SUBJECT TO CONFIRMATION</span><button onClick={() => { setCategory("All gear"); setQuery(""); }}>VIEW ALL GEAR <Arrow /></button></div></div></section>

    <section className="store-banner" id="about"><div className="store-photo" /><div className="store-copy"><div className="eyebrow"><span className="red-dot" /> MORE THAN A SPORTS SHOP</div><h2>ROOTED IN<br /><em>THE GAME.</em></h2><p>Local cricket lives here. Drop in, talk gear, and find what works for your game. We’re right here in Akola.</p><div className="owner-line"><Mark /><span>INDEPENDENTLY OWNED<br /><b>SAMEER &amp; MOIN BHURANI</b></span></div><a href={maps} className="button button-light" target="_blank" rel="noreferrer">Get directions <Arrow diagonal /></a></div><div className="banner-stamp">AKOLA<br /><b>MH</b><br />INDIA</div></section>

    <section className="contact-strip"><div className="section-wrap contact-inner"><div><div className="eyebrow"><span className="red-dot" /> GOT A GAME COMING UP?</div><h2>LET&apos;S GET YOU <em>READY.</em></h2></div><a className="button button-red" href={whatsapp} target="_blank" rel="noreferrer">Chat with MS Sports <Arrow diagonal /></a></div></section>

    <footer className="site-footer"><div className="footer-top"><a href="#top" className="brand-lockup"><Mark /><span className="brand-name">MS <b>SPORTS</b><small>AKOLA · EST. FOR THE GAME</small></span></a><p>For every over, every innings,<br />every local legend in the making.</p><a href={whatsapp} target="_blank" rel="noreferrer" className="footer-contact">+91 98226 44199 <Arrow diagonal /></a><a href={maps} target="_blank" rel="noreferrer" className="footer-contact">Find us in Akola <Arrow diagonal /></a></div><div className="footer-bottom"><span>© 2025 MS SPORTS AKOLA</span><span>OWNED BY SAMEER BHURANI &amp; MOIN BHURANI</span><span>DEMO STOREFRONT · PRODUCT DETAILS SUBJECT TO CONFIRMATION</span></div></footer>
    <a href={whatsapp} target="_blank" rel="noreferrer" className="floating-whatsapp" aria-label="Enquire on WhatsApp"><span>◉</span><b>CHAT WITH US</b></a>
    {selectedProduct && <ProductDetails product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
  </main>;
}
