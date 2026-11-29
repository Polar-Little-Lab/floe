import {expect,test} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {SignatureStatus} from './SignatureStatus';
test('signature presence alone never claims verification and offers explicit verification',()=>{
 const html=renderToStaticMarkup(<SignatureStatus present onVerify={()=>{}}/>);
 expect(html).toContain('Not verified');expect(html).toContain('Verify OpenPGP signature');
 expect(html).not.toContain('signature verified');
});
test('successful verification retains the identity and trust limitation',()=>{
 const html=renderToStaticMarkup(<SignatureStatus present verification={{fingerprint:'A'.repeat(40),primaryFingerprint:'B'.repeat(40)}} busy onVerify={()=>{}}/>);
 expect(html).toContain('OpenPGP signature verified');expect(html).toContain('Identity and trust not established');
 expect(html).toContain('A'.repeat(40));expect(html).toContain('B'.repeat(40));
 expect(html).toContain('disabled="">Verify again');
});
test('unsigned objects expose no verification action',()=>{
 const html=renderToStaticMarkup(<SignatureStatus present={false} onVerify={()=>{}}/>);
 expect(html).toContain('No signature data detected');expect(html).not.toContain('<button');
});

test('verification exposes cancellation while disabling duplicate requests',()=>{
 const html=renderToStaticMarkup(<SignatureStatus present busy onVerify={()=>{}} onCancel={()=>{}}/>);
 expect(html).toContain('Verifying OpenPGP signature');
 expect(html).toContain('<button>Cancel verification</button>');
 expect(html).toContain('disabled="">Verify OpenPGP signature');
 expect(html).not.toContain('signature verified ·');
});
