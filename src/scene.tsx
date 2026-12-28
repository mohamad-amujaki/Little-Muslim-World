import React,{createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {renderProfile,type Quality} from './visual';
import {lightProfile,type StudioLighting} from './lighting';
import type {Mood} from './village-mood';
const RenderContext=createContext({detail:true,active:true});
export const useRenderSettings=()=>useContext(RenderContext);

class Boundary extends React.Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?this.props.fallback:this.props.children}
}
function CameraFit({runner,framing,studio=false}:{runner:boolean;framing:[number,number];studio?:boolean}) {
  const {camera,size,invalidate}=useThree();
  useEffect(()=>{
    if(camera instanceof THREE.OrthographicCamera) {
      camera.zoom=Math.min(size.width/framing[0],size.height/framing[1]);camera.lookAt(0,studio?.80:.2,0);
    } else if(camera instanceof THREE.PerspectiveCamera && runner){
      camera.fov=size.width/size.height<.85?64:51;camera.lookAt(0,.2,-4);
    }
    camera.updateProjectionMatrix();invalidate();
  },[camera,size.width,size.height,runner,framing[0],framing[1],invalidate,studio]);
  return null;
}
function ContextGuard({onLost}:{onLost:()=>void}) {
  const gl=useThree(s=>s.gl);
  useEffect(()=>{const c=gl.domElement;const lost=(e:Event)=>{e.preventDefault();onLost()};c.addEventListener('webglcontextlost',lost);return()=>c.removeEventListener('webglcontextlost',lost)},[gl,onLost]);
  return null;
}
type Stats={fps:number;calls:number;triangles:number;dpr:number};
function PerfSampler({onStats}:{onStats:(stats:Stats)=>void}){
 const tally=useRef({frames:0,seconds:0});
 useFrame(({gl},dt)=>{if(dt<=0||dt>1){tally.current={frames:0,seconds:0};return}const a=tally.current;a.frames++;a.seconds+=dt;if(a.seconds>=1){onStats({fps:Math.round(a.frames/a.seconds),calls:gl.info.render.calls,triangles:gl.info.render.triangles,dpr:gl.getPixelRatio()});tally.current={frames:0,seconds:0}}});
 return null;
}
function LiveScene({children,runner=false,motion=false,active=true,quality='auto',framing=[12.5,10],fallback=null,studio=false,lighting='cinematic',environment}:{children:ReactNode;runner?:boolean;motion?:boolean;active?:boolean;quality?:Quality;framing?:[number,number];fallback?:ReactNode;studio?:boolean;lighting?:StudioLighting;environment?:Mood}){
  const [width,setWidth]=useState(()=>window.innerWidth),[visible,setVisible]=useState(()=>!document.hidden),[lost,setLost]=useState(false),[inView,setInView]=useState(true);const host=useRef<HTMLDivElement>(null);const debug=useRef(new URLSearchParams(window.location.search).has("perf"));const [stats,setStats]=useState<Stats|null>(null);
  useEffect(()=>{if(!host.current||!window.IntersectionObserver)return;const observer=new IntersectionObserver(entries=>setInView(entries[0]?.isIntersecting??true),{threshold:0.01});observer.observe(host.current);return()=>observer.disconnect()},[]);
  useEffect(()=>{const resize=()=>setWidth(window.innerWidth);const visibility=()=>setVisible(!document.hidden);window.addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);return()=>{window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility)}},[]);
  const p=renderProfile(quality,width);const l={...lightProfile(studio,lighting),...environment};const running=active&&visible&&inView&&!motion;
  if(lost||p.illustrated)return <>{fallback}</>;
  return <div ref={host} className="scene-host" style={environment?{background:environment.backdrop}:undefined}><Canvas shadows={p.shadows} dpr={[1,p.dpr]} frameloop={running?'always':'demand'} orthographic={!runner}
    camera={runner?{position:[0,5.1,9.6],fov:52,near:.1,far:70}:{position:studio?[3,2.0,9]:[9,10.5,13],zoom:45,near:.1,far:100}}
    gl={{antialias:p.detail,alpha:true,powerPreference:p.detail?'default':'low-power'}}>
    <ambientLight intensity={l.ambient}/><hemisphereLight args={[l.sky,l.ground,l.hemisphere]}/>
    <directionalLight castShadow={p.shadows} position={l.keyPosition} color={l.key} intensity={l.keyIntensity} shadow-mapSize={[1024,1024]} shadow-camera-left={-l.shadowExtent} shadow-camera-right={l.shadowExtent} shadow-camera-top={l.shadowExtent} shadow-camera-bottom={-l.shadowExtent} shadow-bias={-.0006} shadow-normalBias={l.shadowNormalBias}/>
    <directionalLight position={studio?[2.5,2.8,-3]:[5,3,-6]} intensity={l.rimIntensity} color={l.rim}/>
    {studio&&<directionalLight position={[3,1.6,4]} color={l.fill} intensity={l.fillIntensity}/>}
    <CameraFit runner={runner} framing={framing} studio={studio}/><ContextGuard onLost={()=>setLost(true)}/><RenderContext.Provider value={{detail:p.detail,active:active&&visible&&inView}}>{children}</RenderContext.Provider>{debug.current&&running&&<PerfSampler onStats={setStats}/>}
  </Canvas>{debug.current&&<output className="performance-hud">{!running?"Paused":stats?`~${stats.fps} FPS · ${stats.calls} calls · ${stats.triangles.toLocaleString()} tris · DPR ${stats.dpr}`:"Sampling…"} · {p.detail?"Detail":"Eco"}</output>}</div>
}
export function SceneCanvas(props:React.ComponentProps<typeof LiveScene>){return <Boundary fallback={props.fallback}><LiveScene {...props}/></Boundary>}
