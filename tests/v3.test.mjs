import test from 'node:test';
import assert from 'node:assert/strict';
import {balance,received,paymentsFor,phoneKey} from '../src/lib/order-utils.ts';
import {parseBackup} from '../src/lib/backup.ts';
test('pagamento cancelado permanece no histórico mas não compõe caixa',()=>{
 const v={value:180,payments:[{id:'a',amount:50,method:'Pix',date:'2026-12-26T10:00:00Z'},{id:'b',amount:130,method:'Pix',date:'2026-12-26T10:30:00Z',voidedAt:'2026-12-26T11:00:00Z',voidReason:'Erro de digitação'}]};assert.equal(v.payments.length,2);assert.equal(paymentsFor(v).length,1);assert.equal(received(v),50);assert.equal(balance(v),130)
});
test('telefone brasileiro é agrupado com e sem +55',()=>{assert.equal(phoneKey('+55 (11) 99999-1234'),phoneKey('(11) 99999-1234'))});
test('backup mantém novas despesas, preferências e diárias congeladas',()=>{const document={format:'esteticapro-backup-v1',vehicles:[],services:[],employees:[{id:'x',name:'QA',role:'QA',dailyRate:120,active:false,attendance:[{date:'2026-12-24',status:'Presente',paymentStatus:'Pago',rateSnapshot:80,paidAt:'2026-12-24T12:00:00Z'},{date:'2026-12-25',status:'Presente',paymentStatus:'Pendente',rateSnapshot:100}]}],company:{name:'QA',phone:'0',yardAlerts:false,yardCapacity:4,expenses:[{id:'e',description:'QA',category:'Materiais',amount:20,date:'2026-12-26',method:'Pix'}]}};const parsed=parseBackup(JSON.stringify(document));assert.deepEqual(parsed,document);assert.throws(()=>parseBackup(JSON.stringify({...document,company:{...document.company,expenses:[{...document.company.expenses[0],amount:-1}]}})))});
