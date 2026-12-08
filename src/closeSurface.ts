/** Close the visible workspace before considering its underlying repository tab. */
export type CloseSurfaceState = {
 preferences: boolean;
 launchpad: boolean;
 newTab: boolean;
 commitFiles?: boolean;
 file?: boolean;
 history?: boolean;
 repository: boolean;
};
export function closeSurfaceTarget(state: CloseSurfaceState) {
 if (state.preferences) return 'preferences';
 if (state.newTab) return 'newTab';
 if (state.launchpad) return 'launchpad';
 if (state.history) return 'history';
 if (state.file) return 'file';
 if (state.commitFiles) return 'commitFiles';
 if (state.repository) return 'repository';
 return 'none';
}
