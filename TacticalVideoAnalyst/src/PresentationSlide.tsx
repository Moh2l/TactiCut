import { useEffect, useId, useRef, useState, type FocusEvent, type MouseEvent, type PointerEvent } from 'react';
import { Activity, AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowRight, ArrowUp, Bold, BringToFront, Circle, ChartNoAxesCombined, Copy, Clock, Crosshair, Flag, Footprints, Gauge, Goal, Group, Handshake, Hexagon, ImagePlus, Italic, Lightbulb, List, ListOrdered, Magnet, Minus, Palette, Pentagon, Redo2, Route, SendToBack, Shield, Shapes, Star, Square, Target, Timer, Trash2, Trophy, Triangle, Type, Underline, Undo2, Ungroup, Users, Zap } from 'lucide-react';

export type SlideElement = {
  id:string;
  kind:'text'|'list'|'image'|'icon'|'frame'|'shape';
  content:string;
  x:number;
  y:number;
  width:number;
  height?:number;
  fontSize:number;
  color:string;
  bold?:boolean;
  italic?:boolean;
  underline?:boolean;
  fontFamily?:string;
  zIndex?:number;
  groupId?:string;
  shapeType?:'line'|'arrow'|'circle'|'rectangle'|'triangle'|'pentagon'|'hexagon';
  opacity?:number;
  listStyle?:'disc'|'circle'|'square'|'number';
  lineStyle?:'solid'|'dashed'|'dots'; lineWeight?:'thin'|'medium'|'thick';
  lineStartX?:number; lineStartY?:number; lineEndX?:number; lineEndY?:number;
};

export type PresentationSlide = {
  id:string;
  type:'video'|'classic';
  clipId?:string;
  edited?:boolean;
  title:string;
  subtitle:string;
  body:string;
  image?:string;
  imageZoom?:number;
  imagePositionX?:number;
  imagePositionY?:number;
  titleX?:number; titleY?:number; subtitleX?:number; subtitleY?:number; bodyX?:number; bodyY?:number; iconX?:number; iconY?:number;
  titleFontSize?:number; subtitleFontSize?:number; bodyFontSize?:number; iconSize?:number;
  titleScale?:number; subtitleScale?:number; bodyScale?:number; iconScale?:number;
  titleFontFamily?:string; subtitleFontFamily?:string; bodyFontFamily?:string;
  titleOpacity?:number; subtitleOpacity?:number; bodyOpacity?:number; iconOpacity?:number; imageOpacity?:number;
  copyZoneX?:number;
  copyZoneY?:number;
  imageZoneX?:number;
  imageZoneY?:number;
  background:string;
  accent:string;
  textColor:string;
  icon:string;
  layout:'center'|'split'|'cover';
  template?:'blank'|'cover'|'section'|'bullets'|'stats'|'conclusion'|'split-analysis'|'image-left'|'image-right'|'comparison'|'three-panels'|'quote'|'tactical-board';
  elements?:SlideElement[];
};

const PRESENTATION_COLOR_PALETTE:string[]=["#FFFFFF","#F3F4F6","#D1D5DB","#9CA3AF","#6B7280","#374151","#111827","#000000","#FEE2E2","#FCA5A5","#EF4444","#B91C1C","#7F1D1D","#FFEDD5","#FDBA74","#F97316","#C2410C","#7C2D12","#FEF3C7","#FDE047","#EAB308","#A16207","#713F12","#ECFCCB","#BEF264","#84CC16","#4D7C0F","#365314","#D1FAE5","#6EE7B7","#10B981","#047857","#064E3B","#CCFBF1","#5EEAD4","#14B8A6","#0F766E","#134E4A","#CFFAFE","#67E8F9","#06B6D4","#0E7490","#164E63","#DBEAFE","#60A5FA","#2563EB","#1E40AF","#1E3A8A","#EDE9FE","#A78BFA"];

function PresentationColorPicker({label,value,recentColors,onChange}:{label:string;value:string;recentColors:string[];onChange:(color:string)=>void}){
  const [open,setOpen]=useState(false);
  return <div className="v2-ppt-color-picker">
    <button className="v2-ppt-color-trigger" type="button" aria-expanded={open} onClick={()=>setOpen(current=>!current)} title={`Choisir la couleur : ${label}`}>
      <span className="v2-ppt-color-current" style={{backgroundColor:value}}/>
      <span>{label}</span>
    </button>
    {open&&<div className="v2-ppt-color-popover">
      <div className="v2-ppt-color-picker-heading"><span>{label}</span><strong>{value.toUpperCase()}</strong></div>
      <div className="v2-ppt-color-swatches" aria-label="Palette de 50 couleurs">
        {PRESENTATION_COLOR_PALETTE.map(color=><button key={color} type="button" title={color} aria-label={`Choisir la couleur ${color}`} aria-pressed={value.toLowerCase()===color.toLowerCase()} style={{backgroundColor:color}} onClick={()=>{onChange(color);setOpen(false);}}/>)}
      </div>
      <div className="v2-ppt-color-picker-footer">
        <div className="v2-ppt-recent-colors"><span>5 dernières couleurs</span>{recentColors.length?recentColors.map((color,index)=><button key={color+'-'+index} type="button" title={color} aria-label={`Réutiliser ${color}`} style={{backgroundColor:color}} onClick={()=>{onChange(color);setOpen(false);}}/>):<small>Aucune</small>}</div>
        <label className="v2-ppt-custom-color"><span>Zone chromatique</span><input type="color" aria-label={`Choisir une couleur exacte pour ${label}`} value={value} onChange={event=>onChange(event.target.value)}/></label>
      </div>
    </div>}
  </div>;
}

const icons:Record<string,any>={activity:Activity,flag:Flag,idea:Lightbulb,shield:Shield,star:Star,target:Target,trophy:Trophy,team:Users,energy:Zap,clock:Clock,coordination:Handshake,statistics:ChartNoAxesCombined,intensity:Gauge,timer:Timer,trajectory:Route,goal:Goal,precision:Crosshair,movement:Footprints};

export const createClassicSlide=(template:NonNullable<PresentationSlide['template']>='bullets',theme:'dark'|'light'='dark'):PresentationSlide=>{
  const presets:Record<NonNullable<PresentationSlide['template']>,{title:string;subtitle:string;body:string;icon:string;layout:PresentationSlide['layout'];elements?:Array<{content:string;x:number;y:number;width:number;fontSize?:number;bold?:boolean}>}> = {
    blank:{title:'',subtitle:'',body:'',icon:'',layout:'center'},
    cover:{title:'Titre de la présentation',subtitle:'ANALYSE DU MATCH',body:'Une phrase pour présenter le sujet et le contexte.',icon:'target',layout:'cover'},
    section:{title:'Titre de la partie',subtitle:'PARTIE 01 · CONTEXTE',body:'Présente ici le thème de cette nouvelle partie.',icon:'flag',layout:'center'},
    bullets:{title:'Points clés à retenir',subtitle:'SYNTHÈSE',body:'• Premier point à présenter\n• Deuxième point à présenter\n• Troisième point à présenter',icon:'activity',layout:'split'},
    stats:{title:'Les chiffres clés',subtitle:'INDICATEURS DE PERFORMANCE',body:'12\nActions positives\n\n78 %\nRéussite\n\n5\nSituations à corriger',icon:'trophy',layout:'center'},
    conclusion:{title:'Conclusion',subtitle:'À RETENIR',body:'Les enseignements principaux et les priorités de travail pour la suite.',icon:'star',layout:'cover'},
    'split-analysis':{title:'Analyse de la séquence',subtitle:'LECTURE TACTIQUE',body:'Décris ici le contexte et le comportement observé.',icon:'activity',layout:'split',elements:[{content:'POINTS FORTS',x:55,y:27,width:37,fontSize:19,bold:true},{content:'• Première observation\n• Deuxième observation\n• Impact sur le jeu',x:55,y:37,width:37,fontSize:16}]},
    'image-left':{title:'Situation observée',subtitle:'IMAGE + ANALYSE',body:'Présente le contexte de la situation et son intérêt.',icon:'target',layout:'split'},
    'image-right':{title:'Décryptage vidéo',subtitle:'SÉQUENCE CLÉ',body:'Explique ce que le groupe doit observer dans cette image.',icon:'activity',layout:'split'},
    comparison:{title:'Comparer les deux options',subtitle:'AVANT / APRÈS',body:'',icon:'repeat',layout:'split',elements:[{content:'SITUATION INITIALE',x:8,y:37,width:38,fontSize:19,bold:true},{content:'• Organisation de départ\n• Problème identifié\n• Conséquence',x:8,y:48,width:38,fontSize:15},{content:'SITUATION CORRIGÉE',x:55,y:37,width:37,fontSize:19,bold:true},{content:'• Ajustement réalisé\n• Meilleur équilibre\n• Résultat attendu',x:55,y:48,width:37,fontSize:15}]},
    'three-panels':{title:'Trois axes de progression',subtitle:'PLAN D’ACTION',body:'',icon:'target',layout:'center',elements:[{content:'01 · OBSERVER\nIdentifier les situations récurrentes.',x:7,y:40,width:26,fontSize:16,bold:true},{content:'02 · CORRIGER\nDéfinir le comportement attendu.',x:37,y:40,width:26,fontSize:16,bold:true},{content:'03 · RÉPÉTER\nAncrer les bons automatismes.',x:67,y:40,width:26,fontSize:16,bold:true}]},
    quote:{title:'« La précision fait la différence. »',subtitle:'MESSAGE À RETENIR',body:'Ajoute ici une phrase forte, une consigne ou le principe de jeu à mémoriser.',icon:'idea',layout:'center'},
    'tactical-board':{title:'Organisation collective',subtitle:'PRINCIPES DE JEU',body:'Décris les déplacements, les espaces à occuper et les relations entre joueurs.',icon:'team',layout:'split',elements:[{content:'REPÈRES CLÉS',x:8,y:68,width:38,fontSize:17,bold:true},{content:'Largeur · Profondeur · Couverture',x:8,y:78,width:38,fontSize:14}]}
  };
  const palette=theme==='light'?{background:'#f3f6fa',accent:'#008db0',textColor:'#142438'}:{background:'#101d2d',accent:'#008db0',textColor:'#f8fafc'};
  const preset=presets[template]||presets.bullets;
  const elements=(preset.elements||[]).map((e,index)=>({id:'element-'+Math.random().toString(36).slice(2,10)+'-'+index,kind:'text' as const,content:e.content,x:e.x,y:e.y,width:e.width,fontSize:e.fontSize||18,color:palette.textColor,bold:!!e.bold}));
  return {id:'slide-'+Math.random().toString(36).slice(2,10),type:'classic',template,...palette,...preset,image:undefined,elements};
};

