import React, { useState, useRef } from "react";
import {
  Waves, Fish, Droplets, Globe2, AlertTriangle, Compass,
  ChevronLeft, ChevronRight, Menu, X, Check, RotateCcw, Sparkles,
  ShieldCheck, Recycle, Sun, Ship, Microscope, BookOpen, Leaf,
  Calculator, Clock
} from "lucide-react";

const CHAPTERS = [
  { id:"cover", label:"Sampul",                    short:"—" },
  { id:"bab1",  label:"Laut Ada di Hidupmu",        short:"1" },
  { id:"bab2",  label:"Mengenal Wilayah Laut",      short:"2" },
  { id:"bab3",  label:"Kekayaan Laut Indonesia",    short:"3" },
  { id:"bab4",  label:"Masa Depan Kemaritiman",     short:"4" },
  { id:"bab5",  label:"Laut Kita dalam Ancaman",    short:"5" },
  { id:"bab6",  label:"Apa yang Bisa Kita Lakukan", short:"6" },
  { id:"eval",  label:"Evaluasi Pemahaman",         short:"E" },
  { id:"info",  label:"Tim Penulis",                short:"T" },
];

const DEPTH_BG = [
  "linear-gradient(180deg,#C8E8F0 0%,#A8D4E0 100%)",
  "linear-gradient(180deg,#BFE0E8 0%,#8FC6D6 100%)",
  "linear-gradient(180deg,#8FC6D6 0%,#5FA8C4 100%)",
  "linear-gradient(180deg,#5FA8C4 0%,#3D87AE 100%)",
  "linear-gradient(180deg,#3D87AE 0%,#2A6B95 100%)",
  "linear-gradient(180deg,#2A6B95 0%,#1B4E73 100%)",
  "linear-gradient(180deg,#1B4E73 0%,#123A58 100%)",
  "linear-gradient(180deg,#123A58 0%,#0B2740 100%)",
  "linear-gradient(180deg,#0B2740 0%,#071C2E 100%)",
];

const INK   = "#0B2D4D";
const SAND  = "#F4ECDA";
const CORAL = "#E8A33D";
const TEAL  = "#2A8C82";

function useStoredState<T>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const loadedRef = useRef(false);
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await (window as any).storage?.get(key, false);
        if (!cancelled && res?.value != null) setValue(JSON.parse(res.value));
      } catch {}
      finally { if (!cancelled) { setLoaded(true); loadedRef.current = true; } }
    })();
    return () => { cancelled = true; };
  }, [key]);
  React.useEffect(() => {
    if (!loadedRef.current) return;
    (window as any).storage?.set(key, JSON.stringify(value), false).catch(() => {});
  }, [key, value]);
  return [value, setValue, loaded];
}

/* ── CW DATA ── */
const CW_ROWS = 12, CW_COLS = 15;
const CW_WORDS = [
  { num:2,  dir:"H", row:1,  col:0,  word:"PASANG",   clue:"Naiknya permukaan air laut yang bisa dimanfaatkan jadi energi" },
  { num:4,  dir:"H", row:3,  col:0,  word:"TELUK",    clue:"Bagian laut yang menjorok ke daratan" },
  { num:5,  dir:"H", row:5,  col:0,  word:"ARLINDO",  clue:"Arus Lintas Indonesia dari Pasifik ke Hindia (singkatan)" },
  { num:8,  dir:"H", row:6,  col:8,  word:"SELAT",    clue:"Laut sempit di antara dua pulau" },
  { num:9,  dir:"H", row:7,  col:2,  word:"TERUMBU",  clue:"Karang yang menjadi rumah bagi puluhan ribu spesies laut" },
  { num:10, dir:"H", row:8,  col:10, word:"BIRU",     clue:"Warna ekonomi laut yang berkelanjutan: ekonomi ..." },
  { num:11, dir:"H", row:9,  col:2,  word:"NELAYAN",  clue:"Sebutan untuk orang yang mencari ikan di laut" },
  { num:13, dir:"H", row:11, col:7,  word:"MANGROVE", clue:"Ekosistem pesisir terluas di Indonesia, 3,49 juta hektare" },
  { num:1,  dir:"V", row:0,  col:3,  word:"NATUNA",   clue:"Wilayah laut Indonesia yang disengketakan via Nine-Dash Line" },
  { num:3,  dir:"V", row:1,  col:7,  word:"LAMUN",    clue:"Padang tumbuhan laut penyerap karbon biru" },
  { num:6,  dir:"V", row:5,  col:8,  word:"DJUANDA",  clue:"Nama deklarasi 1957 yang menyatukan perairan Indonesia" },
  { num:7,  dir:"V", row:5,  col:11, word:"PESISIR",  clue:"Wilayah peralihan antara daratan dan lautan" },
  { num:12, dir:"V", row:9,  col:14, word:"ZEE",      clue:"Zona laut 200 mil tempat negara berhak mengelola SDA (singkatan)" },
];
function buildCwSolution() {
  const grid: (string|null)[][] = Array.from({length:CW_ROWS},()=>Array(CW_COLS).fill(null));
  CW_WORDS.forEach(({row,col,dir,word})=>{
    for(let i=0;i<word.length;i++){
      const r=dir==="V"?row+i:row, c=dir==="H"?col+i:col;
      grid[r][c]=word[i];
    }
  });
  return grid;
}
const CW_SOLUTION = buildCwSolution();
function buildCwNumbers() {
  const map: Record<string,number> = {};
  CW_WORDS.forEach(({row,col,num})=>{map[`${row}-${col}`]=num;});
  return map;
}
const CW_NUMBERS = buildCwNumbers();

/* ── UI PRIMITIVES ── */
function GlassCard({children,style}:{children:React.ReactNode;style?:React.CSSProperties}) {
  return <div style={{background:"rgba(255,255,255,0.14)",backdropFilter:"blur(10px)",border:"1px solid rgba(255,255,255,0.25)",borderRadius:18,padding:"20px 22px",...style}}>{children}</div>;
}
function StatPill({value,label}:{value:string;label:string}) {
  return <div style={{background:"rgba(255,255,255,0.92)",borderRadius:14,padding:"14px 18px",minWidth:110,textAlign:"center",boxShadow:"0 4px 14px rgba(0,0,0,0.12)"}}>
    <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:22,color:INK}}>{value}</div>
    <div style={{fontSize:11,color:"#4a6378",marginTop:2,lineHeight:1.3}}>{label}</div>
  </div>;
}
function SH({children}:{children:React.ReactNode}) {
  return <h3 style={{fontFamily:"'Fraunces',serif",fontWeight:600,fontSize:19,color:SAND,margin:"30px 0 12px",display:"flex",alignItems:"center",gap:8}}>{children}</h3>;
}
function Photo({src,alt,cap}:{src:string;alt:string;cap:string}) {
  return <div style={{marginBottom:20}}>
    <img src={src} alt={alt} style={{width:"100%",borderRadius:16,objectFit:"cover",height:200,display:"block"}}/>
    <p style={{margin:"6px 0 0",fontFamily:"Inter,sans-serif",fontSize:11,color:"rgba(244,236,218,0.6)",fontStyle:"italic",textAlign:"center"}}>{cap}</p>
  </div>;
}
function PhotoWithSource({src,alt,cap,source,sourceUrl}:{src:string;alt:string;cap:string;source:string;sourceUrl:string}) {
  return <div style={{marginBottom:20}}>
    <img src={src} alt={alt} style={{width:"100%",borderRadius:16,objectFit:"cover",height:220,display:"block"}}/>
    <p style={{margin:"6px 0 0",fontFamily:"Inter,sans-serif",fontSize:11,color:"rgba(244,236,218,0.7)",fontStyle:"italic",textAlign:"center",lineHeight:1.5}}>{cap}</p>
    <p style={{margin:"3px 0 0",fontFamily:"Inter,sans-serif",fontSize:10,color:"rgba(244,236,218,0.45)",textAlign:"center"}}>Sumber: <a href={sourceUrl} target="_blank" rel="noopener noreferrer" style={{color:"rgba(232,163,61,0.7)",textDecoration:"none"}}>{source}</a></p>
  </div>;
}
const navBtn:React.CSSProperties={background:"none",border:"none",color:SAND,fontFamily:"Inter,sans-serif",fontWeight:600,fontSize:13,display:"flex",alignItems:"center",gap:6,cursor:"pointer"};
function sBtn(bg:string,col:string):React.CSSProperties{return{background:bg,color:col,border:"none",borderRadius:999,padding:"8px 14px",fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:12,cursor:"pointer",display:"flex",alignItems:"center",gap:6};}

