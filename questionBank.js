/* Adapted questions, reviewed against supplied September–December 2026 PDFs.
   sourceReference uses physical PDF page numbers; no question is claimed verbatim. */
(function (global) {
  'use strict';
  const gcd = (a,b) => { a=a<0n?-a:a; b=b<0n?-b:b; while(b){[a,b]=[b,a%b];} return a; };
  function rat(n,d=1n){ n=BigInt(n);d=BigInt(d);if(!d)throw Error('Zero denominator');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g}; }
  const add=(a,b)=>rat(a.n*b.d+b.n*a.d,a.d*b.d), sub=(a,b)=>rat(a.n*b.d-b.n*a.d,a.d*b.d), mul=(a,b)=>rat(a.n*b.n,a.d*b.d), div=(a,b)=>rat(a.n*b.d,a.d*b.n);
  const str=a=>a.d===1n?String(a.n):`${a.n}/${a.d}`;
  function parse(value){
    let s=String(value).trim().replace(/−/g,'-');if(s.length>80)return null;
    let m=s.match(/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    try{if(m){if(BigInt(m[3])>=BigInt(m[4])||!BigInt(m[4]))return null;return rat((m[1]==='-'?-1n:1n)*(BigInt(m[2])*BigInt(m[4])+BigInt(m[3])),m[4]);}
      m=s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);if(m)return BigInt(m[2])?rat(m[1],m[2]):null;
      if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return null;
      const sign=s.startsWith('-')?-1n:1n;s=s.replace(/^[+-]/,'');const [a,b='']=s.split('.');return rat(sign*BigInt((a||'0')+b),10n**BigInt(b.length));
    }catch{return null;}
  }
  function check(q, values){
    if(q.answerType==='comparison'||q.answerType==='choice')return values[0]===q.correctAnswer;
    if(q.answerType==='remainder')return values.length===2&&values.every((v,i)=>/^\d+$/.test(v.trim())&&BigInt(v.trim())===BigInt(q.correctAnswer[i]));
    const s=String(values[0]).trim();
    if(q.answerType==='mixed'&&!/^[+-]?\d+\s+\d+\s*\/\s*\d+$/.test(s))return false;
    if(q.simplest){const m=s.match(/^(-?\d+)\s*\/\s*(\d+)$/);if(!m||BigInt(m[2])===0n||gcd(BigInt(m[1]),BigInt(m[2]))!==1n)return false;}
    const a=parse(s),b=parse(q.correctAnswer);return !!a&&!!b&&a.n===b.n&&a.d===b.d;
  }
  const F=(a,b)=>`[${a}/${b}]`;
  const G=(a,b)=>Number(gcd(BigInt(a),BigInt(b))), L=(a,b)=>a/G(a,b)*b;
  const bank=[];
  function put(mode,tier,k,topic,question,answer,type,hint,explanation,extra={}){
    bank.push({id:`${mode}-${tier}-${k}`,mode,difficulty:['Basic','Advanced','Core Challenge'][tier-1],tier,topic,question,answerType:type||'numeric',correctAnswer:answer,hint,explanation,sourceReference:{status:'adapted',reference:'User-provided topic specification',pdf:null,month:null,level:{easy:'2–3',medium:'4',difficult:'5'}[mode],page:null,verified:false},...extra});
  }
  for(let s=1;s<=80;s++){
    const a=38+s*7,b=17+s*3,n=s+2;
    let k=0;const p=(m,t,topic,q,ans,type,h,e,x)=>put(m,t,`${s}-${k++}`,topic,q,String(ans),type,h,e,x);
    p('easy',1,'Addition & Subtraction',`${a} + ${b} = ?`,a+b,'numeric','Add tens, then ones.',`${a} + ${b} = ${a+b}.`);
    p('easy',1,'Addition & Subtraction',`${300+s*13} − ${98+s*2} = ?`,202+s*11,'numeric','Regroup a ten or a hundred when needed.',`Subtract in columns: ${300+s*13} − ${98+s*2} = ${202+s*11}.`);
    p('easy',1,'Multiplication & Division',`${n} × 8 = ?`,n*8,'numeric','Double three times to multiply by 8.',`${n} × 2 × 2 × 2 = ${n*8}.`);
    p('easy',1,'Missing Numbers',`${n*9} ÷ □ = 9`,n,'missing','Use the related multiplication fact.',`9 × ${n} = ${n*9}, so □ = ${n}.`);
    p('easy',1,'Missing Numbers',`${100+s*3} − □ = ${41+s}`,59+s*2,'missing','Subtract the result from the starting number.',`${100+s*3} − ${41+s} = ${59+s*2}.`);
    p('easy',2,'Written Calculation',`${103+s*7} × ${s%7+3} = ?`,(103+s*7)*(s%7+3),'numeric','Multiply hundreds, tens and ones separately.',`Distribute the multiplication: the product is ${(103+s*7)*(s%7+3)}.`);
    p('easy',2,'Written Calculation',`${n+12} × 25 = ?`,(n+12)*25,'numeric','Multiplying by 25 is multiplying by 100, then dividing by 4.',`${n+12} × 100 ÷ 4 = ${(n+12)*25}.`);
    p('easy',2,'Multiplication & Division',`${(100+s*7)*7} ÷ 7 = ?`,100+s*7,'numeric','Split the dividend into friendly multiples of 7.',`7 × ${100+s*7} = ${(100+s*7)*7}.`);
    put('easy',2,`${s}-${k++}`,'Quotient & Remainder',`${n*9+4} ÷ 9 = ?`,[String(n),'4'],'remainder','Find the largest multiple of 9 below the dividend.',`${n*9+4} = 9 × ${n} + 4. Quotient ${n}, remainder 4.`);
    p('easy',2,'Missing Numbers',`□ × 12 = ${n*12}`,n,'missing','Divide the product by 12.',`${n*12} ÷ 12 = ${n}.`);
    p('easy',3,'Comparing Fractions',`Compare: ${F(n,2*n+3)} □ ${F(n+1,2*n+3)}`,'<','comparison','The denominators are equal. Compare the numerators.',`${n} is less than ${n+1}, so the first fraction is smaller.`);
    p('easy',3,'Mixed Numbers',`Write ${F(n*5+2,5)} as a mixed number.`,`${n} 2/5`,'mixed','Divide the numerator by 5. The remainder is the new numerator.',`${n*5+2} = ${n} × 5 + 2, so the answer is ${n} 2/5.`);
    p('easy',3,'Smart Calculation',`${n} × 25 + ${100-n} × 25 = ?`,2500,'numeric','Factor out the shared 25.',`(${n} + ${100-n}) × 25 = 100 × 25 = 2500.`);
    p('easy',3,'Multi-step Calculation',`(${a} + ${b}) × 3 − ${n} = ?`,(a+b)*3-n,'numeric','Work inside the parentheses first.',`${a+b} × 3 − ${n} = ${(a+b)*3-n}.`);
    p('easy',3,'Improper Fractions',`Write ${n} ${F(3,4)} as an improper fraction.`,`${n*4+3}/4`,'fraction','Multiply the whole number by 4, then add 3.',`(${n} × 4 + 3) / 4 = ${n*4+3}/4.`);
    p('easy',3,'Comparing Fractions',`Which fraction is larger: ${F(1,n)} or ${F(1,n+1)}?`,'A','choice','With equal numerators, a smaller denominator means a larger piece.',`1/${n} > 1/${n+1}.`,{choices:[F(1,n),F(1,n+1)]});
    p('medium',1,'Integer Calculation',`${367+s*9} + ${458+s*4} = ?`,825+s*13,'numeric','Add in columns and regroup.',`The sum is ${825+s*13}.`);
    p('medium',1,'Decimal Calculation',`${n}.25 + 2.75 = ?`,n+3,'numeric','Align decimal points.',`${n}.25 + 2.75 = ${n+3}.`);
    p('medium',1,'Decimal Calculation',`${n}.5 × 8 = ?`,n*8+4,'numeric','Split the whole number and the half.',`${n} × 8 + 0.5 × 8 = ${n*8+4}.`);
    p('medium',1,'Missing Numbers',`□ ÷ 6 = ${n*13}`,n*78,'missing','Use multiplication to reverse division.',`${n*13} × 6 = ${n*78}.`);
    p('medium',1,'Fraction Calculation',`${F(n,2*n+5)} + ${F(2,2*n+5)} = ?`,str(rat(n+2,2*n+5)),'fraction','Keep the denominator and add the numerators.',`(${n} + 2)/${2*n+5} = ${str(rat(n+2,2*n+5))}.`);
    p('medium',2,'GCF & LCM',`Find the GCF of ${n*6} and ${n*9}.`,n*3,'numeric','Factor both numbers. Find their greatest shared factor.',`GCF(${n} × 6, ${n} × 9) = ${n} × 3 = ${n*3}.`);
    p('medium',2,'GCF & LCM',`Find the LCM of ${n*4} and ${n*6}.`,n*12,'numeric','LCM × GCF equals the product of the two numbers.',`GCF = ${n*2}. LCM = ${n*4} × ${n*6} ÷ ${n*2} = ${n*12}.`);
    p('medium',2,'Fraction Calculation',`${F(n,7)} + ${F(2,3)} = ?`,str(add(rat(n,7),rat(2,3))),'fraction','Use a common denominator of 21.',`${n*3}/21 + 14/21 = ${str(add(rat(n,7),rat(2,3)))}.`);
    p('medium',2,'Fraction Calculation',`${F(n,5)} − ${F(1,3)} = ?`,str(sub(rat(n,5),rat(1,3))),'fraction','Use a common denominator of 15.',`${n*3}/15 − 5/15 = ${str(sub(rat(n,5),rat(1,3)))}.`);
    p('medium',2,'Decimal Calculation',`${(n*6/10).toFixed(1)} ÷ 0.6 = ?`,n,'numeric','Multiply both dividend and divisor by 10.',`${n*6} ÷ 6 = ${n}.`);
    p('medium',2,'Mixed Numbers',`${n} ${F(1,2)} − 1 ${F(1,3)} = ?`,str(sub(rat(2*n+1,2),rat(4,3))),'fraction','Convert both mixed numbers to improper fractions.',`${2*n+1}/2 − 4/3 = ${str(sub(rat(2*n+1,2),rat(4,3)))}.`);
    p('medium',3,'Fraction Calculation',`${F(n,5)} ÷ ${F(9,10)} = ?`,str(div(rat(n,5),rat(9,10))),'fraction','Multiply by the reciprocal of the second fraction.',`${n}/5 × 10/9 = ${str(rat(n*2,9))}.`);
    p('medium',3,'Fraction Calculation',`${F(n,6)} × ${F(9,5)} = ?`,str(mul(rat(n,6),rat(9,5))),'fraction','Cancel common factors before multiplying.',`${n*9}/30 = ${str(rat(n*3,10))}.`);
    p('medium',3,'GCF & LCM',`Find the LCM of ${2*n}, ${3*n} and ${4*n}.`,12*n,'numeric','Find the LCM of 2, 3 and 4, then multiply by the shared factor.',`LCM(2, 3, 4) × ${n} = ${12*n}.`);
    p('medium',3,'GCF & LCM',`Find the GCF of ${6*n}, ${9*n} and ${15*n}.`,3*n,'numeric','Find the greatest factor shared by all three numbers.',`GCF(6, 9, 15) × ${n} = ${3*n}.`);
    p('medium',3,'Smart Calculation',`${n} + ${n+2} + ${n+4} + ${n+6} + ${n+8} + ${n+10} = ?`,6*n+30,'numeric','Pair the first and last numbers.',`Three pairs of ${2*n+10}: 3 × ${2*n+10} = ${6*n+30}.`);
    p('medium',3,'Fraction Missing Numbers',`${F(n,6)} + □ = ${F(n+5,4)}`,str(sub(rat(n+5,4),rat(n,6))),'fraction','Subtract the known fraction from the total.',`${n+5}/4 − ${n}/6 = ${str(sub(rat(n+5,4),rat(n,6)))}.`);
    p('medium',3,'Simplest Fractions',`Calculate ${F(n*2,3*n)} + ${F(n,6*n)}. Give a simplest fraction.`,'5/6','fraction','Simplify first, then use a denominator of 6.','2/3 + 1/6 = 4/6 + 1/6 = 5/6.',{simplest:true});
    p('difficult',1,'Positive & Negative Numbers',`−${n*3} + ${n*2+1} = ?`,1-n,'numeric','Subtract the absolute values and keep the sign of the larger one.',`−${n*3} + ${n*2+1} = ${1-n}.`);
    p('difficult',1,'Positive & Negative Numbers',`(−${n}) × (−7) = ?`,n*7,'numeric','Two negatives multiply to a positive.',`${n} × 7 = ${n*7}.`);
    p('difficult',1,'Negative Decimals',`−${(n*9/10).toFixed(1)} ÷ 0.9 = ?`,-n,'numeric','Scale both numbers by 10, then apply the sign.',`−${n*9} ÷ 9 = −${n}.`);
    p('difficult',1,'Absolute Value',`|−${n*4}| − |${n+3}| = ?`,3*n-3,'numeric','Absolute value is distance from zero.',`${n*4} − ${n+3} = ${3*n-3}.`);
    p('difficult',1,'Decimal Missing Numbers',`□ + (−${n}.5) = 2.5`,n+3,'missing','Add the opposite to both sides.',`□ = 2.5 + ${n}.5 = ${n+3}.`);
    p('difficult',2,'Signed Fractions',`−${F(n,4)} + ${F(5,6)} = ?`,str(add(rat(-n,4),rat(5,6))),'fraction','Use a common denominator of 12.',`−${n*3}/12 + 10/12 = ${str(rat(10-n*3,12))}.`);
    p('difficult',2,'Signed Fractions',`(−${F(n,3)}) × (−${F(9,4)}) = ?`,str(rat(n*3,4)),'fraction','The result is positive; cancel 9 and 3.',`${n}/3 × 9/4 = ${str(rat(n*3,4))}.`);
    p('difficult',2,'Linear Equations',`Solve: 3x + 7 = ${3*n+7}.`,n,'equation','Subtract 7, then divide by 3.',`3x = ${3*n}; x = ${n}.`);
    p('difficult',2,'Negative Decimals',`−${n}.5 × 0.4 + 2 = ?`,str(rat(9-2*n,5)),'numeric','Multiply first; then add 2.',`−${n}.5 × 0.4 = ${str(rat(-(2*n+1),5))}; add 2 to get ${str(rat(9-2*n,5))}.`);
    p('difficult',2,'Mixed Numbers',`−${n} ${F(1,2)} + 2 ${F(1,3)} = ?`,str(add(rat(-(2*n+1),2),rat(7,3))),'fraction','The minus sign applies to the entire mixed number.',`−${2*n+1}/2 + 7/3 = ${str(rat(11-6*n,6))}.`);
    p('difficult',3,'Difference of Squares',`${100-n} × ${100+n} = ?`,10000-n*n,'numeric','Use (a − b)(a + b) = a² − b².',`100² − ${n}² = ${10000-n*n}.`);
    p('difficult',3,'Difference of Squares',`${2026+s}² − ${2025+s}² = ?`,4051+2*s,'numeric','Use a² − b² = (a − b)(a + b).',`1 × (${2026+s} + ${2025+s}) = ${4051+2*s}.`);
    p('difficult',3,'Linear Equations',`Solve: 4(x − 2) = 2x + ${2*n-8}.`,n,'equation','Expand the parentheses, then collect x terms on one side.',`4x − 8 = 2x + ${2*n-8}; 2x = ${2*n}; x = ${n}.`);
    p('difficult',3,'Fraction Equations',`Solve: ${F('x',2)} + ${F('x',3)} = ${n*5}.`,n*6,'equation','Multiply the entire equation by 6.',`3x + 2x = ${30*n}; x = ${6*n}.`);
    p('difficult',3,'Rational Calculation',`${F(n,4)} − (−${F(2,3)}) × ${F(3,8)} = ?`,str(rat(n+1,4)),'fraction','Multiply first. Subtracting a negative means adding.',`${n}/4 − (−1/4) = ${str(rat(n+1,4))}.`);
    p('difficult',3,'Absolute Value',`|−${n}| × (−3) + ${F(n,2)} = ?`,str(rat(-5*n,2)),'fraction','Evaluate the absolute value before multiplying.',`${n} × (−3) + ${n}/2 = ${str(rat(-5*n,2))}.`);
  }

  for(let s=1;s<=20;s++){
    const digit=s%10,base=200+s*100,target=base+digit*10+5+123;
    put('easy',2,`column-${s}`,'Column Missing Digits',`Complete: ${base/100}□5 + 123 = ${target}`,String(digit),'missing','Start with the ones column, then work through the tens. Carry when needed.',`${base+digit*10+5} + 123 = ${target}. The missing digit is ${digit}.`,{column:[`${base/100}□5`,'+ 123',String(target)]});
    const a=300+s*7,b=12+s;
    put('easy',2,`written-${s}`,'Written Calculation',`${a} × ${b} = ?`,String(a*b),'numeric','Multiply by the ones and tens separately, then add the two partial products.',`${a} × ${b%10} + ${a} × ${Math.floor(b/10)*10} = ${a*b}.`);
    put('easy',1,`warmup-${s}`,'Addition & Subtraction',`${s+11} − ${s%7+2} = ?`,String(s+9-s%7),'numeric','Count back or use the related addition fact.',`${s+11} − ${s%7+2} = ${s+9-s%7}.`);
    put('medium',1,`subtract-${s}`,'Fraction Calculation',`${F(s+5,s+11)} − ${F(3,s+11)} = ?`,str(rat(s+2,s+11)),'fraction','Keep the common denominator and subtract the numerators.',`(${s+5} − 3)/${s+11} = ${str(rat(s+2,s+11))}.`);
    put('difficult',3,`decimal-equation-${s}`,'Decimal Equations',`Solve: 0.5x + 3 = ${s+3}.`,String(s*2),'equation','Subtract 3 from both sides, then divide by 0.5.',`0.5x = ${s}; x = ${s*2}.`);
    put('difficult',3,`squares-${s}`,'Difference of Squares',`${100+s}² − ${100-s}² + ${50+s}² − ${50-s}² = ?`,String(600*s),'numeric','Factor each difference of squares before adding.',`${2*s} × 200 + ${2*s} × 100 = ${600*s}.`);
  }
  // Reference map: visually inspected physical PDF pages, not printed worksheet labels.
  const reference=(month,level,page,note)=>({status:'adapted',reference:'Think Academy Calculation Challenge',pdf:`2026年${month}月计算小超市_L${level}${month===9?'答案':''}.pdf`,month:`2026-${String(month).padStart(2,'0')}`,level:String(level),page,verified:true,note});
  for(const q of bank){
    let r=null;
    if(q.mode==='easy'){
      if(q.id.includes('warmup'))r=reference(10,2,9,'Mental Calculation; low-number warm-up.');
      else if(q.topic==='Addition & Subtraction')r=reference(10,3,9,'Mental Calculation; adapted number range.');
      else if(q.topic==='Column Missing Digits')r=reference(11,3,30,'Written Calculation; missing digits in columns.');
      else if(q.topic==='Missing Numbers')r=reference(11,3,9,'Mental Calculation; missing-number operations.');
      else if(q.topic==='Written Calculation')r=reference(12,3,30,'Written Calculation; multi-digit multiplication.');
      else if(q.topic==='Multiplication & Division'||q.topic==='Quotient & Remainder')r=reference(10,3,30,'Division and multiplication facts; adapted division exercise.');
    }else if(q.mode==='medium'){
      if(q.topic==='GCF & LCM')r=reference(12,4,9,'GCF/HCF and LCM. Three-number variants adapt the same skill.');
      else if(q.topic.includes('Fraction')||q.topic==='Mixed Numbers')r=reference(12,4,q.tier===1?9:30,'Fraction addition/subtraction; related variants are adapted.');
      if(q.topic==='Fraction Calculation'&&q.question.includes('×'))r=reference(10,4,9,'Written Calculation; fraction multiplication.');
      if(q.topic==='Fraction Calculation'&&q.question.includes('÷'))r=null;
      if(q.topic==='Decimal Calculation')r=reference(11,4,9,'Decimal calculation and efficient arithmetic; adapted numbers.');
      if(q.topic==='Integer Calculation'||q.topic==='Missing Numbers')r=reference(10,4,9,'Mental Calculation; integer operations.');
      if(q.topic==='Smart Calculation')r=reference(10,4,30,'Written Calculation; arithmetic sequence sums.');
    }else{
      if(q.topic.includes('Equation'))r=reference(12,5,30,'Written Calculation; linear equations with fractional/decimal coefficients.');
      else if(q.topic==='Difference of Squares')r=reference(12,5,9,'Written Calculation; single and combined differences of squares.');
      else if(q.topic==='Absolute Value')r=reference(11,5,9,'Written Calculation; absolute values with rational arithmetic.');
      else if(q.topic==='Decimal Missing Numbers')r=reference(10,5,9,'Written Calculation; decimal missing numbers, adapted signed variant.');
      else if(q.topic==='Signed Fractions'||q.topic==='Rational Calculation'||q.topic==='Mixed Numbers')r=reference(12,5,30,'Mental Calculation; signed fraction operations.');
      else r=reference(11,5,9,'Mental Calculation; signed integers and decimals.');
    }
    if(r)q.sourceReference=r;
  }

  const API={bank,rat,parse,check,add,sub,mul,div,str,gcd,G,L};global.MathBank=API;if(typeof module!=='undefined')module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
