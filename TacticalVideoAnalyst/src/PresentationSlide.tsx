import { useRef, useState, type PointerEvent } from 'react';
import { Activity, AlignCenter, AlignLeft, AlignRight, Bold, Flag, ImagePlus, Italic, Lightbulb, Palette, Shield, Star, Target, Trash2, Trophy, Type, Underline, Users, Zap } from 'lucide-react';

export type SlideElement = {
  id:string;
  kind:'text'|'image'|'icon';
  content:string;
  x:number;
  y:number;
  width:number;
  fontSize:number;
  color:string;
  bold?:boolean;
  italic?:boolean;
  underline?:boolean;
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
  background:string;
  accent:string;
  textColor:string;
  icon:string;
  layout:'center'|'split'|'cover';
  template?:'cover'|'section'|'bullets'|'stats'|'conclusion';
  elements?:SlideElement[];
};

const icons:Record<string,any>={activity:Activity,flag:Flag,idea:Lightbulb,shield:Shield,star:Star,target:Target,trophy:Trophy,team:Users,energy:Zap};

export const createClassicSlide=(template:NonNullable<PresentationSlide['template']>='bullets',theme:'dark'|'light'='dark'):PresentationSlide=>{
  const presets={
    cover:{title:'Titre de la présentation',subtitle:'ANALYSE DU MATCH',body:'Une phrase pour présenter le sujet et le contexte.',icon:'target',layout:'cover' as const},
    section:{title:'Titre de la partie',subtitle:'PARTIE 01 · CONTEXTE',body:'Présente ici le thème de cette nouvelle partie.',icon:'flag',layout:'center' as const},
    bullets:{title:'Points clés à retenir',subtitle:'SYNTHÈSE',body:'• Premier point à présenter\\n• Deuxième point à présenter\\n• Troisième point à présenter',icon:'activity',layout:'split' as const},
    stats:{title:'Les chiffres clés',subtitle:'INDICATEURS DE PERFORMANCE',body:'12\\nActions positives\\n\\n78 %\\nRéussite\\n\\n5\\nSituations à corriger',icon:'trophy',layout:'center' as const},
    conclusion:{title:'Conclusion',subtitle:'À RETENIR',body:'Les enseignements principaux et les priorités de travail pour la suite.',icon:'star',layout:'cover' as const}
  };
  const palette=theme==='light'?{background:'#f3f6fa',accent:'#008db0',textColor:'#142438'}:{background:'#101d2d',accent:'#008db0',textColor:'#f8fafc'};
  return {id:'slide-'+Math.random().toString(36).slice(2,10),type:'classic',template,...palette,...presets[template],elements:[]};
};

export function PresentationSlideCanvas({slide,compact=false}:{slide:PresentationSlide;compact?:boolean}) {
  const Icon=icons[slide.icon]||Target;
  return <div className={'v2-slide-canvas v2-slide-layout-'+slide.layout+' v2-slide-template-'+(slide.template||'bullets')+(compact?' compact':'')} style={{background:slide.background,color:slide.textColor}}>
    <div className="v2-slide-accent" style={{background:slide.accent}}/>
    <div className="v2-slide-inner">
      <div className="v2-slide-copy">
        <div className="v2-slide-icon" style={{color:slide.accent}}><Icon/></div>
        {slide.subtitle&&<div className="v2-slide-subtitle" style={{color:slide.accent}}>{slide.subtitle}</div>}
        <h1>{slide.title||'Titre de la diapositive'}</h1>
        {slide.body&&<p>{slide.body}</p>}
      </div>
      {slide.image&&<div className="v2-slide-image-wrap"><img src={slide.image} alt="Illustration de la diapositive"/></div>}
    </div>
    {(slide.elements||[]).map(element=><div key={element.id} className={'v2-slide-free-element v2-slide-free-'+element.kind} style={{left:element.x+'%',top:element.y+'%',width:element.width+'%',fontSize:element.fontSize+'px',color:element.color}}>{element.kind==='image'?<img src={element.content} alt="Élément importé"/>:element.kind==='icon'?(()=>{const E=icons[element.content]||Target;return <E/>})():element.content}</div>)}
  </div>;
}

type EditorProps={
  slide:PresentationSlide;
  onSlideChange:(patch:Partial<PresentationSlide>)=>void;
  onElementChange:(id:string,patch:Partial<SlideElement>)=>void;
  onElementRemove:(id:string)=>void;
  onElementAdd:(kind:SlideElement['kind'],content?:string)=>void;
  onImageImport:(file?:File)=>void;
};

