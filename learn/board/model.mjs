// Private integration candidate. A lesson board contains teacher-authored examples, never student records.
export const limits=Object.freeze({steps:6,labels:180,strokes:48,pointsPerStroke:160,totalPoints:3000,bytes:55000});
export const palette=Object.freeze(['amber','mint','sky','white']);
const text=v=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=limits.labels&&!/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/u.test(v);
const point=v=>v&&typeof v==='object'&&[v.x,v.y].every(x=>Number.isFinite(x)&&x>=0&&x<=1);
const cleanPoint=({x,y})=>({x:Math.round(x*1000)/1000,y:Math.round(y*1000)/1000});
export function boardData(input){
 if(!input||input.v!==1||!Array.isArray(input.steps)||!input.steps.length||input.steps.length>limits.steps||!Array.isArray(input.strokes)||input.strokes.length>limits.strokes)return null;
 const steps=[];for(const step of input.steps){if(!step||!text(step.expression)||!text(step.caption))return null;steps.push({expression:step.expression.trim(),caption:step.caption.trim()});}
 const strokes=[];let points=0;
 for(const line of input.strokes){if(!line||!Number.isInteger(line.step)||line.step<1||line.step>steps.length||!palette.includes(line.color)||!Array.isArray(line.points)||line.points.length<2||line.points.length>limits.pointsPerStroke||!line.points.every(point))return null;points+=line.points.length;if(points>limits.totalPoints)return null;strokes.push({step:line.step,color:line.color,points:line.points.map(cleanPoint)});}
 const result={v:1,steps,strokes};return new TextEncoder().encode(JSON.stringify(result)).length<=limits.bytes?result:null;
}
export function boardSeed(){return {v:1,steps:[{expression:'x + 3 = 8',caption:'المعادلة المطلوب حلها'},{expression:'x + 3 − 3 = 8 − 3',caption:'نطرح ٣ من الطرفين'},{expression:'x = 5',caption:'نتأكد: ٥ + ٣ = ٨'}],strokes:[]};}