/* ── SHELL ── */
function Shell({n,title,children,label}:{n:number|string;title:string;children:React.ReactNode;label?:string}) {
  return <div style={{padding:"40px 24px 60px",maxWidth:860,margin:"0 auto"}}>
    <div style={{display:"inline-flex",alignItems:"center",gap:10,marginBottom:18}}>
      <span style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:14,background:INK,color:SAND,borderRadius:999,padding:"6px 16px",letterSpacing:"0.08em"}}>{label??`BAB ${n}`}</span>
      <span style={{height:1,width:28,background:"rgba(255,255,255,0.5)"}}/>
    </div>
    <h2 style={{fontFamily:"'Fraunces',serif",fontWeight:600,fontSize:"clamp(26px,5vw,42px)",color:SAND,lineHeight:1.15,margin:"0 0 28px"}}>{title}</h2>
    {children}
  </div>;
}

/* ── COVER ── */
function Cover({goTo}:{goTo:(i:number)=>void}) {
  return <div style={{minHeight:"100%",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",padding:"48px 24px 60px",textAlign:"center"}}>
    <p style={{fontFamily:"Inter,sans-serif",fontSize:12,letterSpacing:"0.28em",color:INK,fontWeight:700,marginBottom:14,textTransform:"uppercase",background:"rgba(11,45,77,0.1)",borderRadius:999,padding:"4px 16px"}}>Buku Saku Geografi Maritim</p>
    <h1 style={{fontFamily:"'Fraunces',serif",fontWeight:600,fontSize:"clamp(34px,7vw,60px)",color:INK,lineHeight:1.08,margin:"0 0 12px",maxWidth:640}}>Laut Kita,<br/><span style={{fontStyle:"italic",color:"#1A5276"}}>Masa Depan</span> Kita</h1>
    <p style={{fontFamily:"Inter,sans-serif",color:"rgba(11,45,77,0.8)",fontWeight:500,maxWidth:440,marginTop:4,fontSize:14,lineHeight:1.6,marginBottom:20}}>Mengenal kekayaan laut Indonesia dan peran kita sebagai generasi penjaga samudra.</p>
    <div style={{width:"100%",maxWidth:520,borderRadius:20,overflow:"hidden",marginBottom:24,boxShadow:"0 12px 40px rgba(11,45,77,0.25)"}}>
      <img src="/fish2.jpeg" alt="Ikan badut di terumbu karang Indonesia" style={{width:"100%",height:220,objectFit:"cover",display:"block"}}/>
    </div>
    <div style={{display:"flex",gap:16,marginBottom:28,flexWrap:"wrap",justifyContent:"center"}}>
      <StatPill value="17.504" label="Pulau di Indonesia"/>
      <StatPill value="6,4 jt km²" label="Luas wilayah laut"/>
      <StatPill value="3 : 1" label="Rasio laut : daratan"/>
    </div>
    <button onClick={()=>goTo(1)} style={{background:CORAL,color:INK,border:"none",borderRadius:999,padding:"14px 36px",fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:15,cursor:"pointer",display:"flex",alignItems:"center",gap:8,boxShadow:"0 8px 24px rgba(232,163,61,0.35)"}}>
      Mulai Membaca <ChevronRight size={18}/>
    </button>
    <p style={{fontFamily:"Inter,sans-serif",fontSize:11,color:"rgba(11,45,77,0.5)",marginTop:20}}>Pendidikan Geografi, FISH UNJ · 2026</p>
  </div>;
}

/* ── BAB 1 ── */
const B1 = [
  {icon:Fish,       t:"Ikan di Meja Makanmu",   b:"Lebih dari 60% protein hewani masyarakat Indonesia dari ikan laut — tuna, udang, dan cumi."},
  {icon:Droplets,   t:"Garam di Dapurmu",        b:"Garam berasal dari penguapan air laut. Indonesia masih mengimpor garam meski punya pantai terluas."},
  {icon:Sun,        t:"Energi yang Kamu Pakai",  b:"Sekitar 40% minyak dan gas Indonesia dihasilkan dari pengeboran lepas pantai."},
  {icon:Globe2,     t:"Iklim yang Kamu Rasakan", b:"Laut menyerap 93% panas berlebih dan menghasilkan 50% oksigen yang kita hirup tiap hari."},
  {icon:Ship,       t:"Sarana Penghubung",        b:"Laut menghubungkan antarpulau dan benua — urat nadi distribusi barang nasional."},
  {icon:Waves,      t:"Liburanmu di Pantai",     b:"Raja Ampat, Bunaken, Komodo, Wakatobi menarik jutaan wisatawan dari seluruh dunia."},
];
function Bab1(){return<Shell n={1} title="Laut Ada di Hidupmu">
  <div style={{background:"rgba(11,45,77,0.55)",borderLeft:`4px solid ${CORAL}`,borderRadius:"0 14px 14px 0",padding:"16px 20px",marginBottom:24}}>
    <p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:15,lineHeight:1.7,color:SAND,fontStyle:"italic"}}>Tanpa kita sadari, laut selalu menjadi bagian dari kehidupan sehari-hari kita. Laut bukan hanya hamparan air — ia adalah sumber kehidupan yang paling dekat dengan manusia.</p>
  </div>
  <div style={{display:"flex",gap:14,flexWrap:"wrap",marginBottom:24}}>
    <StatPill value="17.504" label="Pulau di Indonesia"/>
    <StatPill value="5,8 jt km²" label="Luas laut"/>
    <StatPill value="3 : 1" label="Rasio laut : daratan"/>
  </div>
  <Photo src="/fish1.jpeg" alt="Ikan badut dan anemone laut Indonesia" cap="Ikan badut (Amphiprioninae) — spesies khas ekosistem terumbu karang Indonesia"/>
  <SH><Fish size={18}/> Laut dalam keseharianmu</SH>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
    {B1.map((f,i)=><div key={i} style={{background:"rgba(11,45,77,0.45)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:14,padding:"16px 18px"}}>
      <f.icon size={20} color={CORAL} style={{marginBottom:8}}/>
      <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:14,color:SAND,marginBottom:6}}>{f.t}</div>
      <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.9)",lineHeight:1.6}}>{f.b}</div>
    </div>)}
  </div>
</Shell>;}

