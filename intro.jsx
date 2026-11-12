// Shared visual primitives. Motion is authored exclusively in motion.jsx.
const PAPER='#FAFAF7';
const TINK='#1A1B12';
function Brand(){return <div className="brand" data-brand><MayoraLogo unit={25}/><span>Mayora</span></div>;}
function SectionTitle({eyebrow,children}){return <div className="section-title"><div className="eyebrow">{eyebrow}</div><h1>{children}</h1></div>;}
function Tick({size=24}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="m5 12 4.5 4.5L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;}
function FileIcon(){return <svg width="32" height="38" viewBox="0 0 32 38" fill="none"><path d="M4 1h15l9 9v27H4z" stroke="currentColor" strokeWidth="1.5"/><path d="M19 1v10h9M10 19h12M10 25h10" stroke="currentColor" strokeWidth="1.5"/></svg>;}
function WhatsAppMark(){return <svg width="66" height="66" viewBox="0 0 24 24" fill="none"><path d="M6.014 8.00613C6.12827 7.1024 7.30277 5.87414 8.23488 6.01043L8.23339 6.00894C9.14051 6.18132 9.85859 7.74261 10.2635 8.44465C10.5504 8.95402 10.3641 9.4701 10.0965 9.68787C9.7355 9.97883 9.17099 10.3803 9.28943 10.7834C9.5 11.5 12 14 13.2296 14.7107C13.695 14.9797 14.0325 14.2702 14.3207 13.9067C14.5301 13.6271 15.0466 13.46 15.5548 13.736C16.3138 14.178 17.0288 14.6917 17.69 15.27C18.0202 15.546 18.0977 15.9539 17.8689 16.385C17.4659 17.1443 16.3003 18.1456 15.4542 17.9421C13.9764 17.5868 8 15.27 6.08033 8.55801C5.97237 8.24048 5.99955 8.12044 6.014 8.00613Z" fill="currentColor"/><path fillRule="evenodd" clipRule="evenodd" d="M12 23C10.7764 23 10.0994 22.8687 9 22.5L6.89443 23.5528C5.56462 24.2177 4 23.2507 4 21.7639V19.5C1.84655 17.492 1 15.1767 1 12C1 5.92487 5.92487 1 12 1C18.0751 1 23 5.92487 23 12C23 18.0751 18.0751 23 12 23ZM6 18.6303L5.36395 18.0372C3.69087 16.4772 3 14.7331 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C11.0143 21 10.552 20.911 9.63595 20.6038L8.84847 20.3397L6 21.7639V18.6303Z" fill="currentColor"/></svg>;}
function HookScene(){return <section className="scene hook" data-scene="hook">
  <div className="hook-copy"><div className="eyebrow" data-hook-eyebrow>DOMINGO · 9:07 P. M.</div><h1><span data-hook-word>Tus clientes</span><br/><span data-hook-word>no esperan.</span></h1><p data-hook-sub>Tu atención tampoco debería.</p></div>
  <div className="notification" data-notification><div className="notification-icon"><WhatsAppMark/></div><div><div className="notification-label">UN CLIENTE TE ESCRIBE <span>ahora</span></div><div className="notification-message">Hola, ¿tienen limpieza facial?</div></div><div className="unread">1</div></div>
  <div className="hook-clock" data-hook-clock>21<span>:</span>07</div>
</section>;}
function ClosingScene(){return <section className="scene closing" data-scene="closing">
  <div className="closing-mark" data-closing-mark><MayoraLogo unit={165} color={PAPER}/></div>
  <div className="closing-copy"><div className="eyebrow" data-closing-line>EMPIEZA CON TU PRIMER AGENTE</div><div className="price" data-closing-price>$500.000 <span>COP</span></div><p data-closing-line>Pago único de implementación.<br/><span className="operating-cost">Costos de funcionamiento aparte.</span></p>
    <div className="closing-cta" data-closing-cta>Probemos Mayora en tu negocio <span>↗</span></div><div className="closing-pilot" data-closing-line>Buscamos nuestras primeras empresas piloto.</div>
  </div><div className="closing-signature">Mayora<span>Menos trabajo manual. Más negocio.</span></div>
</section>;}
Object.assign(window,{PAPER,Brand,SectionTitle,Tick,FileIcon,WhatsAppMark,HookScene,ClosingScene});
