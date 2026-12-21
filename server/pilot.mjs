import {challenges,deliver} from './verification.mjs';
import { createServer } from 'node:http';
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const hash = value => createHash('sha256').update(value).digest('hex');
const error = (status, message) => Object.assign(new Error(message), {status});
const passwordHash = (password, salt) => scryptSync(password, salt, 64).toString('hex');
const fakeSalt = randomBytes(16).toString('hex');
const now = () => Date.now();
export function openDatabase(file) {
  if(file !== ':memory:') mkdirSync(dirname(file), {recursive:true});
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,salt TEXT NOT NULL,password_hash TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS restaurants(id TEXT PRIMARY KEY,owner_id TEXT NOT NULL REFERENCES users(id),name TEXT NOT NULL,address TEXT NOT NULL,cuisines TEXT NOT NULL,menu TEXT NOT NULL,price TEXT NOT NULL,lat REAL NOT NULL,lng REAL NOT NULL,hours TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),updated INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS favourites(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,PRIMARY KEY(user_id,restaurant_id));`);
  return db;
}
const publicListing = r => ({id:r.id,name:r.name,address:r.address,cuisines:JSON.parse(r.cuisines),menu:JSON.parse(r.menu),price:r.price,lat:r.lat,lng:r.lng,hours:r.hours,distance:0,open:null,rating:null,hero:r.cuisines?JSON.parse(r.cuisines).join(' · '):'Restaurant'});
const ownerListing = r => ({...publicListing(r),status:r.status});
function text(value,max,min=1) {
  if(typeof value!=='string'||value.trim().length<min||value.trim().length>max) throw error(400,'Check the required fields and lengths.');
  return value.trim();
}
function list(value,max) {
  if(!Array.isArray(value)||value.length<1||value.length>max) throw error(400,'Provide at least one item in each list.');
  return JSON.stringify(value.map(v=>text(v,120)));
}
function listingInput(b) {
  if(!b || typeof b!=='object' || b.confirmed!==true) throw error(400,'Confirm that you are authorised to submit the business.');
  if(typeof b.lat!=='number'||typeof b.lng!=='number'||!Number.isFinite(b.lat)||!Number.isFinite(b.lng)||b.lat< -90||b.lat>90||b.lng< -180||b.lng>180) throw error(400,'Enter valid public storefront coordinates.');
  if(b.lat < -29.85 || b.lat > -29.35 || b.lng < 30.10 || b.lng > 30.65) throw error(400,'The pilot is limited to the Pietermaritzburg area.');
  if(!['R','RR','RRR'].includes(b.price)) throw error(400,'Choose a price band.');
  return [text(b.name,100),text(b.address,250),list(b.cuisines,8),list(b.menu,30),b.price,b.lat,b.lng,text(b.hours,200)];
}
async function body(req) {
  let size=0; const chunks=[];
  for await(const chunk of req){size+=chunk.length;if(size>24000)throw error(413,'Request too large.');chunks.push(chunk);}
  try {const parsed=JSON.parse(Buffer.concat(chunks).toString());if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error();return parsed;}catch{throw error(400,'Invalid JSON.');}
}
export function moderate(db,id,status) {
  if(!['approved','rejected'].includes(status))throw Error('Use approved or rejected.');
  if(db.prepare("UPDATE restaurants SET status=?,updated=? WHERE id=? AND status='pending'").run(status,now(),id).changes!==1)throw Error('Pending listing not found.');
}
export function createPilotServer({db, origins=[],mailer=deliver}) {
  const verification=challenges(db,mailer);
  const attempts=new Map();
  function throttle(req) {
    const key=req.socket.remoteAddress??'unknown', t=now();
    for(const [k,v] of attempts)if(v.until<t)attempts.delete(k);
    const current=attempts.get(key)??{count:0,until:t+60_000};
    if(current.count>=10||(!attempts.has(key)&&attempts.size>=10000))throw error(429,'Too many attempts. Try again shortly.');
    current.count++; attempts.set(key,current);
  }
  function account(req) {
    const token=req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if(!token)throw error(401,'Sign in first.');
    const user=db.prepare('SELECT u.id,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE token_hash=? AND expires>?').get(hash(token),now());
    if(!user)throw error(401,'Session expired. Sign in again.');
    return {user,token};
  }
  function issue(user) {
    const token=randomBytes(32).toString('hex');
    db.prepare('DELETE FROM sessions WHERE expires<=?').run(now());
    db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash(token),user.id,now()+8*3600_000);
    return {token,user:{id:user.id,email:user.email}};
  }
  return createServer(async(req,res)=>{
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    const origin=req.headers.origin;
    if(origin&&origins.includes(origin)){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');res.setHeader('Access-Control-Allow-Methods','GET, POST, PUT, DELETE, OPTIONS');}
    const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data));};
    try {
      if(origin&&!origins.includes(origin))throw error(403,'Origin not allowed.');
      if(req.method==='OPTIONS')return send(200,{ok:true});
      const path=new URL(req.url,'http://localhost').pathname, method=req.method;
      if(path==='/health'&&method==='GET')return send(200,{ok:true});
      if(path==='/api/businesses'&&method==='GET')return send(200,db.prepare("SELECT * FROM restaurants WHERE status='approved' ORDER BY name").all().map(publicListing));
      if(['/api/signup','/api/login','/api/code'].includes(path)&&method==='POST'){
        throttle(req);const b=await body(req), email=text(b.email,254).toLowerCase();
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw error(400,'Enter a valid email.');
        if(path==='/api/code'){await verification.request(email);return send(200,{ok:true});}
        const password=typeof b.password==='string'?b.password:'';
        if(password.length<12||password.length>128)throw error(400,'Password must contain 12–128 characters.');
        if(path==='/api/signup'){
          if(db.prepare('SELECT id FROM users WHERE email=?').get(email))throw error(409,'Could not create account. Try signing in.');
          verification.check(email,b.code);
          const id=randomUUID(),salt=randomBytes(16).toString('hex');
          db.prepare('INSERT INTO users VALUES(?,?,?,?)').run(id,email,salt,passwordHash(password,salt));
          return send(201,issue({id,email}));
        }
        const u=db.prepare('SELECT * FROM users WHERE email=?').get(email);
        const candidate=Buffer.from(passwordHash(password,u?.salt??fakeSalt),'hex');
        if(!u||!timingSafeEqual(candidate,Buffer.from(u.password_hash,'hex')))throw error(401,'Email or password incorrect.');
        return send(200,issue(u));
      }
      const {user,token}=account(req);
      if(path==='/api/logout'&&method==='POST'){db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hash(token));return send(200,{ok:true});}
      if(path==='/api/my/businesses'&&method==='GET')return send(200,db.prepare('SELECT * FROM restaurants WHERE owner_id=? ORDER BY updated DESC').all(user.id).map(ownerListing));
      if(path==='/api/my/businesses'&&method==='POST'){
        const v=listingInput(await body(req)),id=randomUUID();
        db.prepare("INSERT INTO restaurants VALUES(?,?,?,?,?,?,?,?,?,?,'pending',?)").run(id,user.id,...v,now());
        return send(201,ownerListing(db.prepare('SELECT * FROM restaurants WHERE id=?').get(id)));
      }
      const edit=path.match(/^\/api\/my\/businesses\/([a-f0-9-]+)$/);
      if(edit&&method==='PUT'){
        const id=edit[1],v=listingInput(await body(req));
        const result=db.prepare("UPDATE restaurants SET name=?,address=?,cuisines=?,menu=?,price=?,lat=?,lng=?,hours=?,status='pending',updated=? WHERE id=? AND owner_id=?").run(...v,now(),id,user.id);
        if(!result.changes)throw error(404,'Listing not found.');
        return send(200,ownerListing(db.prepare('SELECT * FROM restaurants WHERE id=?').get(id)));
      }
      if(path==='/api/my/favourites'&&method==='GET')return send(200,db.prepare("SELECT restaurant_id FROM favourites f JOIN restaurants r ON r.id=f.restaurant_id WHERE user_id=? AND r.status='approved'").all(user.id).map(r=>r.restaurant_id));
      const fav=path.match(/^\/api\/my\/favourites\/([a-f0-9-]+)$/);
      if(fav&&['PUT','DELETE'].includes(method)){
        if(method==='PUT'){
          if(!db.prepare("SELECT id FROM restaurants WHERE id=? AND status='approved'").get(fav[1]))throw error(404,'Listing not found.');
          db.prepare('INSERT OR IGNORE INTO favourites VALUES(?,?)').run(user.id,fav[1]);
        }else db.prepare('DELETE FROM favourites WHERE user_id=? AND restaurant_id=?').run(user.id,fav[1]);
        return send(200,{ok:true});
      }
      return send(404,{error:'Not found.'});
    }catch(e){if(!e.status)console.error('Pilot server request failed:',e.code??e.name);if(!res.writableEnded)send(e.status??500,{error:e.status?e.message:'Server error.'});}
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const db=openDatabase(process.env.NOTIFIER_DB??'server/data/notifier.sqlite');
  const [command,id,status]=process.argv.slice(2);
  if(command==='review'){console.table(db.prepare("SELECT r.id,r.name,r.address,u.email,r.status FROM restaurants r JOIN users u ON u.id=r.owner_id WHERE r.status='pending'").all());db.close();}
  else if(command==='moderate'){moderate(db,id,status);console.log('Moderation saved.');db.close();}
  else if(!command){const port=Number(process.env.PORT??8787); createPilotServer({db,origins:(process.env.NOTIFIER_WEB_ORIGINS??'http://localhost:8081,http://localhost:19006').split(',')}).listen(port,process.env.HOST??'127.0.0.1',()=>console.log('Notifier pilot API on port',port));}
  else throw Error('Unknown command.');
}