/* ── BAB 2 ── */
const B2Z = [
  {t:"Laut Teritorial",        b:"12 mil dari garis dasar. Negara berdaulat penuh, kapal asing punya hak lintas damai."},
  {t:"Zona Tambahan",          b:"24 mil dari garis dasar. Negara berwenang mencegah pelanggaran keimigrasian dan bea cukai."},
  {t:"Landas Kontinen",        b:"Dasar laut kelanjutan daratan, bisa mencapai 350 mil sesuai UNCLOS 1982."},
  {t:"Perairan Kepulauan",     b:"Perairan di antara pulau-pulau — juga disebut perairan nusantara."},
  {t:"Perairan Pedalaman",     b:"Perairan di sisi daratan dari garis dasar: teluk, muara, pelabuhan."},
  {t:"Zona Ekonomi Eksklusif", b:"200 mil dari garis dasar. Negara punya hak eksklusif eksplorasi dan pengelolaan SDA."},
];
function Bab2(){const[a,sA]=useState(0);return<Shell n={2} title="Mengenal Wilayah Laut Indonesia">
  <GlassCard style={{marginBottom:24}}><p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:15,lineHeight:1.7,color:SAND}}>Berdasarkan UNCLOS 1982 yang diratifikasi Indonesia melalui UU No. 17 Tahun 1985, wilayah perairan Indonesia dibagi menjadi enam jenis. Sentuh kartu untuk penjelasannya.</p></GlassCard>
  <Photo src="/fish2.jpeg" alt="Terumbu karang dan biota laut Indonesia" cap="Keanekaragaman hayati laut Indonesia — jantung Coral Triangle dunia"/>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:10,marginBottom:18}}>
    {B2Z.map((z,i)=><button key={i} onClick={()=>sA(i)} style={{cursor:"pointer",textAlign:"left",background:a===i?CORAL:"rgba(255,255,255,0.12)",color:a===i?INK:SAND,border:"none",borderRadius:12,padding:"12px 14px",fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,transition:"all 0.2s"}}>{z.t}</button>)}
  </div>
  <GlassCard style={{marginBottom:28}}>
    <h4 style={{fontFamily:"'Fraunces',serif",color:CORAL,margin:"0 0 8px",fontSize:18}}>{B2Z[a].t}</h4>
    <p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:14,lineHeight:1.7,color:SAND}}>{B2Z[a].b}</p>
  </GlassCard>
  <SH><Compass size={18}/> Klasifikasi berdasarkan kedalaman</SH>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12}}>
    {[{t:"Zona Litoral",d:"0 meter — tergenang saat pasang, kering saat surut."},{t:"Zona Neritik",d:"0–200 meter — masih mendapat cahaya, kaya ikan dan tumbuhan."},{t:"Zona Bathyal",d:"200–1.000 meter — cahaya berkurang, sedikit tumbuhan."},{t:"Zona Abyssal",d:">1.000 meter — sangat gelap, hewan berpendar sendiri."}].map((z,i)=><div key={i} style={{background:"rgba(255,255,255,0.10)",borderRadius:12,padding:"14px 16px",border:"1px solid rgba(255,255,255,0.18)"}}>
      <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,color:CORAL}}>{z.t}</div>
      <div style={{fontFamily:"Inter,sans-serif",fontSize:12.5,color:"rgba(244,236,218,0.85)",marginTop:4,lineHeight:1.5}}>{z.d}</div>
    </div>)}
  </div>
</Shell>;}

/* ── BAB 3 ── */
function Bab3(){return<Shell n={3} title="Kekayaan Laut Indonesia">
  <GlassCard style={{marginBottom:24}}><p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:15,lineHeight:1.7,color:SAND}}>Laut Indonesia ibarat "brankas raksasa" — menyimpan kekayaan alam luar biasa dari ikan, minyak dan gas, hingga ekosistem pesisir penting bagi dunia.</p></GlassCard>
  <Photo src="/fish1.jpeg" alt="Ikan badut dan anemon laut" cap="75% spesies karang dunia ada di Indonesia — jantung Coral Triangle"/>
  <div style={{display:"flex",gap:14,flexWrap:"wrap",marginBottom:24}}>
    <StatPill value="12,5 jt ton" label="Potensi ikan/tahun"/>
    <StatPill value="75%" label="Spesies karang dunia"/>
    <StatPill value="3,49 jt ha" label="Mangrove terluas"/>
  </div>
  <SH>4 sektor kekayaan laut</SH>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:14}}>
    {[{t:"Keanekaragaman Hayati",d:"~3.000 spesies ikan, 600 spesies rumput laut, pusat Coral Triangle.",i:"🐠"},{t:"Ekosistem Pesisir",d:"Mangrove 3,49 juta ha (21% total dunia) dan padang lamun 2.935 km².",i:"🌱"},{t:"Energi Terbarukan",d:"Potensi 288 GW dari arus pasang surut, gelombang, dan angin.",i:"⚡"},{t:"Sumber Daya Non-hayati",d:"Minyak, gas bumi, logam dasar, bioteknologi, dan kabel bawah laut.",i:"💎"}].map((s,i)=><GlassCard key={i}>
      <div style={{fontSize:24,marginBottom:8}}>{s.i}</div>
      <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:14,color:CORAL,marginBottom:6}}>{s.t}</div>
      <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.88)",lineHeight:1.6}}>{s.d}</div>
    </GlassCard>)}
  </div>
  <GlassCard style={{marginTop:24,background:"rgba(232,163,61,0.12)",border:`1px solid rgba(232,163,61,0.3)`}}>
    <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,color:CORAL,marginBottom:6}}>Potensi Blue Economy</div>
    <p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:14,lineHeight:1.7,color:SAND}}>Jika dikelola optimal, ekonomi kelautan Indonesia bisa menyumbang <strong style={{color:CORAL}}>US$ 1,338 triliun/tahun</strong> — setara 11× APBN 2023. Namun baru ~30% terealisasi.</p>
  </GlassCard>
</Shell>;}

/* ── BAB 4 ── */
function Bab4(){return<Shell n={4} title="Masa Depan Kemaritiman Indonesia">
  <GlassCard style={{marginBottom:24}}><p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:15,lineHeight:1.7,color:SAND}}>Sebagai negara kepulauan terbesar, Indonesia memiliki sumber daya laut melimpah. Pemanfaatannya perlu dilakukan secara bijak — inilah konsep <em style={{color:CORAL}}>Blue Economy</em>.</p></GlassCard>
  <Photo src="/fish2.jpeg" alt="Ekosistem laut sehat Indonesia" cap="Ekosistem laut yang sehat adalah fondasi blue economy Indonesia"/>
  <SH><Recycle size={18}/> 5 prinsip Blue Economy</SH>
  <div style={{display:"grid",gap:10,marginBottom:28}}>
    {[["Efisiensi Sumber Daya","Pemanfaatan optimal tanpa eksploitasi berlebih."],["Meminimalkan Limbah","Inovasi daur ulang dalam perikanan dan budidaya."],["Nilai Tambah Ganda","Produktivitas tinggi yang memberdayakan masyarakat."],["Keterlibatan Masyarakat","Pembangunan kelautan yang berkeadilan bagi pesisir."],["Inovasi dan Adaptasi","Teknologi untuk meningkatkan manfaat dan menjaga lingkungan."]].map(([t,d],i)=><div key={i} style={{display:"flex",gap:12,alignItems:"flex-start",background:"rgba(255,255,255,0.10)",borderRadius:12,padding:"12px 16px"}}>
      <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,color:CORAL,fontSize:14,minWidth:24}}>{String(i+1).padStart(2,"0")}</div>
      <div><div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13.5,color:SAND}}>{t}</div><div style={{fontFamily:"Inter,sans-serif",fontSize:12.5,color:"rgba(244,236,218,0.8)",marginTop:2,lineHeight:1.5}}>{d}</div></div>
    </div>)}
  </div>
  <SH><Microscope size={18}/> 4 jenis energi laut terbarukan</SH>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12,marginBottom:24}}>
    {[["Energi Arus Laut","Turbin bawah air di selat sempit seperti Selat Lombok & Alas."],["Energi Gelombang","Gerakan naik-turun ombak menghasilkan listrik di pantai selatan Jawa."],["Energi Pasang Surut","Perubahan ketinggian air laut menggerakkan turbin."],["Energi Panas Laut","Beda suhu permukaan-dalam di perairan Sulawesi, Maluku, NTT."]].map(([t,d],i)=><GlassCard key={i}>
      <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:14,color:CORAL,marginBottom:6}}>{t}</div>
      <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.88)",lineHeight:1.6}}>{d}</div>
    </GlassCard>)}
  </div>
  <GlassCard style={{background:"rgba(232,163,61,0.10)",border:`1px solid rgba(232,163,61,0.3)`}}>
    <p style={{margin:0,fontFamily:"'Fraunces',serif",fontStyle:"italic",fontSize:16,color:SAND,lineHeight:1.6}}>"Laut Indonesia bukan hanya warisan dari generasi sebelumnya, tetapi juga masa depan yang harus dijaga dan dikembangkan oleh generasi muda hari ini."</p>
  </GlassCard>
