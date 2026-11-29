import type {SavedWorkspaceView} from './namedWorkspaces';

export function prepareSavedView({views,current,name,selectedId,replaceFilters=false}:{views:SavedWorkspaceView[];current:Omit<SavedWorkspaceView,'id'|'name'>;name:string;selectedId:string|null;replaceFilters?:boolean}):SavedWorkspaceView{
 const clean=name.trim();
 if(!clean||new TextEncoder().encode(clean).length>256||/[\u0000-\u001f\u007f]/.test(clean))throw Error('Enter a view name up to 256 bytes.');
 const selected=selectedId===null?undefined:views.find(view=>view.id===selectedId);
 if(selectedId!==null&&!selected)throw Error('The selected view no longer exists.');
 if(selectedId===null&&views.length>=50)throw Error('Up to 50 saved views per workspace.');
 const source=selected&&!replaceFilters?selected:current;
 return {...source,filters:{...source.filters},id:selected?.id??crypto.randomUUID(),name:clean};
}
