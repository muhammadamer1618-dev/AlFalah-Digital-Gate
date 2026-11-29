const assert=require('node:assert/strict');
const fs=require('node:fs');
const path='../rased/teacher-followup-register.js';
assert.ok(fs.existsSync(require('node:path').join(__dirname,path)),'follow-up register module must exist');
const R=require(path);
const assignments=[{grade:5,section:'أ',subjectId:'math'},{grade:'5',section:'ب',subjectId:'science'},{grade:'6',section:'أ',subjectId:'math'}];
assert.equal(R.allowed(assignments,{grade:'5',section:'أ',subjectId:'math'}),true);
assert.equal(R.allowed(assignments,{grade:'5',section:'أ',subjectId:'science'}),false);
assert.deepEqual(R.roster([{id:'1',name:'زيد',grade:5,section:'أ'},{id:'2',name:'أحمد',grade:'5',section:'أ'},{id:'3',name:'آخر',grade:'5',section:'ب'},{id:'4',name:'آخر',grade:'6',section:'أ'}],{grade:'5',section:'أ'}).map(x=>x.id),['2','1']);
assert.deepEqual(R.supervisors('T@SCHOOL',[{id:'s',role:'supervisor',name:'المشرف',assignedTeacherEmails:['t@school']},{id:'other',role:'supervisor',name:'آخر',assignedTeacherEmails:['other']}],[{id:'s',name:'قديم',teachers:['t@school']},{id:'legacy',name:'المشرف الثاني',teachers:['T@SCHOOL']}]),['المشرف','المشرف الثاني']);
assert.equal(R.text('<script>"&'), '&lt;script&gt;&quot;&amp;');
assert.equal(R.allowed([], {grade:'5',section:'أ',subjectId:'math'}),false);
console.log('PASS: assigned selection scope, exact roster isolation, numeric grades, Arabic sorting, current/legacy supervisor attribution and safe text.');

const css=fs.readFileSync(require('node:path').join(__dirname,'../rased/teacher-followup-register.css'),'utf8');
assert.ok(!/@page\s*\{/.test(css),'register must not change existing unnamed print page rules');
// Exercise the page's actual context adapter while the original teacher fetch is pending.
const vm=require('node:vm'), page=fs.readFileSync(require('node:path').join(__dirname,'../rased/teacher.html'),'utf8');
const boot=page.match(/const teacherFollowupRegister=RasedFollowupRegister\.mount\([^]*?\);/)[0];
let contextAdapter;
const sandbox={db:{},currentUsername:'teacher@test',currentTeacher:null,assignments:[],rasedAuthGet:()=> 'teacher',RasedFollowupRegister:{mount(opts){contextAdapter=opts.getContext;return {};}}};
vm.runInNewContext(boot,sandbox);
assert.equal(contextAdapter(),null,'opening before teacher load must not cache incomplete assignments');
sandbox.currentTeacher={name:'المعلم'};sandbox.assignments=assignments;
assert.equal(contextAdapter().assignments,assignments);
assert.deepEqual(R.roster([{id:'z',name:'زيد',grade:5,section:'أ'},{id:'a',name:'أحمد',grade:5,section:'أ'}],{grade:5,section:'أ'}).map(x=>[x.id,x.serial]),[['a',1],['z',2]],'serial numbers must follow displayed Arabic roster order');
assert.equal(typeof R.pages,'function','print layout must adapt page count to roster size');
for(const [count,expected] of [[0,[]],[20,[20]],[26,[26]],[30,[30]],[31,[16,15]],[65,[22,22,21]]]){
 const students=Array.from({length:count},(_,i)=>({serial:i+1})),pages=R.pages(students);
 assert.deepEqual(pages.map(p=>p.length),expected);
 assert.deepEqual(pages.flat(),students,'pagination must preserve all students and serial order');
}