</Shell>;}

/* ── BAB 5 ── */
function Bab5(){return<Shell n={5} title="Laut Kita dalam Ancaman">
  <GlassCard style={{marginBottom:24}}><p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:15,lineHeight:1.7,color:SAND}}>Indonesia memiliki salah satu wilayah laut terkaya di dunia. Namun berbagai aktivitas manusia dan perubahan lingkungan menyebabkan ancaman yang semakin serius terhadap ekosistem laut.</p></GlassCard>
  <Photo src="/fish1.jpeg" alt="Terumbu karang yang terancam" cap="Lebih dari 50% terumbu karang Indonesia dalam kondisi rusak akibat perubahan iklim"/>
  <SH><AlertTriangle size={18} color={CORAL}/> 5 ancaman utama</SH>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14,marginBottom:28}}>
    {[{t:"Pencemaran Sampah Plastik",d:"620.000 ton plastik/tahun dari Indonesia berakhir di laut — terbesar ke-2 di dunia setelah China.",i:"♻️"},{t:"Illegal Fishing & Overfishing",d:"Kerugian negara Rp 30 triliun/tahun akibat kapal asing mencuri ikan di ZEE Indonesia.",i:"🚫"},{t:"Kerusakan Mangrove & Lamun",d:"Alih fungsi lahan mengurangi ekosistem penyangga pesisir yang vital.",i:"🌿"},{t:"Perubahan Iklim",d:"Kenaikan suhu laut menyebabkan coral bleaching — >50% terumbu karang rusak.",i:"🌡️"},{t:"Kerusakan Terumbu Karang",d:"Alat tangkap destruktif, jangkar kapal, dan suhu laut naik merusak habitat ikan.",i:"🪸"}].map((item,i)=><div key={i} style={{background:"rgba(11,39,64,0.35)",border:"1px solid rgba(232,163,61,0.3)",borderRadius:14,padding:"16px 18px"}}>
      <div style={{fontSize:20,marginBottom:8}}>{item.i}</div>
      <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13.5,color:CORAL,marginBottom:6}}>{item.t}</div>
      <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.85)",lineHeight:1.6}}>{item.d}</div>
    </div>)}
  </div>
  <SH>Kasus nyata di Indonesia</SH>
  <div style={{display:"grid",gap:20,marginBottom:28}}>
    <div style={{background:"rgba(255,255,255,0.06)",borderRadius:16,overflow:"hidden",border:"1px solid rgba(255,255,255,0.12)"}}>
      <PhotoWithSource
        src="https://share.google/q4qqZEnyt9O2DXvYZ"
        alt="Petugas PSDKP menghentikan kapal ikan asing di Laut Natuna Utara"
        cap="Petugas PSDKP menghentikan kapal nelayan asing FA 9586 yang melakukan illegal fishing di Laut Natuna Utara"
        source="Google Photos / Dokumentasi PSDKP"
        sourceUrl="https://share.google/q4qqZEnyt9O2DXvYZ"
      />
      <div style={{padding:"0 16px 16px"}}>
        <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,color:CORAL,marginBottom:4}}>🚫 Laut Natuna Utara — Illegal Fishing</div>
        <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.85)",lineHeight:1.6}}>Kawasan strategis yang menghadapi aktivitas kapal asing melakukan penangkapan ikan secara ilegal. Kerugian negara mencapai Rp 30 triliun/tahun akibat pencurian ikan di ZEE Indonesia.</div>
      </div>
    </div>
    <div style={{background:"rgba(255,255,255,0.06)",borderRadius:16,overflow:"hidden",border:"1px solid rgba(255,255,255,0.12)"}}>
      <PhotoWithSource
        src="https://indooceanproject.org/wp-content/uploads/2024/12/1-1080x675.jpg"
        alt="Coral bleaching di terumbu karang Raja Ampat akibat kenaikan suhu laut"
        cap="Coral bleaching massif terjadi di terumbu karang Indonesia — karang memutih akibat suhu laut yang meningkat"
        source="Indo Ocean Project"
        sourceUrl="https://indooceanproject.org"
      />
      <div style={{padding:"0 16px 16px"}}>
        <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,color:CORAL,marginBottom:4}}>🌡️ Raja Ampat & Wakatobi — Coral Bleaching</div>
        <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.85)",lineHeight:1.6}}>Peningkatan suhu laut menyebabkan coral bleaching pada kawasan terumbu karang terkaya Indonesia. Lebih dari 50% terumbu karang dalam kondisi rusak atau terancam.</div>
      </div>
    </div>
    <div style={{background:"rgba(255,255,255,0.06)",borderRadius:16,overflow:"hidden",border:"1px solid rgba(255,255,255,0.12)"}}>
      <PhotoWithSource
        src="https://share.google/RwiP4irVkeghizEgu"
        alt="Sampah plastik menumpuk di pesisir Teluk Jakarta"
        cap="Sampah plastik yang mencemari kawasan pesisir — 620.000 ton plastik dari Indonesia berakhir di laut setiap tahunnya"
        source="Google Photos / Dokumentasi Lapangan"
        sourceUrl="https://share.google/RwiP4irVkeghizEgu"
      />
      <div style={{padding:"0 16px 16px"}}>
        <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,color:CORAL,marginBottom:4}}>♻️ Teluk Jakarta — Pencemaran Sampah</div>
        <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.85)",lineHeight:1.6}}>Saat musim hujan, volume sampah dari sungai Jabodetabek meningkat drastis dan mengganggu ekosistem pesisir. Indonesia adalah penyumbang sampah plastik laut terbesar ke-2 di dunia.</div>
      </div>
    </div>
  </div>
  <GlassCard style={{background:"rgba(232,163,61,0.10)",border:`1px solid rgba(232,163,61,0.3)`}}>
    <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,color:CORAL,marginBottom:8}}>Renungkan</div>
    <p style={{margin:0,fontFamily:"Inter,sans-serif",fontStyle:"italic",fontSize:14,color:SAND,lineHeight:1.7}}>Jika laut menyediakan makanan, energi, dan berbagai kebutuhan hidup manusia, apa yang akan terjadi jika laut terus mengalami kerusakan?</p>
  </GlassCard>
</Shell>;}

/* ── BAB 6 ── */
function Bab6(){return<Shell n={6} title="Apa yang Bisa Kita Lakukan?">
  <div style={{background:"rgba(11,45,77,0.55)",borderLeft:`4px solid ${TEAL}`,borderRadius:"0 14px 14px 0",padding:"16px 20px",marginBottom:24}}>
    <p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:15,lineHeight:1.7,color:SAND}}>Menjaga laut bukan hanya tugas pemerintah, tetapi juga tugas kita bersama. Yuk, mulai dari langkah kecil yang bisa kamu lakukan hari ini!</p>
  </div>
  <Photo src="/fish2.jpeg" alt="Ekosistem laut yang perlu dijaga" cap="Laut yang sehat hari ini adalah kehidupan yang terjamin untuk generasi mendatang"/>
  <SH><ShieldCheck size={18}/> 7 langkah nyata</SH>
  <div style={{display:"grid",gap:12,marginBottom:28}}>
    {[["💧","Hemat Air","Gunakan air secukupnya. Air kotor dapat mengalir ke laut dan mencemari ekosistem."],["🧴","Kurangi Bahan Kimia","Deterjen dan pestisida bisa mencemari laut. Gunakan produk ramah lingkungan."],["♻️","Pilah dan Daur Ulang","Pisahkan sampah agar tidak berakhir di laut."],["🚫","Kurangi Plastik","Bawa tumbler dan tas kain untuk mengurangi sampah plastik."],["🚴","Kurangi Polusi Udara","Gunakan transportasi umum, bersepeda, atau berjalan kaki."],["🐢","Lindungi Hewan Laut","Jangan menangkap atau membeli hewan laut yang dilindungi."],["💡","Hemat Energi","Matikan listrik yang tidak digunakan untuk mengurangi emisi karbon."]].map(([icon,title,desc],i)=><div key={i} style={{display:"flex",alignItems:"flex-start",gap:14,background:"rgba(255,255,255,0.10)",borderRadius:12,padding:"14px 16px",border:"1px solid rgba(255,255,255,0.15)"}}>
      <div style={{fontSize:22,flexShrink:0,width:32,textAlign:"center"}}>{icon as string}</div>
      <div>
        <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13.5,color:CORAL,marginBottom:4}}>{String(i+1).padStart(2,"0")}. {title as string}</div>
        <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.88)",lineHeight:1.6}}>{desc as string}</div>
      </div>
    </div>)}
  </div>
  <GlassCard style={{background:"rgba(232,163,61,0.12)",border:`1px solid rgba(232,163,61,0.35)`}}>
    <p style={{margin:"0 0 10px",fontFamily:"'Fraunces',serif",fontStyle:"italic",fontSize:17,color:SAND,lineHeight:1.6}}>"Generasi yang tidak mengenal lautnya adalah generasi yang mudah kehilangan lautnya."</p>
    <p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.8)"}}>Visi Poros Maritim Dunia 2014 membutuhkan generasi yang tidak hanya bangga dengan laut Indonesia, tetapi juga menjaga dan mengembangkannya.</p>
  </GlassCard>
