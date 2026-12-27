import {POSTCARD_THEMES,POSTCARD_GREETINGS,type PostcardModel} from './family';
import {PALETTES,type DecorId} from './progression';
import {PORTRAITS,VILLAGE_ART} from './rig';
export const POSTCARD_SIZE={width:1200,height:900} as const;
export const POSTCARD_FILENAME='little-muslim-world-village.png';
const loadImage=(src:string)=>new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Local artwork could not load'));image.src=src});
function rounded(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function rect(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,color:string){c.fillStyle=color;rounded(c,x,y,w,h,r);c.fill()}
function circle(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
function cover(c:CanvasRenderingContext2D,image:HTMLImageElement,x:number,y:number,w:number,h:number){const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight),sw=w/scale,sh=h/scale;c.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,x,y,w,h)}
function poly(c:CanvasRenderingContext2D,points:[number,number][],color:string){c.beginPath();for(const [i,[x,y]] of points.entries())i?c.lineTo(x,y):c.moveTo(x,y);c.closePath();c.fillStyle=color;c.fill()}
function star(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string){poly(c,Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,R=i%2?r*.45:r;return [x+Math.cos(a)*R,y+Math.sin(a)*R]}),color)}
// Original small vector-style raster stickers. Fixed art vocabulary, no platform emoji needed.
function decor(c:CanvasRenderingContext2D,id:DecorId,x:number,y:number,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);
 if(id==='flower'){rect(c,-12,3,24,19,5,'#BD7855');rect(c,-3,-13,6,20,2,'#477C53');for(let i=0;i<5;i++)circle(c,Math.cos(i*Math.PI*2/5)*10,-16+Math.sin(i*Math.PI*2/5)*10,8,'#F6E7B8');circle(c,0,-16,7,'#DAA844')}
 else if(id==='lantern'){rect(c,-13,-20,26,41,8,'#E6AE52');rect(c,-9,-23,18,5,2,'#936138');rect(c,-9,20,18,5,2,'#936138');rect(c,-7,-14,14,29,5,'#FFF0B4');rect(c,-2,-14,4,29,2,'#D79941');}
 else if(id==='tree'){rect(c,-4,0,8,25,2,'#9C6C45');circle(c,0,-8,16,'#789F65');circle(c,-12,0,12,'#588054');circle(c,12,-1,12,'#92B47B');circle(c,-4,-10,4,'#E5D18C')}
 else if(id==='bench'){rect(c,-21,-11,42,9,3,'#B98155');rect(c,-21,5,42,9,3,'#DCA06B');rect(c,-16,13,5,10,2,'#896048');rect(c,11,13,5,10,2,'#896048');rect(c,-16,-3,5,9,1,'#896048');rect(c,11,-3,5,9,1,'#896048')}
 else if(id==='star'){rect(c,-14,17,28,7,3,'#B38A56');star(c,0,-3,23,'#EFC45E');star(c,-2,-4,13,'#FBE7A7')}
 else if(id==='fountain'){rect(c,-22,9,44,14,7,'#8CBAAF');rect(c,-19,9,38,7,3,'#81CDD9');rect(c,-4,-11,8,24,3,'#B9C7BE');circle(c,0,-15,7,'#80CAD9');c.strokeStyle='#81C8D7';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(0,-12);c.quadraticCurveTo(-21,-25,-18,4);c.moveTo(0,-12);c.quadraticCurveTo(21,-25,18,4);c.stroke()}
 else{rect(c,-20,11,40,11,3,'#8D9EB9');rect(c,-18,1,34,11,3,'#E2B56D');rect(c,-21,-9,36,11,3,'#7EA99B');rect(c,-15,-19,32,11,3,'#AE96BF');for(const yy of [-14,-4,6,16])rect(c,0,yy,14,2,1,'#FCF3D9')}
 c.restore();
}
function fitText(c:CanvasRenderingContext2D,text:string,x:number,y:number,maxWidth:number,size:number,weight='700'){
 for(let s=size;s>=20;s-=2){c.font=weight+' '+s+'px system-ui, sans-serif';if(c.measureText(text).width<=maxWidth)break}c.fillText(text,x,y,maxWidth)
}
/** Renders exactly the sanitized cosmetic model, never the underlying save or DOM. */
export async function renderPostcard(model:PostcardModel):Promise<Blob>{
 const theme=POSTCARD_THEMES.find(t=>t.id===model.theme)??POSTCARD_THEMES[0],greeting=POSTCARD_GREETINGS.find(x=>x.id===model.greeting)??POSTCARD_GREETINGS[0],indonesian=model.language==='id';
 const [village,portrait]=await Promise.all([loadImage(VILLAGE_ART),loadImage(PORTRAITS[model.avatar])]);
 const canvas=document.createElement('canvas');canvas.width=POSTCARD_SIZE.width;canvas.height=POSTCARD_SIZE.height;
 const c=canvas.getContext('2d');if(!c)throw new Error('Canvas unavailable');
 c.fillStyle=theme.background;c.fillRect(0,0,1200,900);
 c.strokeStyle=theme.accent;c.lineWidth=2;rounded(c,22,22,1156,856,32);c.stroke();
 c.textAlign='left';c.fillStyle=theme.ink;c.font='700 19px system-ui, sans-serif';c.fillText('LITTLE MUSLIM WORLD',55,57);
 c.fillStyle=theme.accent;star(c,1129,49,13,theme.accent);star(c,1099,67,6,theme.accent);
 c.fillStyle=theme.ink;fitText(c,greeting.text[model.language],55,112,1080,45);
 c.save();rounded(c,48,140,1104,520,28);c.clip();cover(c,village,48,140,1104,520);c.restore();
 // No screenshot or capture of the child/device. Fictional avatar portrait + selected accessory colour.
 const palette=PALETTES.find(x=>x.id===model.palette)??PALETTES[0];circle(c,145,570,76,'#FFF5DE');circle(c,145,570,70,palette.color);
 c.save();c.beginPath();c.arc(145,570,62,0,Math.PI*2);c.clip();cover(c,portrait,83,508,124,124);c.restore();
 if(model.accessory!=='none'){circle(c,198,618,21,palette.color);if(model.accessory==='badge')star(c,198,618,14,'#FDE7A0');else rect(c,186,610,24,18,5,'#FFF4D8')}
 // Carefully distinct from a real-time screenshot: decorative stickers represent the selected placements.
 rect(c,48,675,1104,162,23,theme.panel);
 c.fillStyle=theme.ink;c.font='700 22px system-ui, sans-serif';c.fillText(indonesian?'Kenang-kenangan desaku':'My village keepsakes',69,709);
 const items=model.placed.map(p=>p.item);if(items.length===0){c.fillStyle=theme.ink;c.font='500 18px system-ui, sans-serif';c.fillText(indonesian?'Sebuah desa kecil penuh kehangatan':'A little village full of warmth',69,759)}
 else items.forEach((item,i)=>{const x=110+i*102;circle(c,x,778,35,theme.background);decor(c,item,x,778,.96)});
 // Garden lanterns shown as up to five little art symbols, no number or score.
 for(let i=0;i<model.lanterns;i++)decor(c,'lantern',1085-i*38,778,.57);
 c.fillStyle=theme.ink;c.font='600 18px system-ui, sans-serif';c.textAlign='center';c.fillText('Little Hearts. Big Kindness.',600,865);
 const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(value=>value&&value.type==='image/png'?resolve(value):reject(new Error('PNG unavailable')),'image/png'));return blob;
}
