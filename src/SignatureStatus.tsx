/** Cryptographic validity is separate from signer identity and trust. */
export interface SignatureVerification {fingerprint:string;primaryFingerprint:string|null}
export function SignatureStatus({present,verification,busy=false,onVerify,onCancel}: {present:boolean|undefined;verification?:SignatureVerification;busy?:boolean;onVerify?:()=>void;onCancel?:()=>void}) {
 if(present===undefined)return null;
 return <div><p className="history-base">{onCancel?'Verifying OpenPGP signature…':verification?'OpenPGP signature verified · Identity and trust not established':present?'Signature data present · Not verified':'No signature data detected'}</p>{verification&&<p className="history-base">Signer: <code>{verification.fingerprint}</code>{verification.primaryFingerprint&&<> · Primary: <code>{verification.primaryFingerprint}</code></>}</p>}{onCancel&&<button onClick={onCancel}>Cancel verification</button>}{present&&onVerify&&<button disabled={busy} onClick={onVerify}>{verification?'Verify again':'Verify OpenPGP signature…'}</button>}</div>;
}
