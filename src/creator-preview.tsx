import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {CreatorStudio} from './creator';
import type {Lang} from './state';
import './styles.css';
function Review(){
 const [lang,setLang]=useState<Lang>('id');
 return <main className="app"><header><div className="brand"><span className="logo">☾<i>✦</i></span><span>little muslim<span className="brand-bottom">WORLD</span></span></div><button className="small-action" aria-label={lang==='id'?'Ubah bahasa':'Change language'} onClick={()=>{const next=lang==='id'?'en':'id';setLang(next);document.documentElement.lang=next}}>{lang.toUpperCase()}</button></header><CreatorStudio lang={lang} previewOnly onExit={()=>{}} onStart={()=>{}}/><footer><span>Little Muslim World · {lang==='id'?'Pratinjau data fiktif':'Fictional data preview'}</span><span className="version">V0.10.2</span></footer></main>
}
createRoot(document.getElementById('root')!).render(<Review/>)
