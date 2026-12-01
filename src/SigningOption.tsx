export function SigningOption({checked,disabled,label,onChange}:{checked:boolean;disabled:boolean;label:string;onChange:(value:boolean)=>void}){
 return <label><input type="checkbox" checked={checked} disabled={disabled} onChange={event=>onChange(event.target.checked)}/>{label}</label>;
}
