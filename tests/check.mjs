import assert from 'node:assert/strict';
import {generateWeek,validateState,newState,validateDay,RECIPES} from '../custom_components/fodmap_planner/frontend/engine.js';
let s=newState();
s.profile.phase='elimination';
validateState(s);
Object.assign(s.profile,{phase:'personal',excluded:['cucumber'],mealCount:4,target:2400,noDrink:true});
s.observations=[{food:'Uhorka',status:'Nejem',amount:'',score:0,day:'2026-01-01',time:'10:00',prep:'',delay:''}];
s.profile.excluded=[];
s.plans=generateWeek(s,'2026-01-05');
validateState(s);
assert.equal(Object.keys(s.plans).length,7);
for(const {meals} of Object.values(s.plans)){
 assert.equal(meals.length,4);
 assert.deepEqual(validateDay(meals,['cucumber']),[]);
 assert(!meals.some(m=>m.id==='snackmilk'));
}
console.log(RECIPES.length,'recipes');
