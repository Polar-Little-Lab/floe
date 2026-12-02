/** Shared destinations for Launchpad tabs and the existing Actions palette. */
export const launchpadDestinations=[
 {id:'pulls',label:'Pull requests',command:'View pull requests…',keywords:'github review PR 리뷰'},
 {id:'issues',label:'Issues',command:'View issues…',keywords:'github issues 이슈'},
 {id:'wips',label:'WIPs',command:'View work in progress…',keywords:'WIP working changes 작업 변경'},
 {id:'all',label:'All',command:'View all Launchpad tasks…',keywords:'all tasks 전체 작업'},
 {id:'snoozed',label:'Snoozed',command:'View snoozed tasks…',keywords:'snooze hidden later 숨김 나중'},
 {id:'repositories',label:'Repositories',command:'View repositories…',keywords:'recent favorites open saved 저장소 최근 즐겨찾기'},
] as const;
export type LaunchpadTaskView=typeof launchpadDestinations[number]['id'];
