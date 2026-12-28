function output(i,n){
 if(!n)return i?0:1
 return [3,2,44,930][i]*10**(n-1)
}
function cost(i,n){
 return Math.ceil(output(i,n+1)*(n===0?[4,10,5,4][i]:Math.min(175,2+n**1.6*0.7)))
}
const series=n=>Array.from({length:n},(_,i)=>i)
function mix(cards){
 const d=cards.slice()
 for(let i=d.length-1;i;i--){
  let j=Math.floor(Math.random()*(i+1))
  ;[d[i],d[j]]=[d[j],d[i]]
 }
 return d
}
function fresh(){
 return {target:mix(series(52)),deck:[],lv:[0,0,0,0],balance:0,total:0,taps:0,best:0,elapsed:0,won:false,last:Date.now()}
}
function rates(lv){
 return [output(0,lv[0]),lv.reduce((a,n,i)=>i?a+output(i,n):a,0)]
}
// Probability of at least k fixed points in a uniform random permutation.
// Exactly k has probability D(52-k) / ((52-k)! k!), with D the derangement count.
const fact=[1],der=[1,0],tail=[]
for(let i=1;i<=52;i++){
 fact[i]=i*fact[i-1]
 if(i>1)der[i]=(i-1)*(der[i-1]+der[i-2])
}
for(let i=52;i>=0;i--)tail[i]=(tail[i+1]||0)+der[52-i]/fact[52-i]/fact[i]
function sampleDeck(target,k){
 const d=target.slice(),idx=mix(series(52)).slice(k)
 if(!idx.length)return d
 let shuffled
 do{shuffled=mix(idx)}while(idx.some((v,i)=>shuffled[i]===v))
 idx.forEach((v,i)=>d[v]=target[shuffled[i]])
 return d
}
function play(s,count){
 if(s.won||!count)return
 s.total+=count;s.balance+=count
 // Invert the maximum's CDF without enumerating enormous parallel batches.
 const threshold=-Math.expm1(Math.log1p(-Math.random())/Number(count))
 let k=52
 while(k>0&&tail[k]<=threshold)k--
 if(k>s.best||!s.deck.length){
  s.best=k;s.deck=sampleDeck(s.target,k);s.won=k===52
 }
}
