/** Presence alone is never evidence of cryptographic validity or signer trust. */
export function SignatureStatus({present}: {present: boolean | undefined}) {
  if (present === undefined) return null;
  return <p className="history-base" title="Signature verification and signer trust have not been checked.">{present ? 'Signature data present · Not verified' : 'No signature data detected'}</p>;
}