</Shell>;}

/* ── CROSSWORD ── */
function Crossword({answers,setAnswers}:{answers:Record<string,string>;setAnswers:(fn:any)=>void}){
  const refs=useRef<Record<string,HTMLInputElement|null>>({});
  const[checked,setChecked]=useState(false);
  const handle=(r:number,c:number,val:string)=>{
    const ch=val.slice(-1).toUpperCase().replace(/[^A-Z]/g,"");
    setAnswers((p:any)=>({...p,[`${r}-${c}`]:ch}));
    if(ch){const n=refs.current[`${r}-${c+1}`];if(n&&CW_SOLUTION[r][c+1])n.focus();}
  };
  const total=CW_SOLUTION.flat().filter(Boolean).length;
  const correct=CW_WORDS.reduce((a,w)=>{let n=0;for(let i=0;i<w.word.length;i++){const r=w.dir==="V"?w.row+i:w.row,c=w.dir==="H"?w.col+i:w.col;if((answers[`${r}-${c}`]||"")===w.word[i])n++;}return a+n;},0);
  const pct=Math.round((correct/total)*100);
  return<GlassCard style={{marginBottom:28}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,flexWrap:"wrap",gap:10}}>
      <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,color:SAND,fontSize:13}}>Progres: {pct}% benar</div>
      <div style={{display:"flex",gap:8}}>
        <button onClick={()=>setChecked(true)} style={sBtn(CORAL,INK)}><Check size={14}/> Periksa</button>
        <button onClick={()=>{setAnswers({});setChecked(false);}} style={sBtn("rgba(255,255,255,0.15)",SAND)}><RotateCcw size={14}/> Ulangi</button>
      </div>
    </div>
    <div style={{width:"100%",overflowX:"auto",paddingBottom:8}}>
      <div style={{display:"grid",gridTemplateColumns:`repeat(${CW_COLS},minmax(26px,34px))`,gridTemplateRows:`repeat(${CW_ROWS},minmax(26px,34px))`,gap:2,width:"fit-content",margin:"0 auto"}}>
        {Array.from({length:CW_ROWS}).map((_,r)=>Array.from({length:CW_COLS}).map((_,c)=>{
          const sol=CW_SOLUTION[r][c];if(!sol)return<div key={`${r}-${c}`}/>;
          const key=`${r}-${c}`,num=CW_NUMBERS[key],val=answers[key]||"";
          const ok=checked&&val===sol,bad=checked&&val&&val!==sol;
          return<div key={key} style={{position:"relative"}}>
            {num&&<span style={{position:"absolute",top:1,left:2,fontSize:8,color:INK,fontWeight:700,zIndex:1,pointerEvents:"none"}}>{num}</span>}
            <input ref={el=>{refs.current[key]=el;}} value={val} maxLength={1} onChange={e=>handle(r,c,e.target.value)}
              style={{width:"100%",height:"100%",textAlign:"center",textTransform:"uppercase",fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:14,
                border:`1.5px solid ${bad?"#D9534F":ok?TEAL:"#0B2D4D"}`,borderRadius:4,
                background:ok?"rgba(42,140,130,0.25)":bad?"rgba(217,83,79,0.18)":"rgba(255,255,255,0.92)",color:INK,outline:"none"}}/>
          </div>;
        }))}
      </div>
    </div>
    {pct===100&&<div style={{marginTop:14,textAlign:"center",color:TEAL,fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",gap:6}}><Sparkles size={16}/> Semua benar — kerja bagus!</div>}
  </GlassCard>;
}
function CluesList(){
  const[tab,sT]=useState("H");
  return<GlassCard style={{marginBottom:28}}>
    <div style={{display:"flex",gap:8,marginBottom:14}}>
      {[["H","Mendatar"],["V","Menurun"]].map(([k,l])=><button key={k} onClick={()=>sT(k)} style={{...sBtn(tab===k?CORAL:"rgba(255,255,255,0.12)",tab===k?INK:SAND),padding:"8px 18px"}}>{l as string}</button>)}
    </div>
    <div style={{display:"grid",gap:10}}>
      {CW_WORDS.filter(w=>w.dir===tab).sort((a,b)=>a.num-b.num).map(w=><div key={w.num} style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.9)",lineHeight:1.5}}>
        <strong style={{color:CORAL}}>{w.num}.</strong> {w.clue} <span style={{opacity:0.6}}>({w.word.length} huruf)</span>
      </div>)}
    </div>
  </GlassCard>;
}

/* ── TIMELINE ── */
const TL_EVENTS = [
  {year:"1957",icon:"⚓",color:"#2A8C82",title:"Deklarasi Djuanda",desc:"13 Desember 1957 — PM Djuanda menyatakan seluruh perairan antarpulau Indonesia sebagai wilayah nasional. Tonggak bersejarah yang mengubah Indonesia menjadi negara kepulauan utuh.",bab:"Bab 2"},
  {year:"1960",icon:"🐟",color:"#3D87AE",title:"Zona Perikanan 12 Mil",desc:"Indonesia menetapkan zona perikanan eksklusif 12 mil laut, melindungi sumber daya ikan dari eksploitasi kapal asing yang sebelumnya bebas masuk perairan nusantara.",bab:"Bab 3"},
  {year:"1982",icon:"📜",color:"#E8A33D",title:"UNCLOS 1982",desc:"United Nations Convention on the Law of the Sea ditandatangani di Montego Bay, Jamaica. Indonesia meratifikasinya melalui UU No. 17 Tahun 1985 — dasar hukum ZEE 200 mil.",bab:"Bab 2"},
  {year:"1999",icon:"⚖️",color:"#2A6B95",title:"UU Otonomi Daerah",desc:"Pengelolaan wilayah laut diserahkan sebagian ke daerah. Pemerintah provinsi mendapat kewenangan mengelola 12 mil perairan dari garis pantai untuk mendorong ekonomi pesisir.",bab:"Bab 4"},
  {year:"2007",icon:"⚡",color:"#1B4E73",title:"UU Energi & Pemanfaatan Laut",desc:"UU No. 30 Tahun 2007 tentang Energi mengakui energi laut — arus, gelombang, pasang surut — sebagai sumber energi baru terbarukan yang harus dikembangkan.",bab:"Bab 4"},
  {year:"2014",icon:"🌊",color:CORAL,title:"Visi Poros Maritim Dunia",desc:"Presiden Joko Widodo mencanangkan Indonesia sebagai Poros Maritim Dunia — dengan 5 pilar: budaya maritim, pengelolaan SDA laut, infrastruktur, diplomasi, dan pertahanan.",bab:"Bab 4"},
  {year:"2016",icon:"🗺️",color:"#DC503C",title:"Putusan Arbitrase Natuna",desc:"Mahkamah Arbitrase Internasional menolak klaim Nine-Dash Line China atas Laut China Selatan — termasuk ZEE Indonesia di Natuna Utara. Kemenangan hukum internasional untuk Indonesia.",bab:"Bab 5"},
  {year:"2024",icon:"🌱",color:"#2A8C82",title:"Peta Jalan Blue Economy",desc:"BAPPENAS merilis Peta Jalan Ekonomi Biru Indonesia Edisi 2 — target kontribusi sektor kelautan hingga 12% terhadap PDB nasional pada 2045 dengan prinsip keberlanjutan.",bab:"Bab 4"},
];

function Timeline(){
  const[active,setActive]=useState<number|null>(null);
  return<GlassCard style={{marginBottom:28}}>
    <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.75)",marginBottom:20,lineHeight:1.5}}>
      Klik setiap peristiwa untuk melihat penjelasannya. Semua peristiwa ini berkaitan dengan materi yang sudah kamu pelajari!
    </div>
    <div style={{position:"relative"}}>
      {/* garis vertikal */}
      <div style={{position:"absolute",left:36,top:0,bottom:0,width:2,background:"rgba(255,255,255,0.15)",borderRadius:1}}/>
      <div style={{display:"flex",flexDirection:"column",gap:0}}>
        {TL_EVENTS.map((ev,i)=>{
          const isActive=active===i;
          return<div key={i}>
            <div onClick={()=>setActive(isActive?null:i)}
              style={{display:"flex",gap:16,alignItems:"flex-start",cursor:"pointer",padding:"14px 0",position:"relative"}}>
              {/* dot */}
              <div style={{position:"relative",zIndex:2,flexShrink:0}}>
                <div style={{width:36,height:36,borderRadius:"50%",
                  background:isActive?ev.color:"rgba(255,255,255,0.1)",
                  border:`2px solid ${isActive?ev.color:"rgba(255,255,255,0.2)"}`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:16,transition:"all 0.2s",boxShadow:isActive?`0 0 0 4px ${ev.color}33`:undefined}}>
                  {ev.icon}
                </div>
              </div>
              <div style={{flex:1,paddingTop:6}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4,flexWrap:"wrap"}}>
                  <span style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:17,color:isActive?ev.color:CORAL}}>{ev.year}</span>
                  <span style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13.5,color:SAND}}>{ev.title}</span>
                  <span style={{fontFamily:"Inter,sans-serif",fontSize:10,color:"rgba(244,236,218,0.45)",
                    background:"rgba(255,255,255,0.08)",borderRadius:999,padding:"2px 8px"}}>{ev.bab}</span>
                </div>
                {!isActive&&<div style={{fontFamily:"Inter,sans-serif",fontSize:12,color:"rgba(244,236,218,0.5)",lineHeight:1.5}}>Klik untuk lihat detail</div>}
              </div>
              <div style={{color:"rgba(244,236,218,0.4)",fontSize:16,paddingTop:6,transition:"transform 0.2s",transform:isActive?"rotate(90deg)":"none"}}>›</div>
            </div>
            {isActive&&<div style={{marginLeft:52,marginBottom:12,background:`${ev.color}18`,border:`1px solid ${ev.color}44`,borderRadius:12,padding:"14px 16px"}}>
              <p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:13.5,color:SAND,lineHeight:1.7}}>{ev.desc}</p>
            </div>}
            {i<TL_EVENTS.length-1&&<div style={{height:1,background:"rgba(255,255,255,0.06)",marginLeft:52}}/>}
          </div>;
        })}
      </div>
    </div>
  </GlassCard>;
}

