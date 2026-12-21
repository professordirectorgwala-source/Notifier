import { randomInt, createHmac, randomBytes } from 'node:crypto';
const fail = (status,message)=>Object.assign(new Error(message),{status});
export async function deliver(email,code){
  const {RESEND_API_KEY,NOTIFIER_FROM}=process.env;
  if(!RESEND_API_KEY||!NOTIFIER_FROM)throw fail(503,'Email delivery is not configured.');
  const result=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(10000),
    headers:{Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({from:NOTIFIER_FROM,to:[email],subject:'Verify your Notifier email',text:'Your Notifier code is '+code+'. It expires in 10 minutes. Ignore this email if you did not request it.'})});
  if(!result.ok)throw fail(502,'Unable to deliver the verification email.');
}
export function challenges(db,send,clock=Date.now){
  const key=randomBytes(32);
  const digest=(email,code)=>createHmac('sha256',key).update(JSON.stringify([email,code])).digest('hex');
  db.exec('CREATE TEMP TABLE IF NOT EXISTS codes(email TEXT PRIMARY KEY,digest TEXT,created INTEGER,tries INTEGER)');
  return {
    async request(email){
      const t=clock();
      db.prepare('DELETE FROM codes WHERE created<=?').run(t-600000);
      const prior=db.prepare('SELECT created FROM codes WHERE email=?').get(email);
      if(prior&&t-prior.created<60000)throw fail(429,'Wait a minute before requesting another code.');
      const code=String(randomInt(100000,1000000)),value=digest(email,code);
      db.prepare('INSERT OR REPLACE INTO codes VALUES(?,?,?,0)').run(email,value,t);
      try{await send(email,code);}catch(e){db.prepare('DELETE FROM codes WHERE email=? AND digest=?').run(email,value);throw e;}
    },
    check(email,code){
      const row=db.prepare('SELECT * FROM codes WHERE email=?').get(email);
      if(!row||clock()-row.created>=600000||row.tries>=5||typeof code!=='string'||digest(email,code)!==row.digest){
        db.prepare('UPDATE codes SET tries=tries+1 WHERE email=?').run(email);
        throw fail(400,'Incorrect or expired code. Request a new code if needed.');
      }
      db.prepare('DELETE FROM codes WHERE email=?').run(email);
    }
  };
}
