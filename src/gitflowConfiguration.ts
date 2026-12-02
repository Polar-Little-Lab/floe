import type {GitflowSettings} from './api';
export function isGitflowConfigured(settings:GitflowSettings|null){return !!settings&&!!settings.main&&!!settings.develop&&settings.feature!==null&&settings.release!==null&&settings.hotfix!==null&&settings.missingBranches.length===0&&!settings.warnings?.length;}
