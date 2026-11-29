//! Immutable signed bytes from bounded commit and annotated-tag objects.
use super::*;
pub(crate) struct Payload {pub oid:String,pub content:Vec<u8>,pub signature:Vec<u8>}
const BEGIN:&[u8]=b"-----BEGIN PGP SIGNATURE-----";
const END:&[u8]=b"-----END PGP SIGNATURE-----";
fn tag_payload(bytes:&[u8])->Result<(Vec<u8>,Vec<u8>)>{
    let header_end=bytes.windows(2).position(|w|w==b"\n\n").ok_or("INVALID_TAG_OBJECT")?+2;
    let starts:Vec<_>=bytes.windows(BEGIN.len()).enumerate().filter_map(|(i,w)|(i>=header_end&&w==BEGIN&&(i==0||bytes[i-1]==b'\n')).then_some(i)).collect();
    if starts.is_empty(){return Err("NO_OPENPGP_SIGNATURE".into());}
    if starts.len()!=1{return Err("AMBIGUOUS_TAG_SIGNATURE".into());}
    let offset=starts[0];let signature=&bytes[offset..];
    if signature.len()>65536||!signature.strip_suffix(b"\n").unwrap_or(signature).ends_with(END){return Err("INVALID_TAG_SIGNATURE".into());}
    Ok((bytes[..offset].to_vec(),signature.to_vec()))
}
impl Session {
    pub(crate) fn signature_payload(&mut self,revision:&str,oid:&str)->Result<Payload>{
        self.fresh(revision)?;
        if oid.len()!=40||!oid.bytes().all(|b|b.is_ascii_hexdigit()){return Err("INVALID_OBJECT_ID".into());}
        let id=Oid::from_str(oid).map_err(err)?;let repo=open(&self.root)?;let odb=repo.odb().map_err(err)?;
        let (size,kind)=odb.read_header(id).map_err(err)?;
        if size>1024*1024{return Err("SIGNATURE_OBJECT_LIMIT".into());}
        let (content,signature)=match kind {
            git2::ObjectType::Commit=>{
                let (signature,content)=repo.extract_signature(&id,None).map_err(|error|if error.code()==git2::ErrorCode::NotFound {"NO_OPENPGP_SIGNATURE".into()}else{err(error)})?;
                (content.to_vec(),signature.to_vec())
            }
            git2::ObjectType::Tag=>tag_payload(odb.read(id).map_err(err)?.data())?,
            _=>return Err("SIGNATURE_REQUIRES_COMMIT_OR_TAG".into()),
        };
        if signature.len()>65536||!signature.starts_with(BEGIN){return Err("UNSUPPORTED_SIGNATURE_FORMAT".into());}
        self.fresh(revision)?;
        Ok(Payload{oid:id.to_string(),content,signature})
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn annotated_tag_signature_preserves_exact_original_bytes(){
        let payload=b"object 0000000000000000000000000000000000000000\ntype commit\ntag v1\ntagger Fixture <fixture@example.invalid> 1 +0000\n\nmessage\n";
        let armor=b"-----BEGIN PGP SIGNATURE-----\nfixture\n-----END PGP SIGNATURE-----\n";
        let bytes=[payload.as_slice(),armor.as_slice()].concat();
        let (content,signature)=tag_payload(&bytes).unwrap();assert_eq!(content,payload);assert_eq!(signature,armor);
        assert!(tag_payload(payload).is_err());
        assert!(tag_payload(&[bytes.as_slice(),b"trailing text"].concat()).is_err());
        assert!(tag_payload(&[bytes.as_slice(),armor.as_slice()].concat()).is_err());
    }
}