/* ── MITOS FAKTA ── */
const MF=[
  {id:1,q:"Indonesia memiliki garis pantai terpanjang di dunia.",a:"mitos",e:"Garis pantai Indonesia ±81.000 km adalah terpanjang kedua di dunia, setelah Kanada (±202.000 km)."},
  {id:2,q:"Lebih dari 60% protein hewani masyarakat Indonesia berasal dari laut.",a:"fakta",e:"Ikan laut — tuna, udang, cumi — menjadi sumber protein hewani utama masyarakat Indonesia."},
  {id:3,q:"Nine-Dash Line China diakui oleh hukum internasional.",a:"mitos",e:"Klaim ini ditolak Mahkamah Arbitrase Internasional pada 2016."},
  {id:4,q:"Laut menghasilkan sekitar 50% oksigen yang kita hirup setiap hari.",a:"fakta",e:"Fitoplankton dan alga laut menghasilkan ~50% oksigen di atmosfer bumi."},
  {id:5,q:"Indonesia adalah penyumbang sampah plastik laut terbesar di dunia.",a:"mitos",e:"Indonesia terbesar kedua setelah China. Indonesia menyumbang ±620.000 ton/tahun."},
  {id:6,q:"Deklarasi Djuanda membuat Indonesia diakui sebagai negara kepulauan.",a:"fakta",e:"Deklarasi Djuanda 13 Desember 1957 menyatukan perairan. Pengakuan resmi lewat UNCLOS 1982."},
  {id:7,q:"ZEE memberi hak kepada negara lain untuk menangkap ikan di dalamnya.",a:"mitos",e:"ZEE memberikan Indonesia hak eksklusif. Negara lain boleh melintas, tidak boleh mengeksploitasi."},
  {id:8,q:"Indonesia memiliki 75% spesies karang dunia.",a:"fakta",e:"Indonesia adalah jantung Coral Triangle — 75% spesies karang dunia ada di perairan Indonesia."},
  {id:9,q:"Plastik di laut terurai dalam waktu kurang dari 10 tahun.",a:"mitos",e:"Plastik butuh 400–1.000 tahun untuk terurai. Sebelumnya hancur menjadi mikroplastik."},
  {id:10,q:"Potensi blue economy Indonesia sudah dimanfaatkan lebih dari 70%.",a:"mitos",e:"Potensi US$ 1.338 triliun/tahun, namun baru sekitar 30% yang terealisasi."},
];
function MitosFakta(){
  const[ans,sA]=useState<Record<number,string>>({});
  const[rev,sR]=useState<Record<number,boolean>>({});
  const handle=(id:number,c:string)=>{if(rev[id])return;sA(p=>({...p,[id]:c}));sR(p=>({...p,[id]:true}));};
  const score=MF.filter(q=>ans[q.id]===q.a).length;
  const done=Object.keys(rev).length===MF.length;
  return<div style={{display:"flex",flexDirection:"column",gap:14,marginBottom:28}}>
    {MF.map(q=>{
      const ch=ans[q.id],rv=rev[q.id],ok=ch===q.a;
      return<div key={q.id} style={{background:rv?(ok?"rgba(42,140,130,0.25)":"rgba(220,80,60,0.22)"):"rgba(255,255,255,0.10)",border:`1px solid ${rv?(ok?"rgba(42,140,130,0.6)":"rgba(220,80,60,0.5)"):"rgba(255,255,255,0.2)"}`,borderRadius:16,padding:"16px 18px",transition:"all 0.3s"}}>
        <div style={{display:"flex",gap:10,alignItems:"flex-start",marginBottom:12}}>
          <span style={{minWidth:24,height:24,borderRadius:"50%",background:"rgba(255,255,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:11,color:SAND}}>{q.id}</span>
          <p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:14,color:SAND,lineHeight:1.5}}>{q.q}</p>
        </div>
        {!rv?<div style={{display:"flex",gap:10}}>
          {["fakta","mitos"].map(opt=><button key={opt} onClick={()=>handle(q.id,opt)} style={{flex:1,padding:"10px 0",background:opt==="fakta"?"rgba(42,140,130,0.3)":"rgba(220,80,60,0.3)",border:`1.5px solid ${opt==="fakta"?TEAL:"#DC503C"}`,borderRadius:10,color:SAND,fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,cursor:"pointer",textTransform:"uppercase",letterSpacing:"0.06em"}}>{opt==="fakta"?"✅ Fakta":"❌ Mitos"}</button>)}
        </div>:<div>
          <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:12,color:ok?"#6EE7B7":"#FCA5A5",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>{ok?"✅ Benar!":"❌ Salah!"} — Jawaban: {q.a.toUpperCase()}</div>
          <p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:13,color:"rgba(244,236,218,0.85)",lineHeight:1.55}}>{q.e}</p>
        </div>}
      </div>;
    })}
    {done&&<div style={{background:"rgba(232,163,61,0.18)",border:`1.5px solid ${CORAL}`,borderRadius:18,padding:"22px 20px",textAlign:"center"}}>
      <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:32,color:CORAL,marginBottom:6}}>{score}/{MF.length}</div>
      <div style={{fontFamily:"Inter,sans-serif",fontSize:14,color:SAND,marginBottom:4}}>{score>=9?"🏆 Luar biasa! Kamu benar-benar paham laut Indonesia!":score>=7?"🌊 Bagus! Pengetahuanmu tentang laut sudah baik.":score>=5?"📖 Lumayan! Baca ulang bab-babnya ya.":"💪 Jangan menyerah! Coba lagi setelah baca ulang."}</div>
      <button onClick={()=>{sA({});sR({});}} style={{marginTop:14,background:CORAL,color:INK,border:"none",borderRadius:999,padding:"10px 24px",fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6}}><RotateCcw size={14}/> Coba Lagi</button>
    </div>}
  </div>;
}