export function PresentationEditor({slide,onSlideChange,onElementChange,onElementRemove,onElementAdd,onImageImport}:EditorProps){
  const [selected,setSelected]=useState<string|null>(null);
  const [editing,setEditing]=useState(false);
  const [dragPreview,setDragPreview]=useState<{id:string;x:number;y:number}|null>(null);
  const dragPreviewRef=useRef<{id:string;x:number;y:number}|null>(null);
  const drag=useRef<{id:string;startX:number;startY:number;x:number;y:number;rect:DOMRect}|null>(null);
  const canvas=useRef<HTMLDivElement>(null);
  const selectedElement=(slide.elements||[]).find(e=>e.id===selected);
  const SlideIcon=icons[slide.icon]||Target;
  const updateText=(field:'title'|'subtitle'|'body',value:string)=>onSlideChange({[field]:value} as Partial<PresentationSlide>);
  const startDrag=(event:PointerEvent<HTMLDivElement>,element:SlideElement)=>{
    if((event.target as HTMLElement).closest('[contenteditable="true"]'))return;
    const rect=canvas.current?.getBoundingClientRect();if(!rect)return;
    event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);setSelected(element.id);
    drag.current={id:element.id,startX:event.clientX,startY:event.clientY,x:element.x,y:element.y,rect};
    const initial={id:element.id,x:element.x,y:element.y};dragPreviewRef.current=initial;setDragPreview(initial);
  };
  const moveDrag=(event:React.PointerEvent<HTMLDivElement>)=>{
    const d=drag.current;if(!d)return;
    const x=Math.max(0,Math.min(96,d.x+(event.clientX-d.startX)/d.rect.width*100));
    const y=Math.max(0,Math.min(94,d.y+(event.clientY-d.startY)/d.rect.height*100));
    const preview={id:d.id,x,y};dragPreviewRef.current=preview;setDragPreview(preview);
  };
  const stopDrag=()=>{const preview=dragPreviewRef.current;if(preview)onElementChange(preview.id,{x:preview.x,y:preview.y});drag.current=null;dragPreviewRef.current=null;setDragPreview(null)};
  return <div className="v2-presentation-editor">
    <div className="v2-ppt-toolbar">
      <div className="v2-ppt-toolbar-group">
        <button type="button" title="Ajouter une zone de texte" onClick={()=>{onElementAdd('text');setSelected(null)}}><Type size={17}/><span>Texte</span></button>
        <label title="Insérer une image"><ImagePlus size={17}/><span>Image</span><input type="file" accept="image/*" onChange={e=>{onImageImport(e.target.files?.[0]);e.currentTarget.value=''}}/></label>
        <button type="button" title="Ajouter une icône" onClick={()=>{onElementAdd('icon','target')}}><Target size={17}/><span>Icône</span></button>
      </div>
      <div className="v2-ppt-toolbar-divider"/>
      <div className="v2-ppt-toolbar-group">
        <button type="button" title="Gras" disabled={!selectedElement||selectedElement.kind!=='text'} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{bold:!selectedElement.bold})}><Bold size={17}/></button>
        <button type="button" title="Italique" disabled={!selectedElement||selectedElement.kind!=='text'} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{italic:!selectedElement.italic})}><Italic size={17}/></button>
        <button type="button" title="Souligné" disabled={!selectedElement||selectedElement.kind!=='text'} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{underline:!selectedElement.underline})}><Underline size={17}/></button>
        <label title="Taille du texte">Taille<input aria-label="Taille du texte" type="number" min="8" max="120" value={selectedElement?.fontSize||30} disabled={!selectedElement||selectedElement.kind!=='text'} onChange={e=>selectedElement&&onElementChange(selectedElement.id,{fontSize:Math.max(8,Math.min(120,Number(e.target.value)||8))})}/></label>
        <label title="Largeur de l’objet">Largeur %<input aria-label="Largeur de l’objet" type="number" min="5" max="100" value={selectedElement?.width||30} disabled={!selectedElement} onChange={e=>selectedElement&&onElementChange(selectedElement.id,{width:Math.max(5,Math.min(100,Number(e.target.value)||5))})}/></label>
        <label title="Couleur du texte"><Palette size={17}/><input aria-label="Couleur" type="color" value={selectedElement?.color||slide.textColor} onChange={e=>selectedElement?onElementChange(selectedElement.id,{color:e.target.value}):onSlideChange({textColor:e.target.value})}/></label>
        <label title="Couleur de fond">Fond<input aria-label="Couleur de fond" type="color" value={slide.background} onChange={e=>onSlideChange({background:e.target.value})}/></label>
      </div>
      <div className="v2-ppt-toolbar-divider"/>
      <div className="v2-ppt-toolbar-group">
        <button type="button" title="Aligner à gauche" disabled={!selectedElement} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{x:5})}><AlignLeft size={17}/></button>
        <button type="button" title="Centrer" disabled={!selectedElement} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{x:35})}><AlignCenter size={17}/></button>
        <button type="button" title="Aligner à droite" disabled={!selectedElement} onClick={()=>selectedElement&&onElementChange(selectedElement.id,{x:68})}><AlignRight size={17}/></button>
        <button type="button" title="Supprimer l’objet sélectionné" disabled={!selectedElement} onClick={()=>{if(selectedElement){onElementRemove(selectedElement.id);setSelected(null)}}}><Trash2 size={17}/></button>
      </div>
      <div className="v2-ppt-toolbar-spacer"/>
      <label className="v2-ppt-layout">Disposition<select value={slide.layout} onChange={e=>onSlideChange({layout:e.target.value as PresentationSlide['layout']})}><option value="split">Texte + image</option><option value="center">Centré</option><option value="cover">Couverture</option></select></label>
    </div>
    <div className="v2-ppt-canvas-wrap">
      <div className="v2-ppt-canvas" ref={canvas} onClick={e=>{if(e.target===e.currentTarget)setSelected(null)}}>
        <div className={'v2-slide-canvas v2-slide-layout-'+slide.layout} style={{background:slide.background,color:slide.textColor}}>
          <div className="v2-slide-accent" style={{background:slide.accent}}/>
          <div className="v2-slide-inner">
            <div className="v2-slide-copy">
              <div className="v2-slide-icon" style={{color:slide.accent}}><SlideIcon/></div>
              <div className="v2-slide-subtitle v2-ppt-editable" contentEditable suppressContentEditableWarning onDoubleClick={e=>e.currentTarget.focus()} onBlur={e=>updateText('subtitle',e.currentTarget.innerText)}>{slide.subtitle}</div>
              <h1 className="v2-ppt-editable" contentEditable suppressContentEditableWarning onDoubleClick={e=>e.currentTarget.focus()} onBlur={e=>updateText('title',e.currentTarget.innerText)}>{slide.title}</h1>
              <p className="v2-ppt-editable v2-ppt-body" contentEditable suppressContentEditableWarning onDoubleClick={e=>e.currentTarget.focus()} onBlur={e=>updateText('body',e.currentTarget.innerText)}>{slide.body}</p>
            </div>
            {slide.image&&<div className="v2-slide-image-wrap"><img src={slide.image} alt="Illustration de la diapositive"/></div>}
          </div>
          {(slide.elements||[]).map(element=><div key={element.id} className={'v2-slide-free-element v2-slide-free-'+element.kind+(selected===element.id?' selected':'')} style={{left:element.x+'%',top:element.y+'%',width:element.width+'%',fontSize:element.fontSize+'px',color:element.color,fontWeight:element.bold?'700':'400',fontStyle:element.italic?'italic':'normal',textDecoration:element.underline?'underline':'none'}} onClick={e=>{e.stopPropagation();setSelected(element.id)}} onPointerDown={e=>startDrag(e,element)} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag}>
            {element.kind==='image'?<img src={element.content} alt="Élément importé"/>:element.kind==='icon'?(()=>{const E=icons[element.content]||Target;return <E/>})():<div contentEditable={editing&&selected===element.id} suppressContentEditableWarning onDoubleClick={e=>{e.stopPropagation();setSelected(element.id);setEditing(true);e.currentTarget.focus()}} onBlur={e=>{onElementChange(element.id,{content:e.currentTarget.innerText});setEditing(false)}}>{element.content}</div>}
            {selected===element.id&&<span className="v2-ppt-selection-handle" aria-hidden="true"/>}
          </div>)}
        </div>
      </div>
    </div>
    <div className="v2-ppt-editor-hint">Double-clique sur un texte pour le modifier · Clique sur un objet pour le sélectionner · Fais-le glisser pour le déplacer.</div>
  </div>;
}
