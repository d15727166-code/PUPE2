"use client";
import { useState, useReducer } from "react";

const C = {
  verde:   "#1B4332", menta:   "#40916C", lima:    "#74C69D",
  claro:   "#D8F3DC", creme:   "#F8FAF5", roxo:    "#6B21A8",
  roxoCl:  "#EDE9FE", laranja: "#C4622D", larCl:   "#FEE2D5",
  vermelho:"#B91C1C", verCl:   "#FEE2E2", amarelo: "#B45309",
  amaClr:  "#FEF3C7", azul:    "#1D4ED8", azulCl:  "#DBEAFE",
  cinza:   "#6B7280", cinzaCl: "#F3F4F6", branco:  "#FFFFFF",
  texto:   "#1C2B1A",
};

// ── Produtos ──────────────────────────────────────────────────────────────────
// tipo: "caixa" = comprado/vendido em caixa | "bandeja" = vendido em bandeja
const PRODUTOS = [
  // Caixas normais
  { id:1,  nome:"Morango",           emoji:"🍓", tipo:"caixa"   },
  { id:2,  nome:"Couve Picada",      emoji:"🥬", tipo:"caixa"   },
  { id:3,  nome:"Quiabo",            emoji:"🫛", tipo:"caixa"   },
  { id:4,  nome:"Repolho Verde",     emoji:"🥦", tipo:"caixa"   },
  { id:5,  nome:"Repolho Roxo",      emoji:"💜", tipo:"caixa"   },
  { id:6,  nome:"Pepino",            emoji:"🥒", tipo:"caixa"   },
  { id:7,  nome:"Pimenta",           emoji:"🌶️", tipo:"caixa"   },
  { id:8,  nome:"Hortaliças Mix",    emoji:"🌿", tipo:"caixa"   },
  // Bandejados — comprado em caixa, vendido em bandeja
  { id:9,  nome:"Vagem Bandejada",   emoji:"🫘", tipo:"bandeja" },
  { id:10, nome:"Cabo Bandejado",    emoji:"🌱", tipo:"bandeja" },
  { id:11, nome:"Morango Bandejado", emoji:"🍓", tipo:"bandeja" },
];

const UNIDADES_VENDA = ["cx","bdj","kg"];
const LABEL_UN = { cx:"Caixa", bdj:"Bandeja", kg:"Quilo" };
const EMOJI_UN = { cx:"📦", bdj:"🫙", kg:"⚖️" };

// ── Estado e helpers ──────────────────────────────────────────────────────────
const estadoInicial = {
  semana: semanaAtual(),
  compras: [],   // { id, data, produto, tipoProd, qtdCx, precoCx, total, fornecedor }
  vendas:  [],   // { id, data, produto, tipoProd, unidade, qtd, precoUnit, total, cliente }
  gastos:  [],   // { id, data, descricao, valor, categoria }
  contatos:[],   // { id, nome, tipo:"fornecedor"|"cliente", telefone, obs }
};

function semanaAtual() {
  const h=new Date(), d=h.getDay(), s=new Date(h);
  s.setDate(h.getDate()-(d===0?6:d-1));
  const e=new Date(s); e.setDate(s.getDate()+6);
  return { inicio:fmtDate(s), fim:fmtDate(e) };
}
function fmtDate(d){ return d.toISOString().slice(0,10); }
function fmtBRL(v){ return "R$ "+Number(v||0).toFixed(2).replace(".",","); }
function fmtDateBR(s){ if(!s)return""; const[y,m,d]=s.split("-"); return`${d}/${m}/${y}`; }
let nid=1000; function uid(){ return ++nid; }

// ── Reducer ───────────────────────────────────────────────────────────────────
function reducer(state:any, action:any):any {
  switch(action.type){
    case "ADD_COMPRA":  return {...state, compras: [action.p,...state.compras]};
    case "DEL_COMPRA":  return {...state, compras: state.compras.filter((x:any)=>x.id!==action.id)};
    case "ADD_VENDA":   return {...state, vendas:  [action.p,...state.vendas]};
    case "DEL_VENDA":   return {...state, vendas:  state.vendas.filter((x:any)=>x.id!==action.id)};
    case "ADD_GASTO":   return {...state, gastos:  [action.p,...state.gastos]};
    case "DEL_GASTO":   return {...state, gastos:  state.gastos.filter((x:any)=>x.id!==action.id)};
    case "ADD_CONTATO": return {...state, contatos:[action.p,...state.contatos]};
    case "DEL_CONTATO": return {...state, contatos:state.contatos.filter((x:any)=>x.id!==action.id)};
    default: return state;
  }
}

// ── UI Base ───────────────────────────────────────────────────────────────────
function Card({children,style}:any){
  return <div style={{background:C.branco,borderRadius:16,padding:16,boxShadow:"0 1px 8px rgba(0,0,0,0.07)",marginBottom:12,...style}}>{children}</div>;
}
function Stat({label,valor,cor,icon}:any){
  return(
    <div style={{background:C.branco,borderRadius:14,padding:"12px 10px",flex:1,boxShadow:"0 1px 6px rgba(0,0,0,0.07)",borderTop:`4px solid ${cor}`}}>
      <div style={{fontSize:16}}>{icon}</div>
      <div style={{fontSize:14,fontWeight:800,color:cor,marginTop:4}}>{valor}</div>
      <div style={{fontSize:10,color:C.cinza,fontWeight:600,marginTop:1}}>{label}</div>
    </div>
  );
}
function Inp({label,...p}:any){
  return(
    <div style={{marginBottom:10}}>
      {label&&<div style={{fontSize:12,fontWeight:700,color:C.cinza,marginBottom:4}}>{label}</div>}
      <input {...p} style={{width:"100%",boxSizing:"border-box",padding:"10px 12px",borderRadius:10,border:`1px solid ${C.cinzaCl}`,fontSize:14,color:C.texto,background:C.branco,outline:"none",...p.style}}/>
    </div>
  );
}
function Btn({children,onClick,cor,sm}:any){
  return(
    <button onClick={onClick} style={{width:"100%",padding:sm?"9px":"13px",borderRadius:12,border:"none",background:cor||C.menta,color:C.branco,fontWeight:800,fontSize:sm?13:15,cursor:"pointer",marginTop:4}}>
      {children}
    </button>
  );
}
function SelLabel({label,children}:any){
  return(
    <div style={{marginBottom:10}}>
      <div style={{fontSize:12,fontWeight:700,color:C.cinza,marginBottom:4}}>{label}</div>
      {children}
    </div>
  );
}
function Sel({value,onChange,style,...p}:any){
  return <select value={value} onChange={onChange} {...p} style={{width:"100%",padding:"10px 12px",borderRadius:10,border:`1px solid ${C.cinzaCl}`,fontSize:14,background:C.branco,color:C.texto,...style}}/>;
}
function ItemLista({emoji,titulo,sub,valor,corValor,badge,badgeCor,badgeBg,onDel}:any){
  return(
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"11px 0",borderBottom:`1px solid ${C.cinzaCl}`}}>
      <div style={{fontSize:24,flexShrink:0}}>{emoji}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <span style={{fontWeight:700,fontSize:13,color:C.texto}}>{titulo}</span>
          {badge&&<span style={{fontSize:9,fontWeight:800,background:badgeBg||C.amaClr,color:badgeCor||C.amarelo,borderRadius:6,padding:"1px 6px"}}>{badge}</span>}
        </div>
        <div style={{fontSize:11,color:C.cinza,marginTop:1}}>{sub}</div>
      </div>
      <div style={{textAlign:"right",flexShrink:0}}>
        <div style={{fontWeight:800,fontSize:14,color:corValor||C.texto}}>{fmtBRL(valor)}</div>
        <button onClick={onDel} style={{background:"none",border:"none",color:C.vermelho,fontSize:11,cursor:"pointer",padding:0,marginTop:2}}>remover</button>
      </div>
    </div>
  );
}
function ToggleAvulso({val,onChange,tipo,contatos}:any){
  const lista = contatos.filter((c:any)=>c.tipo===tipo);
  const [avulso,setAvulso]=useState(false);
  const [manual,setManual]=useState("");
  const labelTipo = tipo==="fornecedor"?"fornecedor":"cliente";
  return(
    <div>
      <SelLabel label={`${tipo==="fornecedor"?"Comprado de":"Vendido para"} (${labelTipo})`}>
        <Sel value={avulso?"__avulso__":val} onChange={(e:any)=>{
          if(e.target.value==="__avulso__"){setAvulso(true);onChange("");}
          else{setAvulso(false);onChange(e.target.value);}
        }}>
          <option value="">Selecionar {labelTipo}...</option>
          {lista.map((c:any)=><option key={c.id} value={c.nome}>{c.nome}</option>)}
          <option value="__avulso__">✏️ Digitar manualmente</option>
        </Sel>
      </SelLabel>
      {avulso&&<Inp label="Nome" placeholder={tipo==="fornecedor"?"Ex: Zé da Roça":"Ex: Mercado do João"} value={manual} onChange={(e:any)=>{setManual(e.target.value);onChange(e.target.value);}}/>}
    </div>
  );
}

