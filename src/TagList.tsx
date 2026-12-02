import type {TagRef} from './types';
import type {CommitMenuItem} from './CommitContextMenu';
import {Tag} from './OriginalIcons';
import {ReferenceRow} from './ui/ReferenceRow';
import {ReferenceTree} from './ui/ReferenceTree';

/** Preserve full ref names in actions while displaying slash-separated folders. */
export function TagList({tags,filtering,busy,onSelect,actions}:{tags:TagRef[];filtering:boolean;busy:boolean;onSelect:(oid:string|null)=>void;actions:(tag:TagRef)=>CommitMenuItem[]}){
 return <ReferenceTree itemLabel="tags" items={tags} filtering={filtering} renderRow={(tag,label)=><ReferenceRow label={label} accessibleLabel={`Navigate to tag ${tag.name}`} icon={<Tag size={13}/>} disabled={busy||!tag.oid} busy={busy} title={`${tag.name} · ${tag.annotated?'Annotated tag':'Lightweight tag'}`} onSelect={()=>onSelect(tag.oid)} menuLabel={`Tag actions ${tag.name}`} actions={actions(tag)}/>}/>;
}
