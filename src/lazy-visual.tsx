// Keep the usable illustrated scene on screen while optional 3D code loads.
// A failed chunk never disables the surrounding activity or alters player state.
import React,{Suspense,type ReactNode} from 'react';
import {playtest} from './analytics';
class VisualBoundary extends React.Component<{children:ReactNode;fallback:ReactNode;errorFallback:ReactNode;onError?:()=>void},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){playtest.record('sceneErrors');playtest.record('illustratedScenes');this.props.onError?.()}
 render(){return this.state.failed?this.props.errorFallback:this.props.children}
}
export function LazyVisual({children,fallback,lang,onError}:{children:ReactNode;fallback:ReactNode;lang:'en'|'id';onError?:()=>void}){
 return <VisualBoundary fallback={fallback} errorFallback={<div className="lazy-visual">{fallback}<span className="lazy-visual-status" role="status">{lang==='id'?'3D tidak tersedia · lanjut bermain':'3D unavailable · keep playing'}</span></div>} onError={onError}><Suspense fallback={<div className="lazy-visual">{fallback}<span className="lazy-visual-status" role="status">{lang==='id'?'Menyiapkan tampilan 3D…':'Preparing 3D view…'}</span></div>}>{children}</Suspense></VisualBoundary>
}