export function PresentationSlideCanvas({slide,compact=false}:{slide:PresentationSlide;compact?:boolean}) {
  return <div className={'v2-slide-canvas v2-slide-layout-'+slide.layout+' v2-slide-template-'+(slide.template||'bullets')+(compact?' compact':'')} style={{background:slide.background,color:slide.textColor}}>
    <div className="v2-slide-accent" style={{background:slide.accent}}/>
    <div className="v2-slide-inner">
      <div className="v2-slide-copy" style={{transform:`translate(${slide.copyZoneX??0}%,${slide.copyZoneY??0}%)`}}>
        
        {slide.subtitle&&<div className="v2-slide-subtitle" style={{color:slide.accent,fontFamily:slide.subtitleFontFamily||undefined,fontSize:slide.subtitleFontSize||undefined,opacity:slide.subtitleOpacity??1,transform:`translate(${slide.subtitleX??0}%,${slide.subtitleY??0}%) scale(${slide.subtitleScale??1})`}}>{slide.subtitle}</div>}
        {slide.title&&<h1 style={{fontFamily:slide.titleFontFamily||undefined,fontSize:slide.titleFontSize||undefined,opacity:slide.titleOpacity??1,transform:`translate(${slide.titleX??0}%,${slide.titleY??0}%) scale(${slide.titleScale??1})`}}>{slide.title}</h1>}
        {slide.body&&<p style={{fontFamily:slide.bodyFontFamily||undefined,fontSize:slide.bodyFontSize||undefined,opacity:slide.bodyOpacity??1,transform:`translate(${slide.bodyX??0}%,${slide.bodyY??0}%) scale(${slide.bodyScale??1})`}}>{slide.body}</p>}
      </div>
      {(slide.image||['image-left','image-right','tactical-board'].includes(slide.template||''))&&<div className="v2-slide-image-wrap" style={{opacity:slide.imageOpacity??1,transform:`translate(${slide.imageZoneX??0}%,${slide.imageZoneY??0}%)`}}>{slide.image?<img src={slide.image} alt="Illustration de la diapositive" style={{objectFit:(slide.imageZoom??1)<1?'contain':'cover',objectPosition:`${slide.imagePositionX??50}% ${slide.imagePositionY??50}%`,transform:`scale(${slide.imageZoom??1})`,transformOrigin:`${slide.imagePositionX??50}% ${slide.imagePositionY??50}%`}}/>:<div className="v2-slide-image-placeholder"><ImagePlus/><span>ZONE IMAGE</span><small>Importer une image depuis la barre d’outils</small></div>}</div>}
    </div>
    {(slide.elements||[]).map(element=><div key={element.id} className={'v2-slide-free-element v2-slide-free-'+element.kind} data-element-id={element.id} data-shape-type={element.kind==='shape'?element.shapeType||element.content:undefined} style={{left:element.x+'%',top:element.y+'%',width:element.width+'%',height:element.height?element.height+'%':undefined,fontSize:element.fontSize+'px',color:element.color,fontFamily:element.fontFamily||undefined,zIndex:element.zIndex??5,opacity:element.opacity??1}}>{element.kind==='image'?<img src={element.content} alt="Élément importé"/>:element.kind==='icon'?(()=>{const E=icons[element.content]||Target;return <E/>})():element.kind==='shape'?<ShapeGraphic shape={element.shapeType||element.content as NonNullable<SlideElement['shapeType']>} color={element.color} opacity={element.opacity??1} lineStyle={element.lineStyle} lineWeight={element.lineWeight} lineStartX={element.lineStartX} lineStartY={element.lineStartY} lineEndX={element.lineEndX} lineEndY={element.lineEndY} boxWidth={element.width} boxHeight={element.height??3}/>:element.kind==='frame'?<span aria-hidden="true"/>:element.kind==='list'?(element.listStyle==='number'?<ol>{element.content.split(/\r?\n/).filter(line=>line.trim()).map((line,index)=><li key={index}>{line}</li>)}</ol>:<ul style={{listStyleType:element.listStyle||'disc'}}>{element.content.split(/\r?\n/).filter(line=>line.trim()).map((line,index)=><li key={index}>{line}</li>)}</ul>):element.content}</div>)}
  </div>;
}

type EditorProps={
  slide:PresentationSlide;
  onSlideChange:(patch:Partial<PresentationSlide>)=>void;
  onElementChange:(id:string,patch:Partial<SlideElement>)=>void;
  onElementRemove:(id:string)=>void;
  onElementAdd:(kind:SlideElement['kind'],content?:string)=>void;
  onImageImport:(file?:File)=>void;
  onSlideImageImport:(file?:File)=>void;
};


