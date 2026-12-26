import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const hook=registerHooks({resolve(specifier,context,next){return next(specifier==='./order-utils'?specifier+'.ts':specifier,context)}});
const {dashboardMetrics,periodBounds}=await import('../src/lib/dashboard-utils.ts');
hook.deregister();
const now=new Date(2026,11,26,12);
const iso=(day,h=10)=>new Date(2026,11,day,h).toISOString();
const base={id:'a',plate:'ABC-1234',clientName:'Teste',clientPhone:'',make:'Fiat',model:'Uno',category:'Hatch',value:180,services:['Lavagem','Polimento'],status:'Na Fila',entryDate:iso(26),lastStatusUpdate:iso(26),dueDate:iso(26,11),damages:[],payments:[{id:'p',amount:50,method:'Pix',date:iso(26)}]};
const vehicles=[base,{...base,id:'b',plate:'ABC1234',value:80,status:'Entregue',lastStatusUpdate:iso(26),payments:[{id:'x',amount:80,method:'Pix',date:iso(26)}]}, {...base,id:'c',plate:'DEF1A23',value:120,entryDate:iso(20),status:'Pronto para Entrega',payments:[{id:'y',amount:120,method:'Pix',date:iso(26)}]}, {...base,id:'d',plate:'ZZZ1234',value:999,status:'Cancelado',payments:[{id:'z',amount:999,method:'Pix',date:iso(26),voidedAt:iso(26)}]}];
test('dashboard separa valor contratado, recebimentos por data, saldo e carros únicos',()=>{
 const m=dashboardMetrics(vehicles,[],{name:'QA',phone:'',expenses:[{amount:40,date:'2026-12-26'},{amount:100,date:'2026-12-26',voidedAt:iso(26)}]},'today',now);
 assert.equal(m.total,260);assert.equal(m.incoming,250);assert.equal(m.outstanding,130);assert.equal(m.outstandingAll,130);assert.equal(m.unique,1);assert.equal(m.orders.length,2);assert.equal(m.delivered.length,1);assert.equal(m.ticket,130);assert.equal(m.cash,210);assert.equal(m.yard.length,2);assert.equal(m.late.length,1);
});
test('período mantém operação corrente e filtra ordens anteriores',()=>{const m=dashboardMetrics(vehicles,[],{name:'QA',phone:''},'week',now);assert.equal(m.total,380);assert.equal(m.unique,2);assert.equal(m.yard.length,2);assert.deepEqual(periodBounds('month',now),{from:'2026-12-01',to:'2026-12-26'});assert.deepEqual(periodBounds('all',now),{from:'',to:''})});
