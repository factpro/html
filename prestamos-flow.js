/* The existing financial matrix is a 2026 PEN demo. Add confirmed PEN loan movements to its financing categories. */
(function(){
 const A=parent.OrdenBusinessLoans;if(!A)return;
 const map={'BCP Soles':'BCP','Interbank Soles':'Interbank','Caja principal':'Caja principal','BBVA Soles':'BBVA'};
 function sync(){for(let i=tx.length-1;i>=0;i--)if(tx[i].loanMovement)tx.splice(i,1);
 for(let m of A.moves().filter(m=>m.currency==='PEN'&&m.date.startsWith('2026-'))){let accountName=map[m.account]||m.account;if(!accounts.includes(accountName)){accounts.push(accountName);openings[accountName]=0;document.getElementById('account').append(new Option(accountName,accountName))}
 let items=m.type==='in'?[['loan',m.total]]:[['principal',-(m.loanLink.parts?.capital||0)],['interest',-(m.loanLink.parts?.interest||0)-(m.loanLink.parts?.insurance||0)-(m.loanLink.parts?.fees||0)-(m.loanLink.parts?.late||0)]];
 for(let [cat,a] of items)if(a)tx.push({id:seq++,cat,month:+m.date.slice(5,7)-1,day:+m.date.slice(8),party:m.contact,amount:a/100,account:accountName,ref:m.internal,loanMovement:m.id})}
 render()}
 window.addEventListener('orden-funds-change',sync);sync();
})();
