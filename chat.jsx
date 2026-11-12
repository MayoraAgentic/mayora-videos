// chat.jsx — chat UI for the Mayora demo. Premium, minimal, brand-forward.
// Bubbles live in the scrolling "world" column. Each takes an `appear` time so
// it animates in as the camera reaches it.
//
// Column is 760px wide, centered at world-x = 960 (so left edge = 580).

const COL_W = 760;
const INK = '#1A1B12';
const MUTE = '#A7A79B';
const MAYORA_BG = '#F1F1EA';
const USER_BG = OLIVE;

// read-receipt double check
function CheckAll({ color = '#8FA31E', size = 17 }) {
  return (
    <svg width={size} height={size * 0.55} viewBox="0 0 18 10" fill="none" style={{ display: 'block' }}>
      <path d="M1 5.2 L4.2 8.4 L10.4 1.6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 8.2 L7.6 8.8 L13.8 2" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Avatar({ who = 'user' }) {
  if (who === 'mayora') {
    return (
      <div style={{
        width: 52, height: 52, borderRadius: '50%', background: OLIVE,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <MiniMark size={30} color="#FAFAF7" />
      </div>
    );
  }
  return (
    <div style={{
      width: 52, height: 52, borderRadius: '50%', flexShrink: 0, overflow: 'hidden',
      background: 'linear-gradient(150deg, #ECECE4, #D5D5CA)',
      boxShadow: 'inset 0 0 0 1px rgba(39,43,0,0.07)',
    }}>
      <svg width="52" height="52" viewBox="0 0 52 52" style={{ display: 'block' }}>
        <circle cx="26" cy="21" r="7.8" fill="#9C9C8D" />
        <path d="M12.5 43.5 C12.5 34.5 18.5 31 26 31 C33.5 31 39.5 34.5 39.5 43.5 Z" fill="#9C9C8D" />
      </svg>
    </div>
  );
}

function Bubble({ who, children, time10, appear = 0, sub = null, maxW = 470, business = false }) {
  const isUser = who === 'user';
  return (
    <div data-bubble style={{
      display: 'flex', flexDirection: 'row', gap: 16, marginBottom: 26,
      width: COL_W,
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      alignItems: 'flex-end',
      transformOrigin: isUser ? 'bottom right' : 'bottom left',
      willChange: 'transform, opacity',
    }}>
      {!isUser && <Avatar who="mayora" />}
      <div style={{
        maxWidth: maxW,
        background: isUser ? USER_BG : MAYORA_BG,
        color: isUser ? '#F4F4EC' : INK,
        borderRadius: 22,
        borderBottomRightRadius: isUser ? 6 : 22,
        borderBottomLeftRadius: isUser ? 22 : 6,
        padding: '15px 19px 11px',
        boxShadow: isUser ? '0 8px 24px rgba(39,43,0,0.16)' : '0 8px 24px rgba(20,23,0,0.05)',
      }}>
        {!isUser && (
          <div style={{
            fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em',
            color: OLIVE, marginBottom: 6,
          }}>{business ? 'Ana Hurtado Bienestar' : 'Mayora'}</div>
        )}
        <div style={{
          fontSize: 20.5, lineHeight: 1.42, letterSpacing: '-0.011em',
          whiteSpace: 'pre-wrap', fontWeight: 420,
        }}>{children}</div>
        {sub}
        <div style={{
          display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6,
          marginTop: 7,
          color: isUser ? 'rgba(244,244,236,0.65)' : MUTE,
          fontSize: 13.5, fontVariantNumeric: 'tabular-nums',
        }}>
          <span>{time10}</span>
          {isUser && <CheckAll color="#C7D27A" />}
        </div>
      </div>
      {isUser && <Avatar who="user" />}
    </div>
  );
}

// Typing is an overlay anchored to its upcoming message, never a layout spacer.
function Typing({appear=0,until=0}) {
 return <div data-typing data-appear={appear} data-until={until} style={{position:'absolute',left:0,top:-76,width:COL_W,display:'flex',gap:16,alignItems:'flex-end',pointerEvents:'none'}}>
  <Avatar who="mayora"/>
  <div style={{background:MAYORA_BG,borderRadius:22,borderBottomLeftRadius:6,padding:'17px 20px',display:'flex',gap:7,alignItems:'center'}}>
    {[0,1,2].map(i=><div data-typing-dot key={i} style={{width:9,height:9,borderRadius:'50%',background:MUTE}}/>)}
  </div>
 </div>;
}
function Divider({word,appear=0}) {
 return <div data-divider style={{width:COL_W,display:'flex',alignItems:'center',gap:22,margin:'14px 0 30px'}}>
  <div data-divider-line style={{height:1,flex:'0 0 56px',background:OLIVE,opacity:.35,transformOrigin:'left'}}/>
  <span data-divider-word style={{fontSize:30,fontWeight:600,letterSpacing:'-0.02em',color:OLIVE}}>{word}</span>
  <div data-divider-line style={{height:1,flex:1,background:OLIVE,opacity:.18,transformOrigin:'left'}}/>
 </div>;
}
Object.assign(window,{COL_W,INK,MUTE,CheckAll,Avatar,Bubble,Typing,Divider});
