// Chapter 1 phone call script with Bunty.
// ---------- story cutscene: the phone call ----------
const CALL=[
 ['BUNTY','Finally, you picked up! Were you still sleeping?'],
 ['YOU','It is six in the morning, Bunty. What do you want?'],
 ['BUNTY','The crew has a job. A big one. The biggest we have ever tried.'],
 ['YOU','How big?'],
 ['BUNTY','Big enough that you stop catching rain in buckets. For life.'],
 ['BUNTY','Not on the phone. Come to Worli Dock. I will take you to the crew.'],
 ['BUNTY','Get off at Worli Dock station. Come alone, and make sure nobody follows you.'],
 ['YOU','I am on my way.']];
// used instead when Bunty had to call two or more times
const angryCall=n=>[
 ['BUNTY',(n===2?'TWICE! I had to call you TWICE!':n+' TIMES! I had to call you '+n+' TIMES!')+' Are you deaf?'],
 ['YOU','Relax, Bunty. I was busy.'],
 ['BUNTY','Busy? Doing what? Counting the leaks in your roof?'],
 ['BUNTY','Shut up and listen. The crew has a job. The biggest we have ever tried.'],
 ['YOU','How big?'],
 ['BUNTY','Big enough that you can buy a phone you actually answer.'],
 ['BUNTY','Come to Worli Dock. I will take you to the crew.'],
 ['BUNTY','Get off at Worli Dock station. Come alone. And do NOT keep me waiting again.'],
 ['YOU','Fine. I am on my way.']];
const RING_TIME=10.4,RING_GAP=5;   // seconds: four rings, then quiet before he redials
const angry=()=>call.tries>1;
const script=()=>angry()?angryCall(call.tries):CALL;
let call,lastRing=0;
