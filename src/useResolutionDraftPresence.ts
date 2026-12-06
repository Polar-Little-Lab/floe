import {useEffect} from 'react';
import {registerUnsavedResolution} from './resolutionDraftPresence';
export function useResolutionDraftPresence(dirty:boolean){
 useEffect(()=>dirty?registerUnsavedResolution():undefined,[dirty]);
}
