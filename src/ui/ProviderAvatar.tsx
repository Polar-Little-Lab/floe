import './provider-avatar.css';
/** Local initials only: provider content never causes third-party image requests. */
export function ProviderAvatar({name}:{name:string|null|undefined}){
 return <span className="provider-avatar" aria-hidden="true">{name?Array.from(name).slice(0,2).join('').toUpperCase():'?'}</span>;
}