// ── TabBar ────────────────────────────────────────────────────────────────────
function TabBar({aba,setAba}:any){
  const tabs=[
    {id:"resumo",   icon:"📊",label:"Resumo"},
    {id:"compras",  icon:"📦",label:"Compras"},
    {id:"vendas",   icon:"💰",label:"Vendas"},
    {id:"bandeja",  icon:"🫙",label:"Bandeja"},
    {id:"gastos",   icon:"💸",label:"Gastos"},
    {id:"contatos", icon:"👥",label:"Contatos"},
    {id:"relatorio",icon:"📄",label:"Relatório"},
    {id:"fechamento",icon:"📋",label:"Semana"},
  ];
  return(
    <nav style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,background:C.branco,borderTop:`1px solid ${C.cinzaCl}`,display:"flex",zIndex:200,boxShadow:"0 -2px 12px rgba(0,0,0,0.08)",overflowX:"auto"}}>
      {tabs.map(t=>(
        <button key={t.id} onClick={()=>setAba(t.id)} style={{flex:"0 0 auto",minWidth:46,border:"none",background:"none",padding:"8px 4px 5px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:1}}>
          <span style={{fontSize:17}}>{t.icon}</span>
          <span style={{fontSize:7.5,fontWeight:700,color:aba===t.id?C.menta:C.cinza,letterSpacing:0.1}}>{t.label}</span>
          {aba===t.id&&<div style={{width:16,height:3,borderRadius:2,background:C.menta,marginTop:1}}/>}
        </button>
      ))}
    </nav>
  );
}