/* ── MISI 7 HARI ── */
const MISI=["Bawa botol minum atau tumbler ke sekolah","Gunakan tas kain untuk berbelanja","Hindari sedotan plastik sekali pakai","Bawa bekal dan gunakan wadah berulang pakai","Pilih jajanan tanpa kemasan plastik berlebih","Catat setiap kali kamu berhasil menolak plastik","Di hari ketujuh, hitung total plastik yang berhasil kamu hindari"];
function MissionTracker({progress,setProgress}:{progress:Record<number,boolean>;setProgress:(fn:any)=>void}){
  const done=Object.values(progress).filter(Boolean).length;
  return<GlassCard style={{marginBottom:28}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:8}}>
      <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,color:SAND,fontSize:13}}>{done} dari 7 hari selesai</div>
      <div style={{width:160,height:8,background:"rgba(255,255,255,0.2)",borderRadius:999,overflow:"hidden"}}>
        <div style={{width:`${Math.round(done/7*100)}%`,height:"100%",background:CORAL,transition:"width 0.3s"}}/>
      </div>
    </div>
    <div style={{display:"grid",gap:10}}>
      {MISI.map((m,i)=>{const d=!!progress[i+1];return<label key={i} style={{display:"flex",alignItems:"center",gap:12,cursor:"pointer",background:d?"rgba(42,140,130,0.18)":"rgba(255,255,255,0.08)",border:`1px solid ${d?"rgba(42,140,130,0.5)":"rgba(255,255,255,0.15)"}`,borderRadius:12,padding:"12px 16px",transition:"all 0.2s"}}>
        <input type="checkbox" checked={d} onChange={()=>setProgress((p:any)=>({...p,[i+1]:!p[i+1]}))} style={{width:18,height:18,accentColor:TEAL,flexShrink:0}}/>
        <div>
          <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:12,color:CORAL}}>Hari {i+1}</div>
          <div style={{fontFamily:"Inter,sans-serif",fontSize:13,color:SAND,textDecoration:d?"line-through":"none",opacity:d?0.7:1}}>{m}</div>
        </div>
      </label>;})}
    </div>
    {done===7&&<div style={{marginTop:14,textAlign:"center",color:TEAL,fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",gap:6}}><Sparkles size={16}/> Misi 7 hari selesai — kamu sudah membuat perbedaan!</div>}
  </GlassCard>;
}

/* ── EVALUASI ── */
function EvalPage({cwA,setCwA,mp,setMp}:{cwA:Record<string,string>;setCwA:(fn:any)=>void;mp:Record<number,boolean>;setMp:(fn:any)=>void}){
  const[slide,sS]=useState(0);
  const SLIDES=[
    {l:"Teka-teki Silang",i:<BookOpen size={15}/>},
    {l:"Timeline Sejarah",i:<Clock size={15}/>},
    {l:"Misi 7 Hari",i:<Leaf size={15}/>},
    {l:"Mitos atau Fakta",i:<Sparkles size={15}/>},
  ];
  return<Shell n="E" label="EVALUASI" title="Sejauh Mana Kamu Memahami Laut Indonesia?">
    <div style={{display:"flex",gap:8,marginBottom:20,flexWrap:"wrap"}}>
      {SLIDES.map((s,i)=><button key={i} onClick={()=>sS(i)} style={{display:"flex",alignItems:"center",gap:6,background:slide===i?CORAL:"rgba(255,255,255,0.12)",color:slide===i?INK:SAND,border:"none",borderRadius:999,padding:"10px 18px",fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:13,cursor:"pointer",transition:"all 0.2s"}}>{s.i} {s.l}</button>)}
    </div>
    <div style={{display:"flex",gap:6,marginBottom:24,justifyContent:"center"}}>
      {SLIDES.map((_,i)=><span key={i} onClick={()=>sS(i)} style={{width:8,height:8,borderRadius:"50%",cursor:"pointer",background:i===slide?CORAL:"rgba(255,255,255,0.3)",transition:"background 0.2s"}}/>)}
    </div>
    {slide===0&&<><GlassCard style={{marginBottom:20}}><p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:14,lineHeight:1.7,color:SAND}}>Isi setiap kotak dengan jawaban yang tepat. Semua jawaban ada di Bab 1–6. Tekan <strong style={{color:CORAL}}>Periksa</strong> untuk melihat hasilnya!</p></GlassCard><SH><BookOpen size={18}/> Teka-teki silang kemaritiman</SH><Crossword answers={cwA} setAnswers={setCwA}/><CluesList/></>}
    {slide===1&&<><GlassCard style={{marginBottom:20}}><p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:14,lineHeight:1.7,color:SAND}}>Jelajahi perjalanan sejarah kemaritiman Indonesia dari 1957 hingga 2024. Klik setiap peristiwa untuk membaca penjelasannya!</p></GlassCard><SH><Clock size={18}/> Timeline sejarah maritim Indonesia</SH><Timeline/></>}
    {slide===2&&<><GlassCard style={{marginBottom:20}}><p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:14,lineHeight:1.7,color:SAND}}>Setiap tahun 620.000 ton plastik dari Indonesia berakhir di laut. Jalani 7 hari tanpa plastik sekali pakai!</p></GlassCard><SH><Leaf size={18}/> 7 Days Without Plastic</SH><MissionTracker progress={mp} setProgress={setMp}/></>}
    {slide===3&&<><GlassCard style={{marginBottom:20}}><p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:14,lineHeight:1.7,color:SAND}}>Uji pemahamanmu! Pilih <strong style={{color:TEAL}}>FAKTA</strong> atau <strong style={{color:"#DC503C"}}>MITOS</strong>. Penjelasan muncul setelah menjawab.</p></GlassCard><SH><Sparkles size={18}/> Mitos atau Fakta?</SH><MitosFakta/></>}
  </Shell>;
}

