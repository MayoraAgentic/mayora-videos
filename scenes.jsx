// Six connected product moments, rather than one continuously scrolling chat.
const FILM_CHAPTERS=Object.freeze({hook:0,discovery:4,preparation:12,activation:22,conversation:28,outcome:43,closing:49});
const SHORT_MESSAGES=[
  {id:'question',at:28.75,who:'user',text:'Hola, ¿tienen limpieza facial?',time:'21:07'},
  {id:'answer',at:30.6,who:'mayora',text:'¡Sí! ¿Para cuándo quieres solicitar tu cita?',time:'21:07'},
  {id:'request',at:33.4,who:'user',text:'El jueves por la tarde. Soy Laura.',time:'21:08'},
  {id:'confirmation',at:36.5,who:'mayora',text:'Listo, Laura. Nuestro equipo te confirmará la disponibilidad.',time:'21:08'},
];
function DemoMessage({id,who='mayora',children,time,compact=false}){return <div data-message={id} className={`demo-message ${who==='user'?'from-user':'from-agent'} ${compact?'compact':''}`}>
  {who==='mayora'&&<div className="message-avatar"><MiniMark size={27}/></div>}
  <div className="message-content">{children}{time&&<div className="message-time">{time}{who==='user'&&<CheckAll color="#C7D27A"/>}</div>}</div>
</div>;}
function SourceDocument({id,title,detail}){return <div className="source-document" data-source={id}><div className="document-icon"><FileIcon/></div><div><strong>{title}</strong><span>{detail}</span></div><span className="document-check"><Tick/></span></div>;}
function DiscoveryScene(){return <section className="scene" data-scene="discovery">
  <SectionTitle eyebrow="01 / CONOCEMOS TU NEGOCIO">Todo empieza con tu información.</SectionTitle>
  <div className="discovery-chat product-window" data-discovery-chat><div className="window-header"><div className="message-avatar"><MiniMark size={25}/></div><div>Mayora<span>Conozcamos tu negocio</span></div><span className="window-dots">•••</span></div>
    <div className="discovery-messages"><DemoMessage id="business" who="user">Somos Ana Hurtado Bienestar.<br/>Nos preguntan por faciales, precios y citas.</DemoMessage><DemoMessage id="sources">Perfecto. Compárteme tus servicios y políticas.</DemoMessage></div>
    <div className="input-row" data-discovery-input><span>Conocimiento que ya tienes. Atención que puedes delegar.</span><span className="input-send">↑</span></div>
  </div>
  <div className="document-tray" data-document-tray><div className="tray-label">LA INFORMACIÓN DE ANA</div><SourceDocument id="services" title="Servicios.pdf" detail="Tratamientos y precios"/><SourceDocument id="policies" title="Políticas.pdf" detail="Atención y confirmación de citas"/><div className="source-note" data-source-note><Tick size={20}/> Las citas las confirma nuestro equipo.</div></div>
</section>;}
function PreparationScene(){return <section className="scene" data-scene="preparation">
  <SectionTitle eyebrow="02 / PREPARAMOS TU AGENTE">Tu información se convierte en criterio.</SectionTitle>
  <div className="knowledge-stack">{[
    ['knowledge','Conocimiento','Servicios, precios y preguntas frecuentes.'],
    ['voice','Tu manera de atender','Respuestas claras, cercanas y útiles.'],
    ['limits','Límites claros','Tu equipo confirma las citas.'],
  ].map(([id,title,detail],i)=><div className="knowledge-card" data-knowledge={id} key={id}><span className="knowledge-number">0{i+1}</span><div><strong>{title}</strong><p>{detail}</p></div><span className="knowledge-check"><Tick/></span></div>)}</div>
  <svg className="knowledge-links" viewBox="0 0 1920 1080"><path data-link d="M810 430 C930 430 950 590 1100 590"/><path data-link d="M810 590 H1100"/><path data-link d="M810 750 C930 750 950 590 1100 590"/></svg>
  {[0,1,2].map(i=><div className="knowledge-particle" data-particle key={i}/>)}
  <div className="agent-blueprint product-window" data-agent-blueprint><div className="blueprint-header"><span>ANA HURTADO BIENESTAR</span><span className="blueprint-light"/></div><div className="agent-logo" data-agent-logo><MayoraLogo unit={68}/></div><h2>Tu agente comercial</h2><p>Conoce tu negocio.<br/>Atiende con tu criterio.</p><div className="agent-ready" data-agent-ready><Tick/> Listo para revisar</div><div className="agent-working" data-agent-working><span/> Preparando tu agente</div></div>
  <div className="approval" data-approval><span className="approval-avatar">A</span><div><strong>Aprobado por Ana</strong><span>Tu negocio. Tus reglas.</span></div><span className="approval-tick"><Tick/></span></div>
</section>;}
function ActivationScene(){return <section className="scene" data-scene="activation">
  <SectionTitle eyebrow="03 / LO PONEMOS A TRABAJAR">Tu agente. En tu WhatsApp.</SectionTitle>
  <div className="connection-node agent-node" data-agent-node><div className="connection-circle"><MayoraLogo unit={65}/></div><strong>Tu agente Mayora</strong><span>Configurado para Ana</span></div>
  <svg className="connection-wire" viewBox="0 0 1920 1080"><path className="wire-track" d="M710 525H1210"/><path data-wire d="M710 525H1210"/></svg>
  <div className="connection-signal" data-connection-signal/>
  <div className="connection-node whatsapp-node" data-whatsapp-node><div className="connection-circle"><WhatsAppMark/></div><strong>WhatsApp Business</strong><span>El número de tu negocio</span></div>
  <div className="connection-status" data-connecting>Conectando tu negocio<span>•••</span></div>
  <div className="connection-status connected" data-connected><span className="live-dot"/> Conexión verificada. Agente activo.</div>
</section>;}
function ConversationScene(){return <section className="scene" data-scene="conversation">
  <div className="conversation-caption" data-conversation-caption><div className="eyebrow">DOMINGO · 9:07 P. M.</div><h2>Tu negocio sigue atendiendo.</h2></div>
  <div className="customer-phone product-window" data-phone><div className="phone-header"><div className="business-avatar">A</div><div><strong>Ana Hurtado Bienestar</strong><span><span className="live-dot"/> Asistente en línea</span></div><WhatsAppMark/></div>
    <div className="phone-thread">{SHORT_MESSAGES.map(m=><DemoMessage key={m.id} id={m.id} who={m.who} time={m.time} compact>{m.text}</DemoMessage>)}<div className="phone-typing" data-phone-typing>{[0,1,2].map(i=><span data-typing-dot key={i}/>)}</div></div>
    <div className="phone-input"><span>Mensaje</span><span>＋</span></div>
  </div>
  <div className="conversation-aside" data-conversation-aside><div className="eyebrow">ASÍ SE VE PARA TU CLIENTE</div><h2>Pregunta.<br/>Respuesta.<br/><span>Oportunidad.</span></h2><p>Con tu información.<br/>Con tu forma de atender.</p></div>
</section>;}
function Opportunity(){return <div className="opportunity" data-opportunity>
  <div className="team-notification" data-team-notification><span className="team-notification-icon"><Tick/></span><div><strong>Nueva solicitud para tu equipo</strong><span>Mayora recogió la información.</span></div></div>
  <div className="opportunity-card product-window" data-opportunity-card><div className="opportunity-heading"><span className="eyebrow">SOLICITUD DE CITA</span><span className="pending">Por confirmar</span></div><h2>Laura</h2><div className="opportunity-detail" data-ticket-field><span>Servicio</span><strong>Limpieza facial</strong></div><div className="opportunity-detail" data-ticket-field><span>Preferencia</span><strong>Jueves · por la tarde</strong></div><div className="ticket-footer" data-ticket-field><Tick size={22}/><span>Tu equipo confirma la disponibilidad.</span></div></div>
</div>;}
function OutcomeScene(){return <section className="scene" data-scene="outcome"><div className="outcome-copy"><div className="eyebrow" data-outcome-line>ATENDER ES SOLO EL COMIENZO</div><h1><span data-outcome-line>Una conversación.</span><br/><span data-outcome-line>Una oportunidad.</span></h1><div className="outcome-check" data-outcome-check><Tick size={30}/><span>Tu cliente recibe respuesta.</span></div><div className="outcome-check" data-outcome-check><Tick size={30}/><span>Tu equipo recibe la solicitud.</span></div></div></section>;}
Object.assign(window,{FILM_CHAPTERS,SHORT_MESSAGES,DemoMessage,DiscoveryScene,PreparationScene,ActivationScene,ConversationScene,Opportunity,OutcomeScene});
