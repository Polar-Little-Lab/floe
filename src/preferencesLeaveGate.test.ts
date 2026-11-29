import {expect,test,vi} from 'vitest';
import {PreferencesLeaveGate} from './preferencesLeaveGate';

test('clean settings navigate immediately without a confirmation or cancellation',()=>{
 const gate=new PreferencesLeaveGate(),action=vi.fn(),cancel=vi.fn();
 expect(gate.request(action,cancel)).toBe(false);expect(action).toHaveBeenCalledTimes(1);expect(cancel).not.toHaveBeenCalled();
});
test('saving one category does not discard another category’s unsaved input',()=>{
 const gate=new PreferencesLeaveGate(),action=vi.fn();
 gate.register('general',true);gate.register('ui',true);gate.register('general',false);
 expect(gate.request(action)).toBe(true);expect(action).not.toHaveBeenCalled();
 gate.keep();gate.register('ui',false);
 expect(gate.request(action)).toBe(false);expect(action).toHaveBeenCalledTimes(1);
});
test('keep editing acknowledges cancelled shutdown and permits a later request',()=>{
 const gate=new PreferencesLeaveGate(),action=vi.fn(),cancel=vi.fn();gate.register('profile',true);
 expect(gate.request(action,cancel)).toBe(true);gate.keep();gate.keep();
 expect(cancel).toHaveBeenCalledTimes(1);expect(action).not.toHaveBeenCalled();
 expect(gate.request(action,cancel)).toBe(true);gate.discard();gate.discard();
 expect(action).toHaveBeenCalledTimes(1);expect(cancel).toHaveBeenCalledTimes(1);
});
test('a competing request is cancelled without replacing the initial destination',()=>{
 const gate=new PreferencesLeaveGate(),first=vi.fn(),second=vi.fn(),cancel=vi.fn();gate.register('template',true);
 expect(gate.request(first)).toBe(true);expect(gate.request(second,cancel)).toBe(false);
 expect(cancel).toHaveBeenCalledTimes(1);gate.discard();
 expect(first).toHaveBeenCalledTimes(1);expect(second).not.toHaveBeenCalled();
});
test('an action failure does not leave the coordinator permanently pending',()=>{
 const gate=new PreferencesLeaveGate();gate.register('ui',true);
 gate.request(()=>{throw Error('failed');});expect(()=>gate.discard()).toThrow('failed');
 expect(gate.request(vi.fn())).toBe(true);
});

test('in-flight settings operations reject departure and acknowledge cancellation',()=>{
 const gate=new PreferencesLeaveGate(),action=vi.fn(),cancel=vi.fn();
 gate.register('identity',true,true);
 expect(gate.request(action,cancel)).toBe(false);
 expect(cancel).toHaveBeenCalledTimes(1);expect(action).not.toHaveBeenCalled();
 gate.register('identity',true,false);
 expect(gate.request(action,cancel)).toBe(true);
 gate.discard();expect(action).toHaveBeenCalledTimes(1);
});
test('a save starting after confirmation blocks discard without stranding shutdown',()=>{
 const gate=new PreferencesLeaveGate(),action=vi.fn(),cancel=vi.fn();
 gate.register('gitflow',true);gate.request(action,cancel);
 gate.register('gitflow',true,true);gate.discard();
 expect(action).not.toHaveBeenCalled();expect(cancel).toHaveBeenCalledTimes(1);
 gate.register('gitflow',false,false);
 expect(gate.request(action)).toBe(false);expect(action).toHaveBeenCalledTimes(1);
});
