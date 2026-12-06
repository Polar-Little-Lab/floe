import type {CommitTree} from './api';
export type WholeCommitEntry=CommitTree['entries'][number]&{folder:string;offset:number};
type Entry=WholeCommitEntry;
type Frame={path:string;offset:number;index:number;page:CommitTree|null};
export type CommitTreeBatch={entries:Entry[];done:boolean;depthLimited:number};
/** Bounded depth-first enumeration using the existing authorized directory reads.
 * A failed batch never advances the cursor; callers can retry without losing files.
 * Symlink/gitlink entries are returned as leaves and are never followed.
 */
export class CommitTreePager {
 private frames:Frame[]=[{path:'',offset:0,index:0,page:null}];
 private pending=false;
 constructor(private readonly oid:string,private readonly read:(path:string,offset:number)=>Promise<CommitTree>){}
 async next():Promise<CommitTreeBatch>{
  if(this.pending)throw new Error('TREE_READ_BUSY');
  this.pending=true;
  const frames=this.frames.map(frame=>({...frame}));
  const entries:Entry[]=[];let reads=0,depthLimited=0;
  try {
   while(frames.length&&entries.length<256&&reads<64){
    const frame=frames[frames.length-1];
    if(!frame.page){
     const page=await this.read(frame.path,frame.offset);reads++;
     if(page.oid!==this.oid||page.path!==frame.path||page.offset!==frame.offset||page.entries.length>2000||page.nextOffset!==null&&(page.nextOffset!==frame.offset+page.entries.length||page.nextOffset<=frame.offset))throw new Error('INVALID_TREE_PAGE');
     frame.page=page;
    }
    const page=frame.page;
    if(frame.index>=page.entries.length){
     if(page.nextOffset!==null){frame.offset=page.nextOffset;frame.index=0;frame.page=null;}else frames.pop();
     continue;
    }
    const entry=page.entries[frame.index++];entries.push({...entry,folder:frame.path,offset:frame.offset});
    if(entry.kind==='folder'){
     if(frames.length>=64){depthLimited++;continue;}
     if(!entry.path.startsWith(frame.path?frame.path+'/':'')||entry.path===frame.path)throw new Error('INVALID_TREE_PATH');
     frames.push({path:entry.path,offset:0,index:0,page:null});
    }
   }
   this.frames=frames;
   return {entries,done:frames.length===0,depthLimited};
  }finally{this.pending=false;}
 }
}
