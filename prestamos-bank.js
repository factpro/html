/* Add the linked movements once to existing demo accounts, reversing their prior in-memory overlay before refreshing. */
(function(){
 const A=parent.OrdenBusinessLoans;if(!A)return;
 let applied=[];
 const map={'BCP Soles':1,'Interbank Soles':2,'Caja principal':3,'BBVA Soles':6,'BCP Dólares':7};
 function accountFor(m){if(map[m.account])return map[m.account];let a=accounts.find(a=>a.loanAccount===m.account&&a.currency===m.currency);if(a)return a.id;let id=Math.max(0,...accounts.map(a=>a.id))+1;accounts.push({id,name:m.account,type:m.account.startsWith('Caja')?'Caja':'Banco',num:'—',currency:m.currency,balance:0,style:'blue',loanAccount:m.account});return id}
 function sync(){for(let x of applied){let a=ai(x.account);if(a)a.balance-=x.amount}moves=moves.filter(m=>!m.loanMovement);applied=[];for(let m of A.moves()){let account=accountFor(m),amount=m.type==='in'?m.total:-m.total;let row={id:seq++,account,amount,concept:m.concept+' · '+m.contact+' · '+m.internal,date:m.date,kind:'external',loanMovement:m.id};ai(account).balance+=amount;moves.unshift(row);applied.push(row)}render();if(activeAccount&&ai(activeAccount))renderAccount()}
 window.addEventListener('orden-funds-change',sync);sync();
})();
