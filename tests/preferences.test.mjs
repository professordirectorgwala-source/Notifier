import test from 'node:test';
import assert from 'node:assert/strict';
import {toggleId,validTime,sessionRemaining,distanceKm} from '../src/state/preferences.ts';
test('save and remove without mutating prior state',()=>{const saved=['a'];assert.deepEqual(toggleId(saved,'b'),['a','b']);assert.deepEqual(toggleId(saved,'a'),[]);assert.deepEqual(saved,['a']);});
test('strict quiet-hour format',()=>{for(const t of ['00:00','23:59','22:15'])assert.equal(validTime(t),true);for(const t of ['24:00','12:60','9:00',''])assert.equal(validTime(t),false);});
test('sharing timer expires and rounds correctly',()=>{assert.equal(sessionRemaining(2000,1001),1);assert.equal(sessionRemaining(2000,2001),0);});
test('distance is symmetric and uses kilometres',()=>{const a={lat:-29.6,lng:30.38},b={lat:-29.59,lng:30.38};assert.equal(distanceKm(a,a),0);assert.ok(Math.abs(distanceKm(a,b)-1.112)<.01);assert.equal(distanceKm(a,b),distanceKm(b,a));});
