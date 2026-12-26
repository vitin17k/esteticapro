import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizePlate, validPlate, formatPlate, historyFor, totalFor, received, balance, paymentState, summaryFor, paymentsFor, matchesOrder, isLate} from '../src/lib/order-utils.ts';
import {parseBackup, restoreBackup} from '../src/lib/backup.ts';
const base={id:'1',plate:'ABC-1234',clientName:'Teste Fictício',clientPhone:'00000000000',make:'Marca',model:'Modelo',category:'Hatch',services:['Lavagem','Higienização'],serviceItems:[{id:'a',name:'Lavagem',price:120},{id:'b',name:'Higienização',price:80}],discount:20,value:180,status:'Na Fila',entryDate:'2026-12-26T09:00:00.000Z',lastStatusUpdate:'2026-12-26T09:00:00.000Z',dueDate:'2026-12-26T12:00:00.000Z',damages:[],observations:'INTERNA',arrivalCondition:'RISCO',customerRequest:'PEDIDO',payments:[{id:'p1',amount:50,method:'Pix',date:'2026-12-26T09:00:00.000Z'}]};
test('recebimento, desconto, quitação e duas visitas',()=>{
 assert.equal(totalFor(base.serviceItems,20),180);
 assert.equal(received(base),50);assert.equal(balance(base),130);assert.equal(paymentState(base),'Parcial');
 const delivered={...base,status:'Entregue',payments:[...base.payments,{id:'p2',amount:130,method:'Crédito',date:'2026-12-26T12:00:00.000Z'}]};
 assert.equal(paymentState(delivered),'Quitado');assert.equal(balance(delivered),0);
 const second={...base,id:'2',entryDate:'2026-12-27T09:00:00.000Z',plate:'ABC1234'};
 const saved=JSON.parse(JSON.stringify([delivered,second]));assert.deepEqual(historyFor(saved,'abc1234').map(v=>v.id),['2','1']);assert.equal(received(saved[0]),180);
 assert.equal(validPlate('ABC-1234'),true);assert.equal(validPlate('ABC1D23'),true);assert.equal(validPlate('abc12'),false);
 assert.equal(formatPlate('abc1234'),'ABC-1234');assert.equal(normalizePlate('abc-1234'),'ABC1234');assert.equal(matchesOrder(base,'ABC1234'),true);assert.equal(matchesOrder(base,'teste ficticio'),true);
 assert.equal(isLate(base,new Date('2026-12-26T13:00:00Z').getTime()),true);const summary=summaryFor(base);assert.ok(summary.includes('180,00'));for(const secret of ['INTERNA','RISCO','PEDIDO'])assert.ok(!summary.includes(secret));
});
test('preserva pagamentos legados sem inventar entradas',()=>{
 assert.equal(paymentsFor({...base,payments:undefined,status:'Entregue',paymentMethod:'Pix'})[0].amount,180);
 assert.equal(paymentsFor({...base,payments:undefined,status:'Entregue',paymentMethod:undefined}).length,0);
 assert.equal(paymentsFor({...base,payments:[],status:'Entregue',paymentMethod:'Pix'}).length,0);
});
test('backup preserva fotos e pagamentos e rejeita arquivo inválido',()=>{
 const raw={format:'esteticapro-backup-v1',vehicles:[{...base,beforePhotos:['data:image/jpeg;base64,YWJj']}],employees:[],services:[],company:{name:'Teste',phone:''}};
 const parsed=parseBackup(JSON.stringify(raw));assert.deepEqual(parsed,raw);
 const map=new Map();const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};restoreBackup(parsed,storage);assert.deepEqual(JSON.parse(map.get('esteticapro_vehicles')),raw.vehicles);
 assert.throws(()=>parseBackup('{"format":"esteticapro-backup-v1","vehicles":[{}]}'));
});