/* ── TIM PENULIS ── */
function TimPenulis(){
  return<Shell n="T" label="TIM PENULIS" title="Tim Penulis">
    <GlassCard style={{marginBottom:20}}>
      <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:14,color:CORAL,marginBottom:8}}>Dosen Pengampu</div>
      <div style={{fontFamily:"Inter,sans-serif",fontSize:15,color:SAND,fontWeight:600,marginBottom:4}}>Lia Kusumawati, S.Si., M.Eng.</div>
      <div style={{fontFamily:"Inter,sans-serif",fontSize:12,color:"rgba(244,236,218,0.6)"}}>Geografi Maritim · Pendidikan Geografi, FISH UNJ</div>
    </GlassCard>
    <GlassCard style={{marginBottom:24}}>
      <div style={{fontFamily:"Inter,sans-serif",fontWeight:700,fontSize:14,color:CORAL,marginBottom:14}}>Anggota Kelompok</div>
      <div style={{display:"flex",flexDirection:"column",gap:0}}>
        {[["Edies Rizqi Adelia","1402623007"],["Maulida Afna Musoffa","1402623058"],["Nazhirah Adilah","1402623033"],["Retno Dewi Uswatunhasanah","1402623078"],["Shinta Ester Debora","1402623034"],["Yustia Wiranti","1402623075"]].map(([n,nim],i,arr)=><div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 0",borderBottom:i<arr.length-1?"1px solid rgba(255,255,255,0.1)":"none"}}>
          <span style={{fontFamily:"Inter,sans-serif",fontSize:14,color:SAND}}>{n}</span>
          <span style={{fontFamily:"Inter,sans-serif",fontSize:12,color:"rgba(244,236,218,0.5)",background:"rgba(255,255,255,0.08)",borderRadius:999,padding:"3px 10px"}}>{nim}</span>
        </div>)}
      </div>
    </GlassCard>
    <GlassCard style={{textAlign:"center",background:"rgba(232,163,61,0.10)",border:`1px solid rgba(232,163,61,0.3)`}}>
      <p style={{margin:"0 0 8px",fontFamily:"'Fraunces',serif",fontStyle:"italic",fontSize:18,color:CORAL}}>"Dari laut kita hidup.<br/>Untuk laut kita bergerak."</p>
      <p style={{margin:0,fontFamily:"Inter,sans-serif",fontSize:12,color:"rgba(244,236,218,0.5)"}}>Pendidikan Geografi, FISH UNJ · 2026</p>
    </GlassCard>
  </Shell>;
}

/* ── APP ── */
export default function App(){
  const[idx,sI]=useState(0);
  const[menu,sM]=useState(false);
  const[cwA,setCwA]=useStoredState<Record<string,string>>("cw-answers",{});
  const[mp,setMp]=useStoredState<Record<number,boolean>>("mission-progress",{});
  const scrollRef=useRef<HTMLDivElement>(null);
  const goTo=(i:number)=>{sI(i);sM(false);scrollRef.current?.scrollTo({top:0,behavior:"smooth"});};
  const render=()=>{switch(idx){case 0:return<Cover goTo={goTo}/>;case 1:return<Bab1/>;case 2:return<Bab2/>;case 3:return<Bab3/>;case 4:return<Bab4/>;case 5:return<Bab5/>;case 6:return<Bab6/>;case 7:return<EvalPage cwA={cwA as any} setCwA={setCwA} mp={mp as any} setMp={setMp}/>;case 8:return<TimPenulis/>;default:return null;}};
  return<div style={{width:"100%",height:"100vh",display:"flex",fontFamily:"Inter,sans-serif",overflow:"hidden"}}>
    <aside style={{width:240,flexShrink:0,background:"#0B2740",padding:"28px 18px",display:"none",flexDirection:"column",gap:4}} className="lk-sidebar">
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:28,padding:"0 8px"}}><Waves size={20} color={CORAL}/><span style={{fontFamily:"'Fraunces',serif",fontWeight:700,color:SAND,fontSize:15}}>Laut Kita</span></div>
      {CHAPTERS.map((c,i)=><button key={c.id} onClick={()=>goTo(i)} style={{display:"flex",alignItems:"center",gap:10,textAlign:"left",background:idx===i?"rgba(232,163,61,0.16)":"transparent",border:"none",borderLeft:idx===i?`3px solid ${CORAL}`:"3px solid transparent",color:idx===i?CORAL:"rgba(244,236,218,0.7)",padding:"10px 12px",borderRadius:8,cursor:"pointer",fontFamily:"Inter,sans-serif",fontWeight:idx===i?700:500,fontSize:13}}>
        <span style={{width:18,textAlign:"center",fontSize:11,opacity:0.7}}>{c.short}</span>{c.label}
      </button>)}
    </aside>
    {menu&&<div style={{position:"fixed",inset:0,background:"rgba(11,39,64,0.97)",zIndex:50,display:"flex",flexDirection:"column",padding:"24px 20px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:30}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}><Waves size={20} color={CORAL}/><span style={{fontFamily:"'Fraunces',serif",fontWeight:700,color:SAND,fontSize:16}}>Daftar Bab</span></div>
        <button onClick={()=>sM(false)} style={{background:"none",border:"none",color:SAND,cursor:"pointer"}}><X size={26}/></button>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {CHAPTERS.map((c,i)=><button key={c.id} onClick={()=>goTo(i)} style={{display:"flex",alignItems:"center",gap:14,textAlign:"left",background:idx===i?"rgba(232,163,61,0.16)":"transparent",border:"none",color:idx===i?CORAL:SAND,padding:"14px 14px",borderRadius:10,cursor:"pointer",fontFamily:"Inter,sans-serif",fontWeight:idx===i?700:500,fontSize:15}}>
          <span style={{width:22,textAlign:"center",fontSize:13,opacity:0.7}}>{c.short}</span>{c.label}
        </button>)}
      </div>
    </div>}
    <div style={{flex:1,display:"flex",flexDirection:"column",height:"100vh",position:"relative"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 18px",background:"rgba(11,39,64,0.9)",backdropFilter:"blur(8px)",position:"relative",zIndex:10}} className="lk-topbar">
        <button onClick={()=>sM(true)} style={{background:"none",border:"none",color:SAND,cursor:"pointer",display:"flex",alignItems:"center",gap:8}}><Menu size={22}/><span style={{fontFamily:"Inter,sans-serif",fontSize:12,fontWeight:600}}>{idx===0?"Sampul":idx<=6?`Bab ${idx}`:idx===7?"Evaluasi":"Tim Penulis"}</span></button>
        <span style={{fontFamily:"'Fraunces',serif",fontWeight:700,color:SAND,fontSize:14,display:"flex",alignItems:"center",gap:6}}><Waves size={16} color={CORAL}/> Laut Kita</span>
      </div>
      <div ref={scrollRef} style={{flex:1,overflowY:"auto",background:DEPTH_BG[Math.min(idx,DEPTH_BG.length-1)],transition:"background 0.6s ease"}}>{render()}</div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 20px",background:"rgba(11,39,64,0.92)",backdropFilter:"blur(8px)"}}>
        <button onClick={()=>goTo(Math.max(0,idx-1))} disabled={idx===0} style={{...navBtn,opacity:idx===0?0.3:1,cursor:idx===0?"default":"pointer"}}><ChevronLeft size={16}/> Sebelumnya</button>
        <div style={{display:"flex",gap:5}}>{CHAPTERS.map((_,i)=><span key={i} onClick={()=>goTo(i)} style={{width:6,height:6,borderRadius:"50%",cursor:"pointer",background:i===idx?CORAL:"rgba(255,255,255,0.3)"}}/>)}</div>
        <button onClick={()=>goTo(Math.min(CHAPTERS.length-1,idx+1))} disabled={idx===CHAPTERS.length-1} style={{...navBtn,opacity:idx===CHAPTERS.length-1?0.3:1,cursor:idx===CHAPTERS.length-1?"default":"pointer"}}>Selanjutnya <ChevronRight size={16}/></button>
      </div>
    </div>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;0,700;1,600&family=Inter:wght@400;500;600;700&display=swap');@media(min-width:900px){.lk-sidebar{display:flex!important;}.lk-topbar{display:none!important;}}::-webkit-scrollbar{width:8px;}::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.2);border-radius:4px;}input:focus{outline:2px solid #E8A33D!important;outline-offset:1px;}button:focus-visible{outline:2px solid #E8A33D;outline-offset:2px;}`}</style>
  </div>;
}