// ── Tela Resumo ───────────────────────────────────────────────────────────────
function TelaResumo({state}:any){
  const tC=state.compras.reduce((a:any,x:any)=>a+x.total,0);
  const tV=state.vendas.reduce((a:any,x:any)=>a+x.total,0);
  const tG=state.gastos.reduce((a:any,x:any)=>a+x.valor,0);
  const lucro=tV-tC-tG;
  const porP:any={};
  state.vendas.forEach((v:any)=>{porP[v.produto]=(porP[v.produto]||0)+v.total;});
  const top=Object.entries(porP).sort((a:any,b:any)=>b[1]-a[1])[0] as any;
  const bdj=state.vendas.filter((v:any)=>v.unidade==="bdj").reduce((a:any,x:any)=>a+x.total,0);
  const kg=state.vendas.filter((v:any)=>v.unidade==="kg").reduce((a:any,x:any)=>a+x.total,0);
  const cx=state.vendas.filter((v:any)=>v.unidade==="cx").reduce((a:any,x:any)=>a+x.total,0);
  return(
    <div>
      <div style={{background:`linear-gradient(135deg,${C.verde},${C.menta})`,padding:"20px 20px 28px",marginBottom:-16}}>
        <div style={{fontSize:11,color:C.lima,fontWeight:700,letterSpacing:2,textTransform:"uppercase"}}>HortaFresh · Gestão</div>
        <div style={{fontSize:26,fontWeight:900,color:C.branco,marginTop:4}}>Visão Geral 🌿</div>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.7)",marginTop:2}}>Semana {fmtDateBR(state.semana.inicio)} – {fmtDateBR(state.semana.fim)}</div>
      </div>
      <div style={{padding:"24px 16px 0"}}>
        <Card style={{background:lucro>=0?`linear-gradient(135deg,${C.verde},${C.menta})`:`linear-gradient(135deg,#7f1d1d,${C.vermelho})`,color:C.branco,marginBottom:16}}>
          <div style={{fontSize:11,fontWeight:700,color:"rgba(255,255,255,0.7)",letterSpacing:1,textTransform:"uppercase"}}>Lucro da semana</div>
          <div style={{fontSize:36,fontWeight:900,marginTop:6}}>{fmtBRL(lucro)}</div>
          <div style={{fontSize:12,color:"rgba(255,255,255,0.7)",marginTop:4}}>{lucro>=0?"✅ No positivo":"⚠️ No negativo"}</div>
        </Card>
        <div style={{display:"flex",gap:10,marginBottom:12}}>
          <Stat label="Compras" valor={fmtBRL(tC)} cor={C.roxo}    icon="📦"/>
          <Stat label="Vendas"  valor={fmtBRL(tV)} cor={C.menta}   icon="💰"/>
          <Stat label="Gastos"  valor={fmtBRL(tG)} cor={C.laranja} icon="💸"/>
        </div>
        {/* Vendas por modalidade */}
        <Card>
          <div style={{fontSize:11,fontWeight:700,color:C.cinza,marginBottom:10,textTransform:"uppercase",letterSpacing:1}}>Vendas por modalidade</div>
          {[{l:"📦 Caixas",v:cx,c:C.roxo},{l:"🫙 Bandejas",v:bdj,c:C.amarelo},{l:"⚖️ Quilos",v:kg,c:C.azul}].map(r=>(
            <div key={r.l} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${C.cinzaCl}`}}>
              <span style={{fontSize:13,color:C.texto}}>{r.l}</span>
              <span style={{fontSize:13,fontWeight:800,color:r.c}}>{fmtBRL(r.v)}</span>
            </div>
          ))}
        </Card>
        {top&&(
          <Card>
            <div style={{fontSize:11,fontWeight:700,color:C.cinza,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Produto destaque</div>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{fontSize:32}}>{PRODUTOS.find(p=>p.nome===top[0])?.emoji||"🌿"}</div>
              <div>
                <div style={{fontWeight:800,fontSize:15,color:C.texto}}>{top[0]}</div>
                <div style={{fontSize:13,color:C.menta,fontWeight:700}}>{fmtBRL(top[1])} em vendas</div>
              </div>
            </div>
          </Card>
        )}
        <Card>
          <div style={{fontSize:11,fontWeight:700,color:C.cinza,marginBottom:10,textTransform:"uppercase",letterSpacing:1}}>Contatos</div>
          <div style={{display:"flex",gap:10}}>
            <div style={{flex:1,background:C.roxoCl,borderRadius:10,padding:"10px",textAlign:"center"}}>
              <div style={{fontSize:20,fontWeight:900,color:C.roxo}}>{state.contatos.filter((c:any)=>c.tipo==="fornecedor").length}</div>
              <div style={{fontSize:11,color:C.roxo,fontWeight:600}}>Fornecedores</div>
            </div>
            <div style={{flex:1,background:C.claro,borderRadius:10,padding:"10px",textAlign:"center"}}>
              <div style={{fontSize:20,fontWeight:900,color:C.menta}}>{state.contatos.filter((c:any)=>c.tipo==="cliente").length}</div>
              <div style={{fontSize:11,color:C.menta,fontWeight:600}}>Clientes</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── Tela Compras (sempre em CAIXA) ────────────────────────────────────────────
function TelaCompras({state,dispatch}:any){
  const [form,setForm]=useState({data:fmtDate(new Date()),produto:"",qtdCx:"",precoCx:"",fornecedor:""});
  const set=(k:string,v:any)=>setForm(f=>({...f,[k]:v}));
  const total=(Number(form.qtdCx)||0)*(Number(form.precoCx)||0);
  const prod=PRODUTOS.find(p=>p.nome===form.produto);

  const salvar=()=>{
    if(!form.produto||!form.qtdCx||!form.precoCx)return;
    dispatch({type:"ADD_COMPRA",p:{id:uid(),data:form.data,produto:form.produto,tipoProd:prod?.tipo||"caixa",qtdCx:Number(form.qtdCx),precoCx:Number(form.precoCx),total,fornecedor:form.fornecedor}});
    setForm(f=>({...f,produto:"",qtdCx:"",precoCx:"",fornecedor:""}));
  };

  return(
    <div style={{padding:16,paddingBottom:90}}>
      <div style={{fontSize:20,fontWeight:900,color:C.verde,marginBottom:4}}>📦 Registrar Compra</div>
      <div style={{fontSize:12,color:C.cinza,marginBottom:16}}>Tudo comprado em <b>caixa (cx)</b></div>
      <Card>
        <Inp label="Data" type="date" value={form.data} onChange={(e:any)=>set("data",e.target.value)}/>
        <SelLabel label="Produto">
          <Sel value={form.produto} onChange={(e:any)=>set("produto",e.target.value)}>
            <option value="">Selecionar produto...</option>
            <optgroup label="📦 Produtos em Caixa">{PRODUTOS.filter(p=>p.tipo==="caixa").map(p=><option key={p.id} value={p.nome}>{p.emoji} {p.nome}</option>)}</optgroup>
            <optgroup label="🫙 Produtos Bandejados (compra em cx)">{PRODUTOS.filter(p=>p.tipo==="bandeja").map(p=><option key={p.id} value={p.nome}>{p.emoji} {p.nome}</option>)}</optgroup>
          </Sel>
        </SelLabel>
        {prod?.tipo==="bandeja"&&(
          <div style={{background:C.amaClr,borderRadius:10,padding:"8px 12px",marginBottom:10,fontSize:12,color:C.amarelo,fontWeight:600}}>
            🫙 Produto bandejado — comprado em caixa, vendido em bandejas
          </div>
        )}
        <ToggleAvulso val={form.fornecedor} onChange={(v:string)=>set("fornecedor",v)} tipo="fornecedor" contatos={state.contatos}/>
        <div style={{display:"flex",gap:10}}>
          <div style={{flex:1}}><Inp label="Qtd (caixas)" type="number" placeholder="0" value={form.qtdCx} onChange={(e:any)=>set("qtdCx",e.target.value)}/></div>
          <div style={{flex:1}}><Inp label="R$ / caixa" type="number" placeholder="0,00" value={form.precoCx} onChange={(e:any)=>set("precoCx",e.target.value)}/></div>
        </div>
        {total>0&&(
          <div style={{background:C.roxoCl,borderRadius:10,padding:"8px 14px",marginBottom:8,display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:13,color:C.roxo,fontWeight:600}}>Total da compra</span>
            <span style={{fontSize:15,fontWeight:900,color:C.roxo}}>{fmtBRL(total)}</span>
          </div>
        )}
        <Btn onClick={salvar} cor={C.roxo}>Registrar Compra</Btn>
      </Card>

      <div style={{fontSize:12,fontWeight:700,color:C.cinza,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Histórico</div>
      {state.compras.length===0&&<div style={{textAlign:"center",color:C.cinza,padding:24,fontSize:13}}>Nenhuma compra registrada</div>}
      <Card style={{padding:"4px 16px"}}>
        {state.compras.map((c:any)=>{
          const p=PRODUTOS.find(x=>x.nome===c.produto);
          return <ItemLista key={c.id} emoji={p?.emoji||"📦"} titulo={c.produto}
            badge={c.tipoProd==="bandeja"?"BANDEJADO":undefined} badgeCor={C.amarelo} badgeBg={C.amaClr}
            sub={`${fmtDateBR(c.data)} · ${c.qtdCx} cx × ${fmtBRL(c.precoCx)}${c.fornecedor?" · "+c.fornecedor:""}`}
            valor={c.total} corValor={C.roxo} onDel={()=>dispatch({type:"DEL_COMPRA",id:c.id})}/>;
        })}
      </Card>
    </div>
  );
}

// ── Tela Vendas (cx / bandeja / kg) ──────────────────────────────────────────
function TelaVendas({state,dispatch}:any){
  const [form,setForm]=useState({data:fmtDate(new Date()),produto:"",unidade:"cx",qtd:"",precoUnit:"",cliente:""});
  const set=(k:string,v:any)=>setForm(f=>({...f,[k]:v}));
  const total=(Number(form.qtd)||0)*(Number(form.precoUnit)||0);
  const prod=PRODUTOS.find(p=>p.nome===form.produto);

  // Ao trocar produto, sugere unidade padrão
  const handleProd=(v:string)=>{
    const p=PRODUTOS.find(x=>x.nome===v);
    set("produto",v);
    if(p?.tipo==="bandeja") set("unidade","bdj");
    else set("unidade","cx");
  };

  const salvar=()=>{
    if(!form.produto||!form.qtd||!form.precoUnit)return;
    dispatch({type:"ADD_VENDA",p:{id:uid(),data:form.data,produto:form.produto,tipoProd:prod?.tipo||"caixa",unidade:form.unidade,qtd:Number(form.qtd),precoUnit:Number(form.precoUnit),total,cliente:form.cliente}});
    setForm(f=>({...f,produto:"",qtd:"",precoUnit:"",cliente:""}));
  };

  const corUn={cx:C.roxo,bdj:C.amarelo,kg:C.azul} as any;

  return(
    <div style={{padding:16,paddingBottom:90}}>
      <div style={{fontSize:20,fontWeight:900,color:C.verde,marginBottom:4}}>💰 Registrar Venda</div>
      <div style={{fontSize:12,color:C.cinza,marginBottom:16}}>Vende em <b>caixa</b>, <b>bandeja</b> ou <b>quilo</b></div>
      <Card>
        <Inp label="Data" type="date" value={form.data} onChange={(e:any)=>set("data",e.target.value)}/>
        <SelLabel label="Produto">
          <Sel value={form.produto} onChange={(e:any)=>handleProd(e.target.value)}>
            <option value="">Selecionar produto...</option>
            <optgroup label="📦 Caixas">{PRODUTOS.filter(p=>p.tipo==="caixa").map(p=><option key={p.id} value={p.nome}>{p.emoji} {p.nome}</option>)}</optgroup>
            <optgroup label="🫙 Bandejados">{PRODUTOS.filter(p=>p.tipo==="bandeja").map(p=><option key={p.id} value={p.nome}>{p.emoji} {p.nome}</option>)}</optgroup>
          </Sel>
        </SelLabel>

        {/* Toggle unidade */}
        <div style={{fontSize:12,fontWeight:700,color:C.cinza,marginBottom:6}}>Vender em</div>
        <div style={{display:"flex",background:C.cinzaCl,borderRadius:10,padding:3,marginBottom:12}}>
          {UNIDADES_VENDA.map(u=>(
            <button key={u} onClick={()=>set("unidade",u)} style={{flex:1,padding:"8px 4px",border:"none",borderRadius:8,fontWeight:700,fontSize:12,cursor:"pointer",background:form.unidade===u?C.branco:"transparent",color:form.unidade===u?corUn[u]:C.cinza,boxShadow:form.unidade===u?"0 1px 4px rgba(0,0,0,0.1)":"none"}}>
              {EMOJI_UN[u as keyof typeof EMOJI_UN]} {LABEL_UN[u as keyof typeof LABEL_UN]}
            </button>
          ))}
        </div>

        {prod?.tipo==="bandeja"&&form.unidade==="bdj"&&(
          <div style={{background:C.amaClr,borderRadius:10,padding:"8px 12px",marginBottom:10,fontSize:12,color:C.amarelo,fontWeight:600}}>
            🫙 Produto bandejado — informe quantas bandejas
          </div>
        )}

        <ToggleAvulso val={form.cliente} onChange={(v:string)=>set("cliente",v)} tipo="cliente" contatos={state.contatos}/>
        <div style={{display:"flex",gap:10}}>
          <div style={{flex:1}}><Inp label={`Qtd (${LABEL_UN[form.unidade as keyof typeof LABEL_UN]})`} type="number" placeholder="0" value={form.qtd} onChange={(e:any)=>set("qtd",e.target.value)}/></div>
          <div style={{flex:1}}><Inp label={`R$ / ${LABEL_UN[form.unidade as keyof typeof LABEL_UN]}`} type="number" placeholder="0,00" value={form.precoUnit} onChange={(e:any)=>set("precoUnit",e.target.value)}/></div>
        </div>
        {total>0&&(
          <div style={{background:C.claro,borderRadius:10,padding:"8px 14px",marginBottom:8,display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:13,color:C.menta,fontWeight:600}}>Total da venda</span>
            <span style={{fontSize:15,fontWeight:900,color:C.menta}}>{fmtBRL(total)}</span>
          </div>
        )}
        <Btn onClick={salvar} cor={C.menta}>Registrar Venda</Btn>
      </Card>

      <div style={{fontSize:12,fontWeight:700,color:C.cinza,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Histórico</div>
      {state.vendas.length===0&&<div style={{textAlign:"center",color:C.cinza,padding:24,fontSize:13}}>Nenhuma venda registrada</div>}
      <Card style={{padding:"4px 16px"}}>
        {state.vendas.map((v:any)=>{
          const p=PRODUTOS.find(x=>x.nome===v.produto);
          const cor=(corUn as any)[v.unidade]||C.menta;
          return <ItemLista key={v.id} emoji={p?.emoji||"💰"} titulo={v.produto}
            badge={`${EMOJI_UN[v.unidade as keyof typeof EMOJI_UN]} ${LABEL_UN[v.unidade as keyof typeof LABEL_UN]}`}
            badgeCor={cor} badgeBg={v.unidade==="bdj"?C.amaClr:v.unidade==="kg"?C.azulCl:C.roxoCl}
            sub={`${fmtDateBR(v.data)} · ${v.qtd} ${v.unidade} × ${fmtBRL(v.precoUnit)}${v.cliente?" · "+v.cliente:""}`}
            valor={v.total} corValor={C.menta} onDel={()=>dispatch({type:"DEL_VENDA",id:v.id})}/>;
        })}
      </Card>
    </div>
  );
}

// ── Tela Bandeja ──────────────────────────────────────────────────────────────
function TelaBandeja({state,dispatch}:any){
  // Produtos bandejados: quanto comprou em cx vs vendeu em bdj/kg/cx
  const prodsBdj=PRODUTOS.filter(p=>p.tipo==="bandeja");
  const resumo=prodsBdj.map(p=>{
    const compras=state.compras.filter((c:any)=>c.produto===p.nome);
    const vendas=state.vendas.filter((v:any)=>v.produto===p.nome);
    const cxComp=compras.reduce((a:any,x:any)=>a+x.qtdCx,0);
    const totalComp=compras.reduce((a:any,x:any)=>a+x.total,0);
    const totalVend=vendas.reduce((a:any,x:any)=>a+x.total,0);
    const bdjVend=vendas.filter((v:any)=>v.unidade==="bdj").reduce((a:any,x:any)=>a+x.qtd,0);
    const kgVend=vendas.filter((v:any)=>v.unidade==="kg").reduce((a:any,x:any)=>a+x.qtd,0);
    const cxVend=vendas.filter((v:any)=>v.unidade==="cx").reduce((a:any,x:any)=>a+x.qtd,0);
    return {...p,cxComp,totalComp,totalVend,bdjVend,kgVend,cxVend,lucro:totalVend-totalComp};
  });

  // Form rápido de venda bandejada
  const [form,setForm]=useState({data:fmtDate(new Date()),produto:prodsBdj[0]?.nome||"",unidade:"bdj",qtd:"",precoUnit:"",cliente:""});
  const set=(k:string,v:any)=>setForm(f=>({...f,[k]:v}));
  const total=(Number(form.qtd)||0)*(Number(form.precoUnit)||0);

  const salvar=()=>{
    if(!form.produto||!form.qtd||!form.precoUnit)return;
    const p=PRODUTOS.find(x=>x.nome===form.produto);
    dispatch({type:"ADD_VENDA",p:{id:uid(),data:form.data,produto:form.produto,tipoProd:p?.tipo||"bandeja",unidade:form.unidade,qtd:Number(form.qtd),precoUnit:Number(form.precoUnit),total,cliente:form.cliente}});
    setForm(f=>({...f,qtd:"",precoUnit:"",cliente:""}));
  };

  const corUn={cx:C.roxo,bdj:C.amarelo,kg:C.azul} as any;

  return(
    <div style={{padding:16,paddingBottom:90}}>
      <div style={{fontSize:20,fontWeight:900,color:C.verde,marginBottom:4}}>🫙 Produtos Bandejados</div>
      <div style={{fontSize:12,color:C.cinza,marginBottom:16}}>Comprado em caixa · Vendido em bandeja, kg ou cx</div>

      {/* Resumo por produto bandejado */}
      {resumo.map(p=>(
        <Card key={p.id}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
            <span style={{fontSize:30}}>{p.emoji}</span>
            <div>
              <div style={{fontWeight:800,fontSize:15,color:C.texto}}>{p.nome}</div>
              <div style={{fontSize:11,color:C.cinza}}>Comprado em caixa · vendido em bandeja/kg/cx</div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
            {[
              {l:"Caixas compradas",v:`${p.cxComp} cx`,c:C.roxo,bg:C.roxoCl},
              {l:"Gasto na compra",v:fmtBRL(p.totalComp),c:C.roxo,bg:C.roxoCl},
              {l:"Receita vendas",v:fmtBRL(p.totalVend),c:C.menta,bg:C.claro},
              {l:"Resultado",v:fmtBRL(p.lucro),c:p.lucro>=0?C.menta:C.vermelho,bg:p.lucro>=0?C.claro:C.verCl},
            ].map(r=>(
              <div key={r.l} style={{background:r.bg,borderRadius:10,padding:"8px 10px"}}>
                <div style={{fontSize:10,color:r.c,fontWeight:700}}>{r.l}</div>
                <div style={{fontSize:14,fontWeight:900,color:r.c,marginTop:2}}>{r.v}</div>
              </div>
            ))}
          </div>
          {(p.bdjVend>0||p.kgVend>0||p.cxVend>0)&&(
            <div style={{display:"flex",gap:8}}>
              {p.bdjVend>0&&<span style={{fontSize:11,background:C.amaClr,color:C.amarelo,borderRadius:8,padding:"3px 8px",fontWeight:700}}>🫙 {p.bdjVend} bdj vendidas</span>}
              {p.kgVend>0&&<span style={{fontSize:11,background:C.azulCl,color:C.azul,borderRadius:8,padding:"3px 8px",fontWeight:700}}>⚖️ {p.kgVend} kg vendidos</span>}
              {p.cxVend>0&&<span style={{fontSize:11,background:C.roxoCl,color:C.roxo,borderRadius:8,padding:"3px 8px",fontWeight:700}}>📦 {p.cxVend} cx vendidas</span>}
            </div>
          )}
        </Card>
      ))}

      {/* Venda rápida bandejada */}
      <div style={{fontSize:13,fontWeight:800,color:C.texto,marginBottom:10,marginTop:4}}>⚡ Registrar venda bandejada</div>
      <Card>
        <Inp label="Data" type="date" value={form.data} onChange={(e:any)=>set("data",e.target.value)}/>
        <SelLabel label="Produto bandejado">
          <Sel value={form.produto} onChange={(e:any)=>set("produto",e.target.value)}>
            {prodsBdj.map(p=><option key={p.id} value={p.nome}>{p.emoji} {p.nome}</option>)}
          </Sel>
        </SelLabel>
        <div style={{fontSize:12,fontWeight:700,color:C.cinza,marginBottom:6}}>Unidade de venda</div>
        <div style={{display:"flex",background:C.cinzaCl,borderRadius:10,padding:3,marginBottom:12}}>
          {UNIDADES_VENDA.map(u=>(
            <button key={u} onClick={()=>set("unidade",u)} style={{flex:1,padding:"8px 4px",border:"none",borderRadius:8,fontWeight:700,fontSize:12,cursor:"pointer",background:form.unidade===u?C.branco:"transparent",color:form.unidade===u?corUn[u]:C.cinza,boxShadow:form.unidade===u?"0 1px 4px rgba(0,0,0,0.1)":"none"}}>
              {EMOJI_UN[u as keyof typeof EMOJI_UN]} {LABEL_UN[u as keyof typeof LABEL_UN]}
            </button>
          ))}
        </div>
        <ToggleAvulso val={form.cliente} onChange={(v:string)=>set("cliente",v)} tipo="cliente" contatos={state.contatos}/>
        <div style={{display:"flex",gap:10}}>
          <div style={{flex:1}}><Inp label={`Qtd (${LABEL_UN[form.unidade as keyof typeof LABEL_UN]})`} type="number" placeholder="0" value={form.qtd} onChange={(e:any)=>set("qtd",e.target.value)}/></div>
          <div style={{flex:1}}><Inp label={`R$ / ${LABEL_UN[form.unidade as keyof typeof LABEL_UN]}`} type="number" placeholder="0,00" value={form.precoUnit} onChange={(e:any)=>set("precoUnit",e.target.value)}/></div>
        </div>
        {total>0&&(
          <div style={{background:C.amaClr,borderRadius:10,padding:"8px 14px",marginBottom:8,display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:13,color:C.amarelo,fontWeight:600}}>Total</span>
            <span style={{fontSize:15,fontWeight:900,color:C.amarelo}}>{fmtBRL(total)}</span>
          </div>
        )}
        <Btn onClick={salvar} cor={C.amarelo}>Registrar Venda Bandejada</Btn>
      </Card>
    </div>
  );
}

// ── Tela Gastos ───────────────────────────────────────────────────────────────
const CATS=["Transporte","Embalagem","Funcionário","Frete","Alimentação","Outros"];
const ECAT:any={Transporte:"🚛",Embalagem:"📦",Funcionário:"👷",Frete:"🚚",Alimentação:"🍽️",Outros:"💸"};

function TelaGastos({state,dispatch}:any){
  const [form,setForm]=useState({data:fmtDate(new Date()),descricao:"",valor:"",categoria:"Outros"});
  const set=(k:string,v:any)=>setForm(f=>({...f,[k]:v}));
  const salvar=()=>{
    if(!form.descricao||!form.valor)return;
    dispatch({type:"ADD_GASTO",p:{id:uid(),...form,valor:Number(form.valor)}});
    setForm(f=>({...f,descricao:"",valor:""}));
  };
  return(
    <div style={{padding:16,paddingBottom:90}}>
      <div style={{fontSize:20,fontWeight:900,color:C.verde,marginBottom:16}}>💸 Registrar Gasto</div>
      <Card>
        <Inp label="Data" type="date" value={form.data} onChange={(e:any)=>set("data",e.target.value)}/>
        <Inp label="Descrição" type="text" placeholder="Ex: Frete do mercado..." value={form.descricao} onChange={(e:any)=>set("descricao",e.target.value)}/>
        <SelLabel label="Categoria">
          <Sel value={form.categoria} onChange={(e:any)=>set("categoria",e.target.value)}>
            {CATS.map(c=><option key={c} value={c}>{ECAT[c]} {c}</option>)}
          </Sel>
        </SelLabel>
        <Inp label="Valor (R$)" type="number" placeholder="0,00" value={form.valor} onChange={(e:any)=>set("valor",e.target.value)}/>
        <Btn onClick={salvar} cor={C.laranja}>Registrar Gasto</Btn>
      </Card>
      <div style={{fontSize:12,fontWeight:700,color:C.cinza,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Histórico</div>
      {state.gastos.length===0&&<div style={{textAlign:"center",color:C.cinza,padding:24,fontSize:13}}>Nenhum gasto registrado</div>}
      <Card style={{padding:"4px 16px"}}>
        {state.gastos.map((g:any)=>(
          <ItemLista key={g.id} emoji={ECAT[g.categoria]||"💸"} titulo={g.descricao}
            sub={`${fmtDateBR(g.data)} · ${g.categoria}`}
            valor={g.valor} corValor={C.laranja} onDel={()=>dispatch({type:"DEL_GASTO",id:g.id})}/>
        ))}
      </Card>
    </div>
  );
}

// ── Tela Contatos ─────────────────────────────────────────────────────────────
function TelaContatos({state,dispatch}:any){
  const [form,setForm]=useState({nome:"",tipo:"fornecedor",telefone:"",obs:""});
  const [filtro,setFiltro]=useState("todos");
  const set=(k:string,v:any)=>setForm(f=>({...f,[k]:v}));
  const salvar=()=>{
    if(!form.nome)return;
    dispatch({type:"ADD_CONTATO",p:{id:uid(),...form}});
    setForm({nome:"",tipo:"fornecedor",telefone:"",obs:""});
  };
  const lista=filtro==="todos"?state.contatos:state.contatos.filter((c:any)=>c.tipo===filtro);
  const totalContato=(nome:string,tipo:string)=>tipo==="fornecedor"
    ?state.compras.filter((c:any)=>c.fornecedor===nome).reduce((a:any,x:any)=>a+x.total,0)
    :state.vendas.filter((v:any)=>v.cliente===nome).reduce((a:any,x:any)=>a+x.total,0);

  return(
    <div style={{padding:16,paddingBottom:90}}>
      <div style={{fontSize:20,fontWeight:900,color:C.verde,marginBottom:16}}>👥 Contatos</div>
      <div style={{display:"flex",gap:10,marginBottom:16}}>
        <div style={{flex:1,background:C.roxoCl,borderRadius:12,padding:"12px",textAlign:"center"}}>
          <div style={{fontSize:22,fontWeight:900,color:C.roxo}}>{state.contatos.filter((c:any)=>c.tipo==="fornecedor").length}</div>
          <div style={{fontSize:11,color:C.roxo,fontWeight:700}}>🚜 Fornecedores</div>
        </div>
        <div style={{flex:1,background:C.claro,borderRadius:12,padding:"12px",textAlign:"center"}}>
          <div style={{fontSize:22,fontWeight:900,color:C.menta}}>{state.contatos.filter((c:any)=>c.tipo==="cliente").length}</div>
          <div style={{fontSize:11,color:C.menta,fontWeight:700}}>🛒 Clientes</div>
        </div>
      </div>
      <Card>
        <div style={{fontSize:13,fontWeight:800,color:C.texto,marginBottom:12}}>Adicionar contato</div>
        <div style={{display:"flex",background:C.cinzaCl,borderRadius:10,padding:3,marginBottom:12}}>
          {[{val:"fornecedor",label:"🚜 Fornecedor"},{val:"cliente",label:"🛒 Cliente"}].map(op=>(
            <button key={op.val} onClick={()=>set("tipo",op.val)} style={{flex:1,padding:"8px",border:"none",borderRadius:8,fontWeight:700,fontSize:13,cursor:"pointer",background:form.tipo===op.val?C.branco:"transparent",color:form.tipo===op.val?C.texto:C.cinza,boxShadow:form.tipo===op.val?"0 1px 4px rgba(0,0,0,0.1)":"none"}}>
              {op.label}
            </button>
          ))}
        </div>
        <Inp label="Nome" type="text" placeholder={form.tipo==="fornecedor"?"Ex: Zé da Roça":"Ex: Mercado do João"} value={form.nome} onChange={(e:any)=>set("nome",e.target.value)}/>
        <Inp label="Telefone (opcional)" type="tel" placeholder="(00) 00000-0000" value={form.telefone} onChange={(e:any)=>set("telefone",e.target.value)}/>
        <Inp label="Observação (opcional)" type="text" placeholder="Ex: entrega toda segunda" value={form.obs} onChange={(e:any)=>set("obs",e.target.value)}/>
        <Btn onClick={salvar} cor={form.tipo==="fornecedor"?C.roxo:C.menta}>Salvar {form.tipo==="fornecedor"?"Fornecedor":"Cliente"}</Btn>
      </Card>
      <div style={{display:"flex",gap:8,marginBottom:10}}>
        {[["todos","Todos"],["fornecedor","Fornecedores"],["cliente","Clientes"]].map(([v,l])=>(
          <button key={v} onClick={()=>setFiltro(v)} style={{padding:"5px 12px",borderRadius:20,border:"none",fontWeight:700,fontSize:12,cursor:"pointer",background:filtro===v?C.menta:C.branco,color:filtro===v?C.branco:C.cinza,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
            {l}
          </button>
        ))}
      </div>
      {lista.length===0&&<div style={{textAlign:"center",color:C.cinza,padding:24,fontSize:13}}>Nenhum contato cadastrado</div>}
      {lista.map((c:any)=>{
        const tot=totalContato(c.nome,c.tipo); const iF=c.tipo==="fornecedor";
        return(
          <Card key={c.id} style={{padding:"14px 16px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                  <span style={{fontSize:20}}>{iF?"🚜":"🛒"}</span>
                  <span style={{fontWeight:800,fontSize:15,color:C.texto}}>{c.nome}</span>
                  <span style={{fontSize:9,fontWeight:700,background:iF?C.roxoCl:C.claro,color:iF?C.roxo:C.menta,borderRadius:6,padding:"1px 7px"}}>{iF?"Fornecedor":"Cliente"}</span>
                </div>
                {c.telefone&&<div style={{fontSize:12,color:C.cinza,marginLeft:28}}>📞 {c.telefone}</div>}
                {c.obs&&<div style={{fontSize:12,color:C.cinza,marginLeft:28,marginTop:2}}>💬 {c.obs}</div>}
                {tot>0&&<div style={{marginLeft:28,marginTop:6,fontSize:12,fontWeight:700,color:iF?C.roxo:C.menta}}>{iF?`Comprado: ${fmtBRL(tot)}`:`Vendido: ${fmtBRL(tot)}`}</div>}
              </div>
              <button onClick={()=>dispatch({type:"DEL_CONTATO",id:c.id})} style={{background:"none",border:"none",color:C.vermelho,fontSize:12,cursor:"pointer",padding:0}}>remover</button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ── Tela Relatório Diário ─────────────────────────────────────────────────────
function TelaRelatorio({state}:any){
  const [dataSel,setDataSel]=useState(fmtDate(new Date()));
  const [copiado,setCopiado]=useState(false);
  const cD=state.compras.filter((x:any)=>x.data===dataSel);
  const vD=state.vendas.filter((x:any)=>x.data===dataSel);
  const gD=state.gastos.filter((x:any)=>x.data===dataSel);
  const tC=cD.reduce((a:any,x:any)=>a+x.total,0);
  const tV=vD.reduce((a:any,x:any)=>a+x.total,0);
  const tG=gD.reduce((a:any,x:any)=>a+x.valor,0);
  const lucro=tV-tC-tG;
  const temDados=cD.length+vD.length+gD.length>0;

  const gerarTexto=()=>{
    const L:string[]=[];
    L.push("🌿 RELATÓRIO DIÁRIO — HORTAFRESH");
    L.push(`📅 Data: ${fmtDateBR(dataSel)}`);
    L.push("─".repeat(32));
    if(cD.length){
      L.push("\n📦 COMPRAS");
      cD.forEach((c:any)=>L.push(`  • ${c.produto}: ${c.qtdCx} cx × ${fmtBRL(c.precoCx)} = ${fmtBRL(c.total)}${c.fornecedor?` (${c.fornecedor})`:""}`));
      L.push(`  Total compras: ${fmtBRL(tC)}`);
    }
    if(vD.length){
      L.push("\n💰 VENDAS");
      vD.forEach((v:any)=>L.push(`  • ${v.produto}: ${v.qtd} ${v.unidade} × ${fmtBRL(v.precoUnit)} = ${fmtBRL(v.total)}${v.cliente?` (${v.cliente})`:""}`));
      L.push(`  Total vendas: ${fmtBRL(tV)}`);
    }
    if(gD.length){
      L.push("\n💸 GASTOS");
      gD.forEach((g:any)=>L.push(`  • ${g.descricao} [${g.categoria}]: ${fmtBRL(g.valor)}`));
      L.push(`  Total gastos: ${fmtBRL(tG)}`);
    }
    L.push("\n"+"─".repeat(32));
    L.push("📊 RESULTADO DO DIA");
    L.push(`  Vendas:  ${fmtBRL(tV)}`);
    L.push(`  Compras: - ${fmtBRL(tC)}`);
    L.push(`  Gastos:  - ${fmtBRL(tG)}`);
    L.push(`  ${"─".repeat(18)}`);
    L.push(`  Lucro:   ${fmtBRL(lucro)} ${lucro>=0?"✅":"⚠️"}`);
    return L.join("\n");
  };

  const copiar=()=>{
    const txt=gerarTexto();
    if(navigator.clipboard){navigator.clipboard.writeText(txt).then(()=>{setCopiado(true);setTimeout(()=>setCopiado(false),2500);});}
    else{const el=document.createElement("textarea");el.value=txt;document.body.appendChild(el);el.select();document.execCommand("copy");document.body.removeChild(el);setCopiado(true);setTimeout(()=>setCopiado(false),2500);}
  };

  return(
    <div style={{padding:16,paddingBottom:90}}>
      <div style={{fontSize:20,fontWeight:900,color:C.verde,marginBottom:4}}>📄 Relatório Diário</div>
      <div style={{fontSize:12,color:C.cinza,marginBottom:16}}>Gere e copie o relatório do dia para WhatsApp</div>
      <Card><Inp label="Data do relatório" type="date" value={dataSel} onChange={(e:any)=>setDataSel(e.target.value)}/></Card>
      {!temDados?(
        <div style={{textAlign:"center",color:C.cinza,padding:"32px 20px"}}>
          <div style={{fontSize:48}}>📭</div>
          <div style={{fontWeight:700,marginTop:12}}>Sem movimentações</div>
          <div style={{fontSize:13,marginTop:4}}>Nenhum dado para {fmtDateBR(dataSel)}</div>
        </div>
      ):(
        <>
          <div style={{display:"flex",gap:10,marginBottom:12}}>
            <Stat label="Compras" valor={fmtBRL(tC)} cor={C.roxo}    icon="📦"/>
            <Stat label="Vendas"  valor={fmtBRL(tV)} cor={C.menta}   icon="💰"/>
            <Stat label="Gastos"  valor={fmtBRL(tG)} cor={C.laranja} icon="💸"/>
          </div>
          <Card style={{background:lucro>=0?C.claro:C.verCl,border:`2px solid ${lucro>=0?C.menta:C.vermelho}`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:15,fontWeight:800,color:C.texto}}>Lucro do dia</span>
              <span style={{fontSize:22,fontWeight:900,color:lucro>=0?C.menta:C.vermelho}}>{fmtBRL(lucro)}</span>
            </div>
          </Card>
          {vD.length>0&&(
            <Card>
              <div style={{fontSize:12,fontWeight:700,color:C.menta,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>💰 Vendas</div>
              {vD.map((v:any)=>{
                const p=PRODUTOS.find((x)=>x.nome===v.produto);
                return(
                  <div key={v.id} style={{padding:"8px 0",borderBottom:`1px solid ${C.cinzaCl}`}}>
                    <div style={{display:"flex",justifyContent:"space-between"}}>
                      <span style={{fontSize:13,fontWeight:700}}>{p?.emoji} {v.produto}</span>
                      <span style={{fontSize:13,fontWeight:800,color:C.menta}}>{fmtBRL(v.total)}</span>
                    </div>
                    <div style={{fontSize:11,color:C.cinza}}>{v.qtd} {v.unidade} × {fmtBRL(v.precoUnit)}{v.cliente?` · ${v.cliente}`:""}</div>
                  </div>
                );
              })}
            </Card>
          )}
          <Card style={{background:"#1C2B1A"}}>
            <div style={{fontSize:11,fontWeight:700,color:C.lima,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Prévia</div>
            <pre style={{fontSize:10,color:"#a3e6b3",margin:0,whiteSpace:"pre-wrap",lineHeight:1.6,fontFamily:"monospace"}}>{gerarTexto()}</pre>
          </Card>
          <button onClick={copiar} style={{width:"100%",padding:"16px",borderRadius:14,border:"none",background:copiado?C.menta:C.verde,color:C.branco,fontWeight:800,fontSize:16,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,transition:"background 0.3s"}}>
            {copiado?"✅ Copiado! Cole no WhatsApp":"📋 Copiar relatório"}
          </button>
          <div style={{textAlign:"center",fontSize:11,color:C.cinza,marginTop:8}}>Cole direto no WhatsApp ou e-mail</div>
        </>
      )}
    </div>
  );
}

// ── Tela Fechamento Semanal ───────────────────────────────────────────────────
function TelaFechamento({state}:any){
  const tC=state.compras.reduce((a:any,x:any)=>a+x.total,0);
  const tV=state.vendas.reduce((a:any,x:any)=>a+x.total,0);
  const tG=state.gastos.reduce((a:any,x:any)=>a+x.valor,0);
  const lucro=tV-tC-tG;
  const margem=tV>0?(lucro/tV*100).toFixed(1):0;

  const porProd:any={};
  PRODUTOS.forEach(p=>{porProd[p.nome]={comp:0,vend:0,cxC:0,qtdV:0,unV:{cx:0,bdj:0,kg:0},emoji:p.emoji,tipo:p.tipo};});
  state.compras.forEach((c:any)=>{if(porProd[c.produto]){porProd[c.produto].comp+=c.total;porProd[c.produto].cxC+=c.qtdCx;}});
  state.vendas.forEach((v:any)=>{if(porProd[v.produto]){porProd[v.produto].vend+=v.total;porProd[v.produto].qtdV+=v.qtd;porProd[v.produto].unV[v.unidade]=(porProd[v.produto].unV[v.unidade]||0)+v.qtd;}});
  const ativos=Object.entries(porProd).filter(([,v]:any)=>v.comp>0||v.vend>0);

  const porCat:any={};
  state.gastos.forEach((g:any)=>{porCat[g.categoria]=(porCat[g.categoria]||0)+g.valor;});

  const porCli:any={};
  state.vendas.forEach((v:any)=>{if(v.cliente)porCli[v.cliente]=(porCli[v.cliente]||0)+v.total;});
  const topCli=Object.entries(porCli).sort((a:any,b:any)=>b[1]-a[1]).slice(0,3) as any[];

  const porForn:any={};
  state.compras.forEach((c:any)=>{if(c.fornecedor)porForn[c.fornecedor]=(porForn[c.fornecedor]||0)+c.total;});
  const topForn=Object.entries(porForn).sort((a:any,b:any)=>b[1]-a[1]).slice(0,3) as any[];

  const semDados=state.compras.length===0&&state.vendas.length===0&&state.gastos.length===0;

  return(
    <div style={{padding:16,paddingBottom:90}}>
      <div style={{fontSize:20,fontWeight:900,color:C.verde,marginBottom:4}}>📋 Fechamento Semanal</div>
      <div style={{fontSize:12,color:C.cinza,marginBottom:16}}>{fmtDateBR(state.semana.inicio)} – {fmtDateBR(state.semana.fim)}</div>

      <Card style={{background:lucro>=0?`linear-gradient(135deg,${C.verde},${C.menta})`:`linear-gradient(135deg,#7f1d1d,${C.vermelho})`,color:C.branco}}>
        <div style={{fontSize:11,fontWeight:700,color:"rgba(255,255,255,0.65)",letterSpacing:1.5,textTransform:"uppercase"}}>Resultado da semana</div>
        <div style={{fontSize:40,fontWeight:900,marginTop:6,letterSpacing:-1}}>{fmtBRL(lucro)}</div>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.7)",marginTop:4}}>Margem de {margem}% sobre as vendas</div>
      </Card>

      <Card>
        <div style={{fontSize:11,fontWeight:700,color:C.cinza,marginBottom:10,textTransform:"uppercase",letterSpacing:1}}>Resumo financeiro</div>
        {[{l:"Total Vendas",v:tV,c:C.menta,s:"+"},{l:"Total Compras",v:tC,c:C.roxo,s:"−"},{l:"Total Gastos",v:tG,c:C.laranja,s:"−"}].map(r=>(
          <div key={r.l} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${C.cinzaCl}`}}>
            <span style={{fontSize:13,color:C.texto}}>{r.l}</span>
            <span style={{fontSize:14,fontWeight:800,color:r.c}}>{r.s} {fmtBRL(r.v)}</span>
          </div>
        ))}
        <div style={{display:"flex",justifyContent:"space-between",padding:"12px 0 0"}}>
          <span style={{fontSize:15,fontWeight:800,color:C.texto}}>Lucro líquido</span>
          <span style={{fontSize:18,fontWeight:900,color:lucro>=0?C.menta:C.vermelho}}>{fmtBRL(lucro)}</span>
        </div>
      </Card>

      {/* Vendas por modalidade */}
      <Card>
        <div style={{fontSize:11,fontWeight:700,color:C.cinza,marginBottom:10,textTransform:"uppercase",letterSpacing:1}}>Vendas por modalidade</div>
        {[
          {l:"📦 Caixas",v:state.vendas.filter((x:any)=>x.unidade==="cx").reduce((a:any,x:any)=>a+x.total,0),c:C.roxo},
          {l:"🫙 Bandejas",v:state.vendas.filter((x:any)=>x.unidade==="bdj").reduce((a:any,x:any)=>a+x.total,0),c:C.amarelo},
          {l:"⚖️ Quilos",v:state.vendas.filter((x:any)=>x.unidade==="kg").reduce((a:any,x:any)=>a+x.total,0),c:C.azul},
        ].map(r=>(
          <div key={r.l} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${C.cinzaCl}`}}>
            <span style={{fontSize:13,color:C.texto}}>{r.l}</span>
            <span style={{fontSize:13,fontWeight:800,color:r.c}}>{fmtBRL(r.v)}</span>
          </div>
        ))}
      </Card>

      {topCli.length>0&&(
        <Card>
          <div style={{fontSize:11,fontWeight:700,color:C.menta,marginBottom:10,textTransform:"uppercase",letterSpacing:1}}>🛒 Melhores clientes</div>
          {topCli.map(([nome,val]:any,i:number)=>(
            <div key={nome} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${C.cinzaCl}`}}>
              <span style={{fontSize:13,color:C.texto}}>{["🥇","🥈","🥉"][i]} {nome}</span>
              <span style={{fontSize:13,fontWeight:800,color:C.menta}}>{fmtBRL(val)}</span>
            </div>
          ))}
        </Card>
      )}

      {topForn.length>0&&(
        <Card>
          <div style={{fontSize:11,fontWeight:700,color:C.roxo,marginBottom:10,textTransform:"uppercase",letterSpacing:1}}>🚜 Principais fornecedores</div>
          {topForn.map(([nome,val]:any)=>(
            <div key={nome} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${C.cinzaCl}`}}>
              <span style={{fontSize:13,color:C.texto}}>{nome}</span>
              <span style={{fontSize:13,fontWeight:800,color:C.roxo}}>{fmtBRL(val)}</span>
            </div>
          ))}
        </Card>
      )}

      {ativos.length>0&&(
        <Card>
          <div style={{fontSize:11,fontWeight:700,color:C.cinza,marginBottom:10,textTransform:"uppercase",letterSpacing:1}}>Por produto</div>
          {ativos.map(([nome,v]:any)=>{
            const saldo=v.vend-v.comp;
            return(
              <div key={nome} style={{padding:"10px 0",borderBottom:`1px solid ${C.cinzaCl}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}>
                    <span style={{fontSize:18}}>{v.emoji}</span>
                    <div>
                      <div style={{fontSize:13,fontWeight:700,color:C.texto}}>{nome}</div>
                      <div style={{display:"flex",gap:6,marginTop:2}}>
                        {v.unV.cx>0&&<span style={{fontSize:10,background:C.roxoCl,color:C.roxo,borderRadius:5,padding:"1px 5px",fontWeight:700}}>{v.unV.cx} cx</span>}
                        {v.unV.bdj>0&&<span style={{fontSize:10,background:C.amaClr,color:C.amarelo,borderRadius:5,padding:"1px 5px",fontWeight:700}}>{v.unV.bdj} bdj</span>}
                        {v.unV.kg>0&&<span style={{fontSize:10,background:C.azulCl,color:C.azul,borderRadius:5,padding:"1px 5px",fontWeight:700}}>{v.unV.kg} kg</span>}
                      </div>
                    </div>
                  </div>
                  <span style={{fontSize:14,fontWeight:800,color:saldo>=0?C.menta:C.vermelho}}>{fmtBRL(saldo)}</span>
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {Object.keys(porCat).length>0&&(
        <Card>
          <div style={{fontSize:11,fontWeight:700,color:C.cinza,marginBottom:10,textTransform:"uppercase",letterSpacing:1}}>Gastos por categoria</div>
          {Object.entries(porCat).sort((a:any,b:any)=>b[1]-a[1]).map(([cat,val]:any)=>(
            <div key={cat} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${C.cinzaCl}`}}>
              <span style={{fontSize:13,color:C.texto}}>{ECAT[cat]} {cat}</span>
              <span style={{fontSize:13,fontWeight:800,color:C.laranja}}>{fmtBRL(val)}</span>
            </div>
          ))}
        </Card>
      )}

      {semDados&&(
        <div style={{textAlign:"center",color:C.cinza,padding:"40px 20px"}}>
          <div style={{fontSize:48}}>📭</div>
          <div style={{fontWeight:700,marginTop:12}}>Nenhum dado ainda</div>
          <div style={{fontSize:13,marginTop:4}}>Registre compras, vendas e gastos para ver o fechamento</div>
        </div>
      )}
    </div>
  );
}

// ── App Principal ─────────────────────────────────────────────────────────────
export default function App(){
  const [aba,setAba]=useState("resumo");
  const [state,dispatch]=useReducer(reducer,estadoInicial);
  const telas:any={resumo:TelaResumo,compras:TelaCompras,vendas:TelaVendas,bandeja:TelaBandeja,gastos:TelaGastos,contatos:TelaContatos,relatorio:TelaRelatorio,fechamento:TelaFechamento};
  const Tela=telas[aba];
  return(
    <div style={{fontFamily:"'Segoe UI',system-ui,sans-serif",background:C.creme,minHeight:"100vh",maxWidth:430,margin:"0 auto",position:"relative"}}>
      <div style={{paddingBottom:70}}><Tela state={state} dispatch={dispatch}/></div>
      <TabBar aba={aba} setAba={setAba}/>
    </div>
  );
}
