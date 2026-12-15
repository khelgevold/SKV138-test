import test from 'node:test';
import assert from 'node:assert/strict';
import {selectedPlatforms,matchesPlatform,PLATFORMS} from './platform-selection.mjs';
test('legacy choices retain rental and private boundaries',()=>{
 assert.deepEqual(selectedPlatforms({platform:'Alle plattformer'}),PLATFORMS.slice(0,4));
 assert.deepEqual(selectedPlatforms({platform:'Alle inkl. privat'}),PLATFORMS);
 for(const platform of PLATFORMS)assert.deepEqual(selectedPlatforms({platform}),[platform]);
});
test('explicit selections override legacy values without duplicates',()=>{
 const r={platform:'Alle inkl. privat',platforms:['Finn.no','Direkte','Direkte','invalid']};
 assert.deepEqual(selectedPlatforms(r),['Finn.no','Direkte']);
 assert.equal(matchesPlatform(r,'Airbnb'),false);
 assert.equal(matchesPlatform(r,'Direkte'),true);
 assert.deepEqual(selectedPlatforms({platforms:[],platform:'Alle inkl. privat'}),[]);
});