function ShapeGraphic({shape,color,opacity,lineStyle='solid',lineWeight='medium',lineStartX=0,lineStartY=50,lineEndX=100,lineEndY=50,boxWidth=3,boxHeight=3}:{shape:NonNullable<SlideElement['shapeType']>;color:string;opacity:number;lineStyle?:'solid'|'dashed'|'dots';lineWeight?:'thin'|'medium'|'thick';lineStartX?:number;lineStartY?:number;lineEndX?:number;lineEndY?:number;boxWidth?:number;boxHeight?:number}){
 const isLine=shape==='line'||shape==='arrow',strokeWidth=lineWeight==='thin'?2.5:lineWeight==='thick'?7:4.5,dash=lineStyle==='dashed'?'8 6':lineStyle==='dots'?'0 8':undefined;
 const viewBoxHeight=isLine?100*Math.max(0.01,boxHeight)/(Math.max(0.01,boxWidth)*(16/9)):100;
 const yScale=viewBoxHeight/100;
 const common={fill:isLine?'none':color,stroke:color,strokeWidth:isLine?strokeWidth:3,strokeDasharray:isLine?dash:undefined,strokeLinejoin:'round' as const,strokeLinecap:'round' as const,vectorEffect:isLine?'non-scaling-stroke' as const:undefined,opacity};
 if(isLine){
   const x1=lineStartX,y1=lineStartY*yScale,x2=lineEndX,y2=lineEndY*yScale;
   const angle=Math.atan2((y2-y1),x2-x1)*180/Math.PI;
   return <div style={{position:'relative',width:'100%',height:'100%',overflow:'visible'}} aria-hidden="true">
     <svg viewBox={`0 0 100 ${viewBoxHeight}`} width="100%" height="100%" preserveAspectRatio="none" style={{position:'absolute',inset:0,overflow:'visible'}}>
       <line x1={x1} y1={y1} x2={x2} y2={y2} {...common}/>
     </svg>
     {shape==='arrow'&&<div style={{position:'absolute',left:`${lineEndX}%`,top:`${lineEndY}%`,width:0,height:0,pointerEvents:'none',zIndex:2}}>
       <div style={{position:'absolute',left:-9,top:-8,width:18,height:16,background:color,clipPath:'polygon(50% 0, 0 100%, 100% 100%)',transform:`rotate(${angle+90}deg)`,opacity}}/>
     </div>}
   </div>;
 }
 return <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">{shape==='circle'?<circle cx="50" cy="50" r="43" {...common}/>:shape==='rectangle'?<rect x="5" y="18" width="90" height="64" rx="2" {...common}/>:shape==='triangle'?<polygon points="50,7 95,90 5,90" {...common}/>:shape==='pentagon'?<polygon points="50,5 97,39 79,94 21,94 3,39" {...common}/>:<polygon points="25,5 75,5 98,50 75,95 25,95 2,50" {...common}/>}</svg>;
}
export function PresentationEditor({slide,onSlideChange,onElementChange,onElementRemove,onElementAdd,onImageImport,onSlideImageImport}:EditorProps){
  const [selected,setSelected]=useState<string|null>(null);
  const [selectedIds,setSelectedIds]=useState<string[]>([]);
  const objectClipboard=useRef<SlideElement[]>([]);
  const [showShapePicker,setShowShapePicker]=useState(false);
  const [showLineToolPicker,setShowLineToolPicker]=useState(false);
  const [lineToolType,setLineToolType]=useState<'line'|'arrow'>('arrow');
  const [lineToolStyle,setLineToolStyle]=useState<'solid'|'dashed'|'dots'>('solid');
  const [lineToolWeight,setLineToolWeight]=useState<'thin'|'medium'|'thick'>('medium');
  const [lineToolActive,setLineToolActive]=useState(false);
  const [lineDraft,setLineDraft]=useState<{x1:number;y1:number;x2:number;y2:number}|null>(null);
  const lineDraftRef=useRef<{x1:number;y1:number;x2:number;y2:number}|null>(null);
  const [showListPicker,setShowListPicker]=useState(false);
  const [editing,setEditing]=useState(false);
  const [interactionMode,setInteractionMode]=useState<'idle'|'moving'|'resizing'|'editing'>('idle');
  const [canUndo,setCanUndo]=useState(false);
  const [canRedo,setCanRedo]=useState(false);
  const [showIconPicker,setShowIconPicker]=useState(false);
  const [magnetEnabled,setMagnetEnabled]=useState(false);
  const [recentColors,setRecentColors]=useState<string[]>(()=>{try{return JSON.parse(window.localStorage.getItem('tacticut-presentation-recent-colors')||'[]').filter((c:unknown)=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)).slice(0,5);}catch{return [];}});
  const applyColor=(color:string,apply:(color:string)=>void)=>{setRecentColors(previous=>{const next=[color,...previous.filter(item=>item.toLowerCase()!==color.toLowerCase())].slice(0,5);try{window.localStorage.setItem('tacticut-presentation-recent-colors',JSON.stringify(next));}catch{}return next;});apply(color);};
  const coreDrag=useRef<{kind:'title'|'subtitle'|'body';node:HTMLElement;startX:number;startY:number;x:number;y:number;dx:number;dy:number;rect:DOMRect}|null>(null);
  const zoneDrag=useRef<{kind:'copy'|'image';node:HTMLElement;startX:number;startY:number;x:number;y:number;dx:number;dy:number;rect:DOMRect}|null>(null);
  const historyPast=useRef<PresentationSlide[]>([]);
  const historyFuture=useRef<PresentationSlide[]>([]);
  const lastSlide=useRef(JSON.stringify(slide));
  const historyAction=useRef(false);
  useEffect(()=>{const next=JSON.stringify(slide);if(historyAction.current){historyAction.current=false;lastSlide.current=next;return;}if(next===lastSlide.current)return;historyPast.current.push(JSON.parse(lastSlide.current));if(historyPast.current.length>80)historyPast.current.shift();historyFuture.current=[];setCanUndo(true);setCanRedo(false);lastSlide.current=next;},[slide]);
  useEffect(()=>{const onKeyDown=(event:KeyboardEvent)=>{if(!(event.metaKey||event.ctrlKey)||event.altKey)return;const target=event.target as HTMLElement|null;if(target?.closest('input,textarea,select,[contenteditable="true"]'))return;if(event.key.toLowerCase()==='z'){event.preventDefault();if(event.shiftKey)redo();else undo();}else if(event.key.toLowerCase()==='y'){event.preventDefault();redo();}else if(event.key.toLowerCase()==='c'){if(selectedElement||selectedCore||selectedIds.length){event.preventDefault();copySelected();}}else if(event.key.toLowerCase()==='v'){if(objectClipboard.current.length){event.preventDefault();pasteCopied();}}else if(event.key.toLowerCase()==='d'){if(selectedElement||selectedCore||selectedIds.length){event.preventDefault();duplicateSelected();}}else if(event.key.toLowerCase()==='a'){event.preventDefault();const ids=(slide.elements||[]).map(item=>item.id);setSelectedIds(ids);setSelected(ids[0]||null);}else if(event.key.toLowerCase()==='g'){event.preventDefault();if(event.shiftKey)ungroupSelected();else groupSelected();}else if(event.key===']'){event.preventDefault();reorderSelected('forward');}else if(event.key==='['){event.preventDefault();reorderSelected('backward');}else if(event.key==='Delete'&&!event.shiftKey){if(selectedElement||selectedCore||selectedIds.length){event.preventDefault();removeSelected();}}};window.addEventListener('keydown',onKeyDown);return()=>window.removeEventListener('keydown',onKeyDown);});
  const undo=()=>{const previous=historyPast.current.pop();if(!previous)return;historyFuture.current.push(slide);historyAction.current=true;lastSlide.current=JSON.stringify(previous);setCanUndo(historyPast.current.length>0);setCanRedo(true);onSlideChange(previous);};
  const redo=()=>{const next=historyFuture.current.pop();if(!next)return;historyPast.current.push(slide);historyAction.current=true;lastSlide.current=JSON.stringify(next);setCanUndo(true);setCanRedo(historyFuture.current.length>0);onSlideChange(next);};
  const drag=useRef<{id:string;node:HTMLElement;startX:number;startY:number;x:number;y:number;dx:number;dy:number;rect:DOMRect;members?:SlideElement[]}|null>(null);
  const resize=useRef<{id:string;node:HTMLElement;startX:number;startY:number;width:number;height:number;dx:number;dy:number;rect:DOMRect;core?:'title'|'subtitle'|'body';initialSize?:number;baseSize?:number;direction?:string;x?:number;y?:number;members?:SlideElement[]}|null>(null);
  const canvas=useRef<HTMLDivElement>(null);
  const slideImageInput=useRef<HTMLInputElement>(null);
  const elementImageInput=useRef<HTMLInputElement>(null);
  const imageTargetId=useRef<string|null>(null);
  const selectedElement=(slide.elements||[]).find(e=>e.id===selected);
  const selectedElements=(slide.elements||[]).filter(e=>selectedIds.includes(e.id));
  const shapeChoices:[NonNullable<SlideElement['shapeType']>,string,any][]=[['circle','Cercle',Circle],['rectangle','Rectangle',Square],['triangle','Triangle',Triangle],['pentagon','Pentagone',Pentagon],['hexagon','Hexagone',Hexagon]];
  const reorderSelected=(mode:'front'|'forward'|'backward'|'back')=>{if(!selectedElement)return;const elements=[...(slide.elements||[])];const targets=selectedElement.groupId?elements.filter(e=>e.groupId===selectedElement.groupId):elements.filter(e=>selectedIds.includes(e.id));const max=Math.max(5,...elements.map(e=>e.zIndex??5));const min=Math.min(5,...elements.map(e=>e.zIndex??5));const z=Math.max(...targets.map(e=>e.zIndex??5));const next=mode==='front'?max+1:mode==='back'?Math.max(1,min-1):mode==='forward'?z+1:Math.max(1,z-1);onSlideChange({elements:elements.map(e=>targets.some(t=>t.id===e.id)?{...e,zIndex:next}:e)});};
  const groupSelected=()=>{if(selectedElements.length<2)return;const groupId='group-'+Math.random().toString(36).slice(2,10);onSlideChange({elements:(slide.elements||[]).map(e=>selectedIds.includes(e.id)?{...e,groupId}:e)});};
  const ungroupSelected=()=>{const ids=new Set(selectedElements.map(e=>e.groupId).filter(Boolean));if(!ids.size)return;onSlideChange({elements:(slide.elements||[]).map(e=>e.groupId&&ids.has(e.groupId)?({...e,groupId:undefined}):e)});};
  const selectedCore=selected==='core-title'?'title':selected==='core-subtitle'?'subtitle':selected==='core-body'?'body':selected==='core-image'?'image':null;
  const selectedOpacity=selectedElement?(selectedElement.opacity??1):selectedCore==='title'?(slide.titleOpacity??1):selectedCore==='subtitle'?(slide.subtitleOpacity??1):selectedCore==='body'?(slide.bodyOpacity??1):selectedCore==='image'?(slide.imageOpacity??1):1;
  const canChangeOpacity=!!selectedElement||!!selectedCore;
  const changeSelectedOpacity=(value:number)=>{const opacity=value/100;if(selectedIds.length>1){onSlideChange({elements:(slide.elements||[]).map(e=>selectedIds.includes(e.id)?{...e,opacity}:e)});return;}if(selectedElement){onElementChange(selectedElement.id,{opacity});return;}if(selectedCore==='title')onSlideChange({titleOpacity:opacity});else if(selectedCore==='subtitle')onSlideChange({subtitleOpacity:opacity});else if(selectedCore==='body')onSlideChange({bodyOpacity:opacity});else if(selectedCore==='image')onSlideChange({imageOpacity:opacity});};
  const fontChoices=[{value:'Arial, sans-serif',label:'Arial'},{value:'Helvetica, Arial, sans-serif',label:'Helvetica'},{value:'Georgia, serif',label:'Georgia'},{value:'"Times New Roman", serif',label:'Times New Roman'},{value:'Verdana, sans-serif',label:'Verdana'},{value:'"Trebuchet MS", sans-serif',label:'Trebuchet MS'},{value:'"Courier New", monospace',label:'Courier New'},{value:'Impact, sans-serif',label:'Impact'}];
  const selectedTextFont=(selectedElement?.kind==='text'||selectedElement?.kind==='list')?selectedElement.fontFamily||'Arial, sans-serif':selectedCore==='title'?slide.titleFontFamily||'Arial, sans-serif':selectedCore==='subtitle'?slide.subtitleFontFamily||'Arial, sans-serif':selectedCore==='body'?slide.bodyFontFamily||'Arial, sans-serif':'Arial, sans-serif';
  const canChangeFont=selectedElement?.kind==='text'||selectedElement?.kind==='list'||selectedCore==='title'||selectedCore==='subtitle'||selectedCore==='body';
  const changeSelectedFont=(fontFamily:string)=>{if(selectedElement&&(selectedElement.kind==='text'||selectedElement.kind==='list'))onElementChange(selectedElement.id,{fontFamily});else if(selectedCore==='title')onSlideChange({titleFontFamily:fontFamily});else if(selectedCore==='subtitle')onSlideChange({subtitleFontFamily:fontFamily});else if(selectedCore==='body')onSlideChange({bodyFontFamily:fontFamily});};
    const updateText=(field:'title'|'subtitle'|'body',value:string)=>onSlideChange({[field]:value} as Partial<PresentationSlide>);
  const removeSelected=()=>{if(selectedIds.length>1){onSlideChange({elements:(slide.elements||[]).filter(e=>!selectedIds.includes(e.id))});}else if(selectedElement){onElementRemove(selectedElement.id);}else if(selectedCore==='title')onSlideChange({title:''});else if(selectedCore==='subtitle')onSlideChange({subtitle:''});else if(selectedCore==='body')onSlideChange({body:''});else if(selectedCore==='image')onSlideChange({image:undefined});setSelected(null);setSelectedIds([])};
  const copySelected=()=>{const elements=slide.elements||[];let targets=selectedIds.length>1?elements.filter(e=>selectedIds.includes(e.id)):selectedElement?[selectedElement]:[];if(!targets.length&&selectedCore){const base={id:'copy-'+crypto.randomUUID(),kind:'text' as const,content:'',x:8,y:18,width:70,fontSize:30,color:slide.textColor};const core:SlideElement=selectedCore==='title'?{...base,content:slide.title,x:slide.titleX??8,y:slide.titleY??18,fontSize:slide.titleFontSize??42,fontFamily:slide.titleFontFamily,bold:true,opacity:slide.titleOpacity}:selectedCore==='subtitle'?{...base,content:slide.subtitle,x:slide.subtitleX??8,y:slide.subtitleY??30,fontSize:slide.subtitleFontSize??24,fontFamily:slide.subtitleFontFamily,opacity:slide.subtitleOpacity}:selectedCore==='body'?{...base,content:slide.body,x:slide.bodyX??8,y:slide.bodyY??43,fontSize:slide.bodyFontSize??20,fontFamily:slide.bodyFontFamily,opacity:slide.bodyOpacity}:({...base,kind:'image',content:slide.image||'',x:slide.imageZoneX??55,y:slide.imageZoneY??25,width:35,height:45,opacity:slide.imageOpacity});if(core.content)targets=[core];}if(!targets.length)return;objectClipboard.current=targets.map(e=>({...e}));};
  const pasteCopied=()=>{const source=objectClipboard.current;if(!source.length)return;const next=source.map((e,index)=>({...e,id:'element-'+crypto.randomUUID(),x:Math.max(0,Math.min(96,e.x+2.5)),y:Math.max(0,Math.min(94,e.y+2.5)),groupId:undefined,zIndex:Math.max(0,...(slide.elements||[]).map(item=>item.zIndex??0))+index+1}));onSlideChange({elements:[...(slide.elements||[]),...next]});setSelected(next[0].id);setSelectedIds(next.map(e=>e.id));setInteractionMode('idle');};
  const duplicateSelected=()=>{copySelected();pasteCopied();};
  const snapLineEndpoint=(start:{x:number;y:number},end:{x:number;y:number},rect:DOMRect)=>{const dx=(end.x-start.x)*rect.width/100,dy=(end.y-start.y)*rect.height/100,tolerance=14;if(Math.abs(dx)<=tolerance&&Math.abs(dy)>tolerance)return {x:start.x,y:end.y};if(Math.abs(dy)<=tolerance&&Math.abs(dx)>tolerance)return {x:end.x,y:start.y};return end;};
  const snapMovement=(nodes:HTMLElement[],dx:number,dy:number,rect:DOMRect)=>{
    if(!magnetEnabled||!nodes.length)return {dx,dy};
    const movingRects=nodes.map(node=>node.getBoundingClientRect());
    const moving={left:Math.min(...movingRects.map(r=>r.left))+dx,top:Math.min(...movingRects.map(r=>r.top))+dy,right:Math.max(...movingRects.map(r=>r.right))+dx,bottom:Math.max(...movingRects.map(r=>r.bottom))+dy};
    const candidates=Array.from(canvas.current?.querySelectorAll<HTMLElement>('.v2-slide-free-element, .v2-ppt-selectable, .v2-slide-image-wrap')||[]).filter(node=>!nodes.some(m=>m===node||m.contains(node)||node.contains(m)));
    const targets=candidates.map(node=>node.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
    const xTargets=[rect.left,rect.left+rect.width/2,rect.right,...targets.flatMap(r=>[r.left,(r.left+r.right)/2,r.right])];
    const yTargets=[rect.top,rect.top+rect.height/2,rect.bottom,...targets.flatMap(r=>[r.top,(r.top+r.bottom)/2,r.bottom])];
    const nearest=(anchors:number[],guides:number[])=>{let best=0,bestDistance=9;for(const a of anchors)for(const g of guides){const delta=g-a,distance=Math.abs(delta);if(distance<bestDistance){best=delta;bestDistance=distance;}}return best;};
    return {dx:dx+nearest([moving.left,(moving.left+moving.right)/2,moving.right],xTargets),dy:dy+nearest([moving.top,(moving.top+moving.bottom)/2,moving.bottom],yTargets)};
  };
  const startDrag=(event:PointerEvent<HTMLDivElement>,element:SlideElement)=>{
    if(event.shiftKey){event.preventDefault();event.stopPropagation();setSelected(element.id);setSelectedIds(prev=>prev.includes(element.id)?prev.filter(id=>id!==element.id):[...prev,element.id]);return;}
    if(event.ctrlKey||event.metaKey){
      event.preventDefault();event.stopPropagation();
      if(element.groupId){
        const groupIds=(slide.elements||[]).filter(item=>item.groupId===element.groupId).map(item=>item.id);
        onSlideChange({elements:(slide.elements||[]).map(item=>item.groupId===element.groupId?{...item,groupId:undefined}:item)});
        setSelected(element.id);setSelectedIds(groupIds);
      }else{
        const ids=Array.from(new Set([...selectedIds,element.id]));
        if(ids.length>1){
          const groupId='group-'+crypto.randomUUID();
          onSlideChange({elements:(slide.elements||[]).map(item=>ids.includes(item.id)?{...item,groupId}:item)});
          setSelected(element.id);setSelectedIds(ids);
        }else{setSelected(element.id);setSelectedIds([element.id]);}
      }
      setInteractionMode('idle');return;
    }
    if(editing&&(event.target as HTMLElement).closest('[contenteditable="true"]'))return;
    const rect=canvas.current?.querySelector('.v2-slide-canvas')?.getBoundingClientRect();if(!rect)return;
    event.preventDefault();event.stopPropagation();event.currentTarget.setPointerCapture(event.pointerId);
    const members=element.groupId?(slide.elements||[]).filter(e=>e.groupId===element.groupId):[element];
    setSelected(element.id);setSelectedIds(members.map(e=>e.id));setInteractionMode('moving');
    drag.current={id:element.id,node:event.currentTarget,startX:event.clientX,startY:event.clientY,x:element.x,y:element.y,dx:0,dy:0,rect,members};
  };
  const moveDrag=(event:React.PointerEvent<HTMLDivElement>)=>{
    const d=drag.current;if(!d||d.id!==(event.currentTarget as HTMLElement).dataset.elementId)return;
    const rawDx=event.clientX-d.startX,rawDy=event.clientY-d.startY;
    const movingNodes=(d.members||[]).map(member=>canvas.current?.querySelector(`[data-element-id="${member.id}"]`) as HTMLElement|null).filter((node):node is HTMLElement=>!!node);
    const snapped=snapMovement(movingNodes,rawDx,rawDy,d.rect);d.dx=snapped.dx;d.dy=snapped.dy;
    movingNodes.forEach(node=>{node.style.transform=`translate3d(${d.dx}px,${d.dy}px,0)`;});
  };
  const stopDrag=()=>{
    const d=drag.current;if(!d)return;
    const x=Math.max(0,Math.min(96,d.x+d.dx/d.rect.width*100)),y=Math.max(0,Math.min(94,d.y+d.dy/d.rect.height*100));
    (d.members||[]).forEach(member=>{const node=canvas.current?.querySelector(`[data-element-id="${member.id}"]`) as HTMLElement|null;if(node)node.style.transform='';});drag.current=null;setInteractionMode('idle');
    if(d.dx||d.dy){const dx=d.dx/d.rect.width*100,dy=d.dy/d.rect.height*100;onSlideChange({elements:(slide.elements||[]).map(e=>(d.members||[]).some(m=>m.id===e.id)?{...e,x:Math.max(0,Math.min(96,e.x+dx)),y:Math.max(0,Math.min(94,e.y+dy))}:e)});if((d.members||[]).some(m=>m.kind==='shape'&&(m.shapeType==='arrow'||m.shapeType==='line'))){setSelected(null);setSelectedIds([]);}}
  };
  const startCoreDrag=(event:PointerEvent<HTMLDivElement>,kind:'title'|'subtitle'|'body')=>{
    if(editing)return;event.preventDefault();event.stopPropagation();event.currentTarget.setPointerCapture(event.pointerId);
    const node=event.currentTarget,rect={width:Math.max(1,node.offsetWidth),height:Math.max(1,node.offsetHeight)} as DOMRect,x=Number((slide as any)[kind+'X']??0),y=Number((slide as any)[kind+'Y']??0);
    coreDrag.current={kind,node,startX:event.clientX,startY:event.clientY,x,y,dx:0,dy:0,rect};setSelected('core-'+kind);setInteractionMode('moving');
  };
  const moveCoreDrag=(event:React.PointerEvent<HTMLDivElement>)=>{
    const d=coreDrag.current;if(!d||d.node!==event.currentTarget)return;
    const rawDx=event.clientX-d.startX,rawDy=event.clientY-d.startY,canvasRect=canvas.current?.querySelector('.v2-slide-canvas')?.getBoundingClientRect();
    const snapped=canvasRect?snapMovement([d.node],rawDx,rawDy,canvasRect):{dx:rawDx,dy:rawDy};d.dx=snapped.dx;d.dy=snapped.dy;
    const scale=Math.max(0.01,Number((slide as any)[d.kind+'Scale']??1));d.node.style.transform=`translate(${d.x}%,${d.y}%) scale(${scale}) translate3d(${d.dx/scale}px,${d.dy/scale}px,0)`;
  };
  const stopCoreDrag=()=>{
    const d=coreDrag.current;if(!d)return;const x=d.x+d.dx/d.rect.width*100,y=d.y+d.dy/d.rect.height*100;
    d.node.style.transform=`translate(${x}%,${y}%) scale(${Number((slide as any)[d.kind+'Scale']??1)})`;coreDrag.current=null;setInteractionMode('idle');
    if(d.dx||d.dy)onSlideChange({[d.kind+'X']:x,[d.kind+'Y']:y} as Partial<PresentationSlide>);
  };
  const coreTransform=(kind:'title'|'subtitle'|'body')=>`translate(${Number((slide as any)[kind+'X']??0)}%,${Number((slide as any)[kind+'Y']??0)}%) scale(${Number((slide as any)[kind+'Scale']??1)})`;
  const startZoneDrag=(event:PointerEvent<HTMLDivElement>,kind:'copy'|'image')=>{
    const node=event.currentTarget,rect=node.getBoundingClientRect();event.preventDefault();event.stopPropagation();node.setPointerCapture(event.pointerId);
    const x=kind==='copy'?(slide.copyZoneX??0):(slide.imageZoneX??0),y=kind==='copy'?(slide.copyZoneY??0):(slide.imageZoneY??0);
    zoneDrag.current={kind,node,startX:event.clientX,startY:event.clientY,x,y,dx:0,dy:0,rect};setInteractionMode('moving');
  };
  const moveZoneDrag=(event:React.PointerEvent<HTMLDivElement>)=>{
    const d=zoneDrag.current;if(!d||d.node!==event.currentTarget)return;const rawDx=event.clientX-d.startX,rawDy=event.clientY-d.startY,canvasRect=canvas.current?.querySelector('.v2-slide-canvas')?.getBoundingClientRect();
    const snapped=canvasRect?snapMovement([d.node],rawDx,rawDy,canvasRect):{dx:rawDx,dy:rawDy};d.dx=snapped.dx;d.dy=snapped.dy;
    d.node.style.transform=`translate(${d.x}%,${d.y}%) translate3d(${d.dx}px,${d.dy}px,0)`;
  };
  const stopZoneDrag=()=>{
    const d=zoneDrag.current;if(!d)return;const x=d.x+d.dx/d.rect.width*100,y=d.y+d.dy/d.rect.height*100;
    d.node.style.transform=`translate(${x}%,${y}%)`;zoneDrag.current=null;setInteractionMode('idle');
    if(d.dx||d.dy){const patch=d.kind==='copy'?{copyZoneX:x,copyZoneY:y}:{imageZoneX:x,imageZoneY:y};onSlideChange(patch);}
  };
  const startResize=(event:PointerEvent<HTMLSpanElement>,element:SlideElement)=>{
    event.preventDefault();event.stopPropagation();event.currentTarget.setPointerCapture(event.pointerId);
    const node=event.currentTarget.parentElement;if(!node)return;const rect=canvas.current?.querySelector('.v2-slide-canvas')?.getBoundingClientRect();if(!rect)return;
    const members=element.groupId?(slide.elements||[]).filter(e=>e.groupId===element.groupId):[element];
    const memberHeights=members.map(e=>{const el=canvas.current?.querySelector(`[data-element-id="${e.id}"]`) as HTMLElement|null;return e.height??(el?el.getBoundingClientRect().height/rect.height*100:6)});
    const left=Math.min(...members.map(e=>e.x)),top=Math.min(...members.map(e=>e.y)),right=Math.max(...members.map(e=>e.x+e.width)),bottom=Math.max(...members.map((e,i)=>e.y+memberHeights[i]));
    resize.current={id:element.id,node,startX:event.clientX,startY:event.clientY,width:right-left,height:bottom-top,x:left,y:top,dx:0,dy:0,rect,direction:event.currentTarget.dataset.resizeDir||'se',members};setSelected(element.id);setSelectedIds(members.map(e=>e.id));setInteractionMode('resizing');
  };
  const startCoreResize=(event:PointerEvent<HTMLSpanElement>,kind:'title'|'subtitle'|'body')=>{
    event.preventDefault();event.stopPropagation();event.currentTarget.setPointerCapture(event.pointerId);
    const node=event.currentTarget.parentElement;if(!node)return;
    const rect=canvas.current?.querySelector('.v2-slide-canvas')?.getBoundingClientRect();if(!rect)return;
    const key=kind+'FontSize';
    const measured=node;
    const computed=measured?getComputedStyle(measured):null;
    const renderedBase=computed?Number.parseFloat(computed.fontSize):0;
    const fallback=Number((slide as any)[key]??(kind==='title'?52:kind==='subtitle'?16:21));
    const base=Number.isFinite(renderedBase)&&renderedBase>0?renderedBase:fallback;
    const initialScale=Number((slide as any)[kind+'Scale']??1);
    resize.current={id:'core-'+kind,node,startX:event.clientX,startY:event.clientY,width:node.getBoundingClientRect().width/rect.width*100,height:node.getBoundingClientRect().height/rect.height*100,dx:0,dy:0,rect,core:kind,initialSize:base*initialScale,baseSize:base,direction:event.currentTarget.dataset.resizeDir||'se'};
    setSelected('core-'+kind);setInteractionMode('resizing');
  };
  const moveResize=(event:React.PointerEvent<HTMLSpanElement>)=>{
    event.stopPropagation();
    const d=resize.current;if(!d)return;
    d.dx=event.clientX-d.startX;d.dy=event.clientY-d.startY;
    const dir=d.direction||'se';
    const horizontal=dir.includes('e')?d.dx:dir.includes('w')?-d.dx:0;
    const vertical=dir.includes('s')?d.dy:dir.includes('n')?-d.dy:0;
    if(d.core){
      const delta=Math.abs(horizontal)>0&&Math.abs(vertical)>0?(Math.abs(horizontal)>Math.abs(vertical)?horizontal:vertical):(horizontal||vertical);
      const size=Math.max(8,Math.min(120,(d.initialSize||24)+delta));
      const scale=size/(d.baseSize||24);
      d.node.style.transform=`translate(${Number((slide as any)[d.core+'X']??0)}%,${Number((slide as any)[d.core+'Y']??0)}%) scale(${scale})`;
      return;
    }
    const dx=horizontal/d.rect.width*100,dy=vertical/d.rect.height*100;
    const width=Math.max(3,Math.min(100,d.width+dx));
    const height=Math.max(3,Math.min(100,d.height+dy));
    const x=dir.includes('w')?d.x!+d.width-width:d.x!,y=dir.includes('n')?d.y!+d.height-height:d.y!;
    const sx=width/Math.max(0.01,d.width),sy=height/Math.max(0.01,d.height);
    (d.members||[]).forEach(member=>{const el=canvas.current?.querySelector(`[data-element-id="${member.id}"]`) as HTMLElement|null;if(!el)return;el.style.left=`${x+(member.x-d.x!)*sx}%`;el.style.top=`${y+(member.y-d.y!)*sy}%`;el.style.width=`${member.width*sx}%`;if(member.height!==undefined)el.style.height=`${member.height*sy}%`;if(member.kind==='text')el.style.fontSize=`${member.fontSize*Math.min(sx,sy)}px`;});
  };
  const stopResize=(event?:React.PointerEvent<HTMLSpanElement>)=>{
    event?.stopPropagation();
    const d=resize.current;if(!d)return;resize.current=null;setInteractionMode('idle');
    if(d.core){
      const dir=d.direction||'se';
      const horizontal=dir.includes('e')?d.dx:dir.includes('w')?-d.dx:0;
      const vertical=dir.includes('s')?d.dy:dir.includes('n')?-d.dy:0;
      const delta=Math.abs(horizontal)>0&&Math.abs(vertical)>0?(Math.abs(horizontal)>Math.abs(vertical)?horizontal:vertical):(horizontal||vertical);
      const size=Math.max(8,Math.min(120,(d.initialSize||24)+delta));
      d.node.style.transform='';
      const scale=size/(d.baseSize||24);
      onSlideChange({[d.core+'Scale']:scale} as Partial<PresentationSlide>);
      return;
    }
    const dir=d.direction||'se';
    const horizontal=dir.includes('e')?d.dx:dir.includes('w')?-d.dx:0;
    const vertical=dir.includes('s')?d.dy:dir.includes('n')?-d.dy:0;
    const dx=horizontal/d.rect.width*100,dy=vertical/d.rect.height*100;
    const width=Math.max(3,Math.min(100,d.width+dx)),height=Math.max(3,Math.min(100,d.height+dy));
    const x=dir.includes('w')?Math.max(0,d.x!+d.width-width):d.x!;
    const y=dir.includes('n')?Math.max(0,d.y!+d.height-height):d.y!;
    const sx=width/Math.max(0.01,d.width),sy=height/Math.max(0.01,d.height);
    if(d.dx||d.dy){onSlideChange({elements:(slide.elements||[]).map(e=>(d.members||[]).some(m=>m.id===e.id)?{...e,x:x+(e.x-d.x!)*sx,y:y+(e.y-d.y!)*sy,width:e.width*sx,height:e.height!==undefined?e.height*sy:e.height,fontSize:(e.kind==='text'||e.kind==='list')?e.fontSize*Math.min(sx,sy):e.fontSize}:e)});if((d.members||[]).some(m=>m.kind==='shape'&&(m.shapeType==='arrow'||m.shapeType==='line'))){setSelected(null);setSelectedIds([]);}}
  };
  return <div className="v2-presentation-editor" data-interaction={interactionMode}>
    <input ref={slideImageInput} className="v2-ppt-hidden-image-input" type="file" accept="image/*" onChange={e=>{onSlideImageImport(e.target.files?.[0]);e.currentTarget.value=''}}/>
    <input ref={elementImageInput} className="v2-ppt-hidden-image-input" type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0],id=imageTargetId.current;if(file&&id){const reader=new FileReader();reader.onload=()=>onElementChange(id,{content:String(reader.result||'')});reader.readAsDataURL(file);}e.currentTarget.value='';}}/>
    <div className="v2-ppt-toolbar">
      <div className="v2-ppt-toolbar-row">
        <div className="v2-ppt-toolbar-group">
          <button type="button" title="Ajouter une zone de texte" aria-label="Ajouter du texte" onClick={()=>{onElementAdd('text');setSelected(null)}}><Type size={17}/></button>
          <div className="v2-ppt-icon-picker-wrap"><button type="button" title="Ajouter une liste" aria-label="Ajouter une liste" aria-expanded={showListPicker} onClick={()=>setShowListPicker(value=>!value)}><List size={17}/></button>{showListPicker&&<div className="v2-ppt-icon-picker v2-ppt-list-picker"><button type="button" title="Puces rondes" aria-label="Liste à puces rondes" onClick={()=>{onElementAdd('list','disc');setSelected(null);setShowListPicker(false)}}><List size={18}/><span>• Puces rondes</span></button><button type="button" title="Puces creuses" aria-label="Liste à puces creuses" onClick={()=>{onElementAdd('list','circle');setSelected(null);setShowListPicker(false)}}><List size={18}/><span>○ Puces creuses</span></button><button type="button" title="Puces carrées" aria-label="Liste à puces carrées" onClick={()=>{onElementAdd('list','square');setSelected(null);setShowListPicker(false)}}><List size={18}/><span>▪ Puces carrées</span></button><button type="button" title="Liste numérotée" aria-label="Liste numérotée" onClick={()=>{onElementAdd('list','number');setSelected(null);setShowListPicker(false)}}><ListOrdered size={18}/><span>1. Numérotée</span></button></div>}</div>
          <label title="Insérer une image" aria-label="Insérer une image"><ImagePlus size={17}/><input type="file" accept="image/*" onChange={e=>{onImageImport(e.target.files?.[0]);e.currentTarget.value=''}}/></label>
          <div className="v2-ppt-icon-picker-wrap">
            <button type="button" title="Ajouter une icône" aria-label="Ajouter une icône" aria-expanded={showIconPicker} onClick={()=>setShowIconPicker(v=>!v)}><Target size={17}/></button>
            <button type="button" title="Ajouter un cadre" aria-label="Ajouter un cadre" onClick={()=>{onElementAdd('frame');setSelected(null)}}><Square size={17}/></button>
            <div className="v2-ppt-icon-picker-wrap"><button type="button" title={lineToolActive?"Terminer le tracé":"Dessiner une flèche ou un trait"} aria-label="Outil trait / flèche" aria-expanded={showLineToolPicker} aria-pressed={lineToolActive} className={lineToolActive?"active":""} style={lineToolActive?{background:"#20364c",borderColor:"#4a83ad",color:"#75d8f2"}:undefined} onClick={()=>{setLineToolActive(true);setShowLineToolPicker(false);setSelected(null);setSelectedIds([]);setShowShapePicker(false)}} onDoubleClick={e=>{e.preventDefault();setShowLineToolPicker(true);setShowShapePicker(false)}}><Minus size={17}/><ArrowRight size={14}/></button>{showLineToolPicker&&<div className="v2-ppt-line-tool-picker"><div><b>Type</b><div className="v2-ppt-line-options"><button type="button" className={lineToolType==="line"?"active":""} onClick={()=>setLineToolType("line")}>Trait</button><button type="button" className={lineToolType==="arrow"?"active":""} onClick={()=>setLineToolType("arrow")}>Flèche</button></div></div><div><b>Style</b><div className="v2-ppt-line-options"><button type="button" className={lineToolStyle==="solid"?"active":""} onClick={()=>setLineToolStyle("solid")}>Plein</button><button type="button" className={lineToolStyle==="dashed"?"active":""} onClick={()=>setLineToolStyle("dashed")}>Pointillé</button><button type="button" className={lineToolStyle==="dots"?"active":""} onClick={()=>setLineToolStyle("dots")}>Petits cercles</button></div></div><div><b>Épaisseur</b><div className="v2-ppt-line-options"><button type="button" className={lineToolWeight==="thin"?"active":""} onClick={()=>setLineToolWeight("thin")}>Fin</button><button type="button" className={lineToolWeight==="medium"?"active":""} onClick={()=>setLineToolWeight("medium")}>Moyen</button><button type="button" className={lineToolWeight==="thick"?"active":""} onClick={()=>setLineToolWeight("thick")}>Épais</button></div></div></div>}{showShapePicker&&<div className="v2-ppt-icon-picker v2-ppt-shape-picker">{shapeChoices.map(([shape,label,IconComponent])=><button type="button" key={shape} title={label} aria-label={"Ajouter "+label} onClick={()=>{onElementAdd("shape",shape);setShowShapePicker(false)}}><IconComponent size={19}/></button>)}</div>}</div>
            {showIconPicker&&<div className="v2-ppt-icon-picker">{Object.entries(icons).map(([name,IconComponent])=><button type="button" key={name} title={name} aria-label={'Ajouter '+name} onClick={()=>{if(selected==='core-icon')onSlideChange({icon:name});else if(selectedElement?.kind==='icon')onElementChange(selectedElement.id,{content:name});else onElementAdd('icon',name);setShowIconPicker(false)}}><IconComponent size={19}/></button>)}</div>}
          </div>
        </div>
        <div className="v2-ppt-toolbar-divider"/>
        <div className="v2-ppt-toolbar-group">
          <label title="Police d’écriture" className="v2-ppt-font-picker"><Type size={16}/><select aria-label="Police d’écriture" title="Choisir la police du texte sélectionné" value={selectedTextFont} disabled={!canChangeFont} onChange={e=>changeSelectedFont(e.target.value)}>{fontChoices.map(font=><option key={font.value} value={font.value}>{font.label}</option>)}</select></label>
          <button type="button" title="Gras" disabled={!selectedElement||selectedElement.kind!=='text'&&selectedElement.kind!=='list'} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{bold:!selectedElement.bold})}><Bold size={17}/></button>
          <button type="button" title="Italique" disabled={!selectedElement||selectedElement.kind!=='text'} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{italic:!selectedElement.italic})}><Italic size={17}/></button>
          <button type="button" title="Souligné" disabled={!selectedElement||selectedElement.kind!=='text'} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{underline:!selectedElement.underline})}><Underline size={17}/></button>
          <label title="Taille du texte">Taille<input aria-label="Taille du texte" type="number" min="8" max="120" value={selectedElement?.fontSize||30} disabled={!selectedElement||selectedElement.kind!=='text'} onChange={e=>selectedElement&&onElementChange(selectedElement.id,{fontSize:Math.max(8,Math.min(120,Number(e.target.value)||8))})}/></label>
          <div className="v2-ppt-color-picker-wrap"><Palette size={17}/><PresentationColorPicker label={selectedElement?.kind==='shape'?'Forme':'Texte'} value={selectedElement?.color||slide.textColor} recentColors={recentColors} onChange={color=>applyColor(color,selectedElement?value=>onElementChange(selectedElement.id,{color:value}):value=>onSlideChange({textColor:value}))}/></div>
          <label title="Opacité de l’élément sélectionné">Opacité<input aria-label="Opacité de l’élément sélectionné" type="range" min="0" max="100" value={Math.round(selectedOpacity*100)} disabled={!canChangeOpacity} onChange={e=>changeSelectedOpacity(Number(e.target.value))}/><output>{Math.round(selectedOpacity*100)} %</output></label>
        </div>
      </div>
      <div className="v2-ppt-toolbar-row">
        <div className="v2-ppt-toolbar-group v2-ppt-background-control">
          <PresentationColorPicker label="Liseré" value={slide.accent||'#008db0'} recentColors={recentColors} onChange={color=>applyColor(color,value=>onSlideChange({accent:value}))}/>
          <PresentationColorPicker label="Fond" value={slide.background} recentColors={recentColors} onChange={color=>applyColor(color,value=>onSlideChange({background:value}))}/>
        </div>
        <div className="v2-ppt-toolbar-divider"/>
        <div className="v2-ppt-toolbar-group">
          <button type="button" className={magnetEnabled?'active':''} style={magnetEnabled?{background:'#20364c',borderColor:'#4a83ad',color:'#75d8f2'}:undefined} aria-pressed={magnetEnabled} title={magnetEnabled?'Désactiver le magnétisme':'Activer le magnétisme'} onClick={()=>setMagnetEnabled(value=>!value)}><Magnet size={17}/></button>
          <button type="button" title="Premier plan" disabled={!selectedElement} onClick={()=>reorderSelected('front')}><BringToFront size={17}/></button>
          <button type="button" title="Avancer d’un plan" disabled={!selectedElement} onClick={()=>reorderSelected('forward')}><ArrowUp size={17}/></button>
          <button type="button" title="Reculer d’un plan" disabled={!selectedElement} onClick={()=>reorderSelected('backward')}><ArrowDown size={17}/></button>
          <button type="button" title="Arrière-plan" disabled={!selectedElement} onClick={()=>reorderSelected('back')}><SendToBack size={17}/></button>
          <button type="button" title="Grouper les éléments sélectionnés (Maj + clic pour sélectionner)" disabled={selectedElements.length<2} onClick={groupSelected}><Group size={17}/></button>
          <button type="button" title="Dégrouper les éléments" disabled={!selectedElement?.groupId} onClick={ungroupSelected}><Ungroup size={17}/></button>
          <button type="button" title="Aligner à gauche" disabled={!selectedElement} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{x:5})}><AlignLeft size={17}/></button>
          <button type="button" title="Centrer" disabled={!selectedElement} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{x:35})}><AlignCenter size={17}/></button>
          <button type="button" title="Aligner à droite" disabled={!selectedElement} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{x:68})}><AlignRight size={17}/></button>
          <button type="button" title="Dupliquer l’objet sélectionné (Ctrl/Cmd + C puis Ctrl/Cmd + V)" aria-label="Dupliquer l’objet sélectionné" disabled={!selectedElement&&!selectedCore&&selectedIds.length===0} onClick={duplicateSelected}><Copy size={17}/></button>
          <button type="button" title="Supprimer l’objet sélectionné" disabled={!selectedElement&&!selectedCore} onClick={removeSelected}><Trash2 size={17}/></button>
          <button type="button" title="Annuler" aria-label="Annuler" disabled={!canUndo} onClick={undo}><Undo2 size={17}/></button>
          <button type="button" title="Rétablir" aria-label="Rétablir" disabled={!canRedo} onClick={redo}><Redo2 size={17}/></button>
        </div>
      </div>
    </div>
    <div className="v2-ppt-canvas-wrap">
      <div className={"v2-ppt-canvas"+(lineToolActive?" v2-ppt-line-drawing":"")} ref={canvas} onClick={e=>{if(e.target===e.currentTarget)setSelected(null)}}>
        <div className={'v2-slide-canvas v2-slide-layout-'+slide.layout+' v2-slide-template-'+(slide.template||'bullets')} style={{background:slide.background,color:slide.textColor}} onPointerDownCapture={e=>{if(!lineToolActive)return;const r=e.currentTarget.getBoundingClientRect();if(!r.width||!r.height)return;e.preventDefault();e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId);const point={x:Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y:Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))};const draft={x1:point.x,y1:point.y,x2:point.x,y2:point.y};lineDraftRef.current=draft;setLineDraft(draft)}} onPointerMoveCapture={e=>{const d=lineDraftRef.current;if(!lineToolActive||!d)return;const r=e.currentTarget.getBoundingClientRect();const raw={x:Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y:Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))};const snapped=snapLineEndpoint({x:d.x1,y:d.y1},raw,r);const next={...d,x2:snapped.x,y2:snapped.y};lineDraftRef.current=next;setLineDraft(next)}} onPointerUpCapture={e=>{const d=lineDraftRef.current;if(!lineToolActive||!d)return;const r=e.currentTarget.getBoundingClientRect();const rawEnd={x:Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y:Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))};const snappedEnd=snapLineEndpoint({x:d.x1,y:d.y1},rawEnd,r);const x2=snappedEnd.x,y2=snappedEnd.y;lineDraftRef.current=null;setLineDraft(null);const dx=x2-d.x1,dy=y2-d.y1;if(Math.hypot(dx,dy)<0.15)return;setLineToolActive(false);setShowLineToolPicker(false);const centerX=(d.x1+x2)/2,centerY=(d.y1+y2)/2,width=Math.max(6,Math.abs(dx)),height=Math.max(6,Math.abs(dy)),left=Math.max(0,Math.min(100-width,centerX-width/2)),top=Math.max(0,Math.min(100-height,centerY-height/2));const el:SlideElement={id:'line-'+crypto.randomUUID(),kind:'shape',content:lineToolType,x:left,y:top,width,height,fontSize:18,color:slide.accent||'#008db0',shapeType:lineToolType,lineStyle:lineToolStyle,lineWeight:lineToolWeight,lineStartX:(d.x1-left)/width*100,lineStartY:(d.y1-top)/height*100,lineEndX:(x2-left)/width*100,lineEndY:(y2-top)/height*100};onSlideChange({elements:[...(slide.elements||[]),el]});setSelected(null);setSelectedIds([])}} onPointerCancelCapture={()=>{lineDraftRef.current=null;setLineDraft(null)}}>
          <div className="v2-slide-accent" style={{background:slide.accent}}/>{lineDraft&&<svg className="v2-ppt-line-draft" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1={lineDraft.x1} y1={lineDraft.y1} x2={lineDraft.x2} y2={lineDraft.y2} stroke={slide.accent||'#008db0'} strokeWidth={lineToolWeight==='thin'?.35:lineToolWeight==='thick'?1.2:.7} strokeDasharray={lineToolStyle==='dashed'?'2 1.5':lineToolStyle==='dots'?'0 2':'none'} strokeLinecap="round"/></svg>}
          <div className="v2-slide-inner">
            <div className="v2-slide-copy">
              <div className={'v2-slide-subtitle v2-ppt-editable v2-ppt-selectable '+(selected==='core-subtitle'?'v2-ppt-core-selected':'')} onClick={e=>{e.stopPropagation();setSelected('core-subtitle')}} onPointerDown={e=>startCoreDrag(e,'subtitle')} onPointerMove={moveCoreDrag} onPointerUp={stopCoreDrag} onPointerCancel={stopCoreDrag} style={{transform:coreTransform('subtitle'),fontFamily:slide.subtitleFontFamily||undefined,fontSize:slide.subtitleFontSize||undefined,opacity:slide.subtitleOpacity??1}} contentEditable={editing&&selected==='core-subtitle'} suppressContentEditableWarning onDoubleClick={e=>{e.preventDefault();e.stopPropagation();coreDrag.current=null;setSelected('core-subtitle');setEditing(true);setInteractionMode('editing');e.currentTarget.contentEditable='true';e.currentTarget.focus()}} onBlur={e=>{setEditing(false);setInteractionMode('idle');updateText('subtitle',e.currentTarget.innerText)}}>{slide.subtitle}{selected==='core-subtitle'&&(['n','s','e','w','ne','nw','se','sw'].map(dir=><span key={dir} className={`v2-ppt-selection-handle v2-ppt-handle-${dir}`} data-resize-dir={dir} role="presentation" title="Redimensionner" onPointerDown={e=>startCoreResize(e,'subtitle')} onPointerMove={moveResize} onPointerUp={stopResize} onPointerCancel={stopResize}/>))}</div>
              <h1 className={'v2-ppt-editable v2-ppt-selectable '+(selected==='core-title'?'v2-ppt-core-selected':'')} onClick={e=>{e.stopPropagation();setSelected('core-title')}} onPointerDown={e=>startCoreDrag(e,'title')} onPointerMove={moveCoreDrag} onPointerUp={stopCoreDrag} onPointerCancel={stopCoreDrag} style={{transform:coreTransform('title'),fontFamily:slide.titleFontFamily||undefined,fontSize:slide.titleFontSize||undefined,opacity:slide.titleOpacity??1}} contentEditable={editing&&selected==='core-title'} suppressContentEditableWarning onDoubleClick={e=>{e.preventDefault();e.stopPropagation();coreDrag.current=null;setSelected('core-title');setEditing(true);setInteractionMode('editing');e.currentTarget.contentEditable='true';e.currentTarget.focus()}} onBlur={e=>{setEditing(false);setInteractionMode('idle');updateText('title',e.currentTarget.innerText)}}>{slide.title}{selected==='core-title'&&(['n','s','e','w','ne','nw','se','sw'].map(dir=><span key={dir} className={`v2-ppt-selection-handle v2-ppt-handle-${dir}`} data-resize-dir={dir} role="presentation" title="Redimensionner" onPointerDown={e=>startCoreResize(e,'title')} onPointerMove={moveResize} onPointerUp={stopResize} onPointerCancel={stopResize}/>))}</h1>
              <p className={'v2-ppt-editable v2-ppt-body v2-ppt-selectable '+(selected==='core-body'?'v2-ppt-core-selected':'')} onClick={e=>{e.stopPropagation();setSelected('core-body')}} onPointerDown={e=>startCoreDrag(e,'body')} onPointerMove={moveCoreDrag} onPointerUp={stopCoreDrag} onPointerCancel={stopCoreDrag} style={{transform:coreTransform('body'),fontFamily:slide.bodyFontFamily||undefined,fontSize:slide.bodyFontSize||undefined,opacity:slide.bodyOpacity??1}} contentEditable={editing&&selected==='core-body'} suppressContentEditableWarning onDoubleClick={e=>{e.preventDefault();e.stopPropagation();coreDrag.current=null;setSelected('core-body');setEditing(true);setInteractionMode('editing');e.currentTarget.contentEditable='true';e.currentTarget.focus()}} onBlur={e=>{setEditing(false);setInteractionMode('idle');updateText('body',e.currentTarget.innerText)}}>{slide.body}{selected==='core-body'&&(['n','s','e','w','ne','nw','se','sw'].map(dir=><span key={dir} className={`v2-ppt-selection-handle v2-ppt-handle-${dir}`} data-resize-dir={dir} role="presentation" title="Redimensionner" onPointerDown={e=>startCoreResize(e,'body')} onPointerMove={moveResize} onPointerUp={stopResize} onPointerCancel={stopResize}/>))}</p>
            </div>
            {(slide.image||['image-left','image-right','tactical-board'].includes(slide.template||''))&&<div className="v2-slide-image-wrap v2-ppt-slide-image-dropzone" style={{transform:`translate(${slide.imageZoneX??0}%,${slide.imageZoneY??0}%)`,opacity:slide.imageOpacity??1}} onPointerDown={e=>startZoneDrag(e,'image')} onPointerMove={moveZoneDrag} onPointerUp={stopZoneDrag} onPointerCancel={stopZoneDrag} title="Cliquer pour sélectionner · Double-cliquer pour importer ou remplacer l’image" onClick={e=>{e.stopPropagation();setSelected('core-image')}} onDoubleClick={e=>{e.preventDefault();e.stopPropagation();slideImageInput.current?.click()}} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();slideImageInput.current?.click()}}}>{slide.image?<><img src={slide.image} alt="Illustration de la diapositive" style={{objectFit:(slide.imageZoom??1)<1?'contain':'cover',objectPosition:`${slide.imagePositionX??50}% ${slide.imagePositionY??50}%`,transform:`scale(${slide.imageZoom??1})`,transformOrigin:`${slide.imagePositionX??50}% ${slide.imagePositionY??50}%`}}/><span className="v2-ppt-image-replace-hint">Double-cliquer pour remplacer l’image</span></>:<div className="v2-slide-image-placeholder"><ImagePlus/><span>ZONE IMAGE</span><small>Double-cliquer pour importer une image</small></div>}</div>}
          </div>
          {(slide.elements||[]).map(element=><div key={element.id} className={'v2-slide-free-element v2-slide-free-'+element.kind+(selectedIds.includes(element.id)?' selected':'')} data-element-id={element.id} data-shape-type={element.kind==='shape'?element.shapeType||element.content:undefined} style={{left:element.x+'%',top:element.y+'%',width:element.width+'%',height:element.height!==undefined?element.height+'%':undefined,fontSize:element.fontSize+'px',color:element.color,fontFamily:element.fontFamily||undefined,fontWeight:element.bold?'700':'400',fontStyle:element.italic?'italic':'normal',textDecoration:element.underline?'underline':'none',zIndex:element.zIndex??5,opacity:element.opacity??1}} onClick={e=>{e.stopPropagation();if(!e.shiftKey&&!e.ctrlKey&&!e.metaKey){setSelected(element.id);setSelectedIds(element.groupId?(slide.elements||[]).filter(item=>item.groupId===element.groupId).map(item=>item.id):[element.id])}}} onDoubleClick={e=>{e.preventDefault();e.stopPropagation();drag.current=null;if(element.kind==='icon'){setEditing(false);setInteractionMode('editing');setSelected(element.id);setShowIconPicker(true)}else if(element.kind==='image'){imageTargetId.current=element.id;elementImageInput.current?.click()}else if(element.kind==='text'||element.kind==='list'){setSelected(element.id);setEditing(true);setInteractionMode('editing');const editable=e.currentTarget.querySelector('[contenteditable]') as HTMLElement|null;if(editable){editable.contentEditable='true';editable.focus()}}}} onPointerDown={e=>startDrag(e,element)} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag}>
            {element.kind==='image'?<img src={element.content} alt="Élément importé"/>:element.kind==='icon'?(()=>{const E=icons[element.content]||Target;return <E/>})():element.kind==='shape'?<ShapeGraphic shape={(element.shapeType||element.content) as NonNullable<SlideElement['shapeType']>} color={element.color} opacity={element.opacity??1} lineStyle={element.lineStyle} lineWeight={element.lineWeight} lineStartX={element.lineStartX} lineStartY={element.lineStartY} lineEndX={element.lineEndX} lineEndY={element.lineEndY}/>:element.kind==='frame'?<span aria-hidden="true"/>:element.kind==='list'?(()=>{const items=element.content.split(/\r?\n/).filter(line=>line.trim());const common={contentEditable:editing&&selected===element.id,suppressContentEditableWarning:true,onDoubleClick:(e:MouseEvent<HTMLElement>)=>{e.preventDefault();e.stopPropagation();drag.current=null;setSelected(element.id);setEditing(true);e.currentTarget.contentEditable='true';e.currentTarget.focus()},onBlur:(e:FocusEvent<HTMLElement>)=>{onElementChange(element.id,{content:e.currentTarget.innerText});setEditing(false);setInteractionMode('idle')}};return element.listStyle==='number'?<ol {...common}>{items.map((item,index)=><li key={index}>{item}</li>)}</ol>:<ul {...common} style={{listStyleType:element.listStyle||'disc'}}>{items.map((item,index)=><li key={index}>{item}</li>)}</ul>})():<div contentEditable={editing&&selected===element.id&&element.kind==='text'} suppressContentEditableWarning onDoubleClick={e=>{e.preventDefault();e.stopPropagation();drag.current=null;setSelected(element.id);setEditing(true);e.currentTarget.contentEditable='true';e.currentTarget.focus()}} onBlur={e=>{onElementChange(element.id,{content:e.currentTarget.innerText});setEditing(false);setInteractionMode('idle')}}>{element.content}</div>}
            {selected===element.id&&(['n','s','e','w','ne','nw','se','sw'].map(dir=><span key={dir} className={`v2-ppt-selection-handle v2-ppt-handle-${dir}`} data-resize-dir={dir} role="presentation" title="Redimensionner" onPointerDown={e=>startResize(e,element)} onPointerMove={moveResize} onPointerUp={stopResize} onPointerCancel={stopResize}/>))}
          </div>)}
        </div>
      </div>
    </div>
    {slide.image&&<div className="v2-ppt-image-adjust">
      <div className="v2-ppt-image-adjust-head"><b>Recadrage de l’image</b><button type="button" onClick={()=>onSlideChange({imageZoom:1,imagePositionX:50,imagePositionY:50})}>Réinitialiser</button></div>
      <label><span>Zoom</span><input aria-label="Zoom de l’image" type="range" min="0.5" max="3" step="0.05" value={slide.imageZoom??1} onChange={e=>onSlideChange({imageZoom:Number(e.target.value)})}/><output>{Math.round((slide.imageZoom??1)*100)} %</output></label>
      <label><span>Position horizontale</span><input aria-label="Position horizontale de l’image" type="range" min="0" max="100" step="1" value={slide.imagePositionX??50} onChange={e=>onSlideChange({imagePositionX:Number(e.target.value)})}/></label>
      <label><span>Position verticale</span><input aria-label="Position verticale de l’image" type="range" min="0" max="100" step="1" value={slide.imagePositionY??50} onChange={e=>onSlideChange({imagePositionY:Number(e.target.value)})}/></label>
    </div>}
  </div>;
}
