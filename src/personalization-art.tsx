import {PADS,decorById,paletteById,accessoryById,type Look,type Personalization} from './progression';
import type {Lang} from './state';
export function mapPoint(p:{x:number;z:number}){return {left:((p.x+8.2)/16.4*100)+'%',top:((p.z+6.5)/13*100)+'%'}}
export function MapPersonalDecor({value,lang}:{value:Personalization;lang:Lang}){return <>{PADS.map(p=>{const item=decorById(value.placements[p.id]);return item&&<span className="map-personal-decoration" role="img" aria-label={item.name[lang]+' · '+p.name[lang]} key={p.id} style={mapPoint(p)}>{item.icon}</span>})}</>}
export function PortraitLook({look,lang}:{look:Look;lang:Lang}){const item=accessoryById(look.accessory),palette=paletteById(look.palette);return item&&item.id!=='none'?<span className="portrait-look" style={{background:palette?.color}} role="img" aria-label={item.name[lang]+' · '+palette?.name[lang]}>{item.icon}</span>:null}
