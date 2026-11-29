/* Additive, session-only teacher register. Official grading/attendance are never written. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RasedFollowupRegister=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const str=v=>String(v??'').trim(), norm=v=>str(v).toLowerCase();
  const text=v=>str(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const allowed=(assignments,s)=>assignments.some(a=>['grade','section','subjectId'].every(k=>str(a[k])===str(s[k])));
  const roster=(students,s)=>students.filter(x=>str(x.grade)===str(s.grade)&&str(x.section)===str(s.section)).sort((a,b)=>str(a.name).localeCompare(str(b.name),'ar')).map((student,index)=>({...student,serial:index+1}));
  function supervisors(email,users,legacy){
    const found=new Map(), account=norm(email);
    users.filter(x=>norm(x.role)==='supervisor'&&(x.assignedTeacherEmails||[]).some(e=>norm(e)===account)).forEach(x=>found.set(norm(x.id),str(x.name)||str(x.id)));
    legacy.filter(x=>(x.teachers||[]).some(e=>norm(e)===account)).forEach(x=>{if(!found.has(norm(x.id)))found.set(norm(x.id),str(users.find(u=>norm(u.id)===norm(x.id))?.name)||str(x.name)||str(x.id));});
    return [...found.values()];
  }
  function pages(students){
    const pageCount=Math.ceil(students.length/30),result=[];
    for(let i=0,start=0;i<pageCount;i++){
      const size=Math.ceil((students.length-start)/(pageCount-i));
      result.push(students.slice(start,start+size));start+=size;
    }
    return result;
  }
  function mount({db,getContext}){
    const $=id=>document.getElementById('rf'+id), panel=$('Panel');
    if(!panel||panel.dataset.mounted)return;
    panel.dataset.mounted='true';
    let epoch=0, active=null, context=null, subjects=[], supervisorNames=[], attributionReady=false;
    const drafts=new Map();
    const selection=()=>({grade:$('Grade').value,section:$('Section').value,subjectId:$('Subject').value});
    const key=s=>JSON.stringify([s.grade,s.section,s.subjectId]);
    function message(v){$('Status').textContent=v;}
    function fill(id,values,prompt){
      const select=$(id), old=select.value;
      select.replaceChildren(new Option(prompt,''));
      values.forEach(x=>select.add(new Option(x.label,x.value)));
      if(values.some(x=>x.value===old))select.value=old;
      select.disabled=!values.length;
    }
    function filters(){
      const list=context?.assignments||[], distinct=(rows,k)=>[...new Set(rows.map(a=>str(a[k])))].filter(Boolean).map(v=>({value:v,label:v}));
      fill('Grade',distinct(list,'grade'),'اختر الصف');
      const grades=list.filter(a=>str(a.grade)===$('Grade').value);
      fill('Section',distinct(grades,'section'),'اختر الفصل والشعبة');
      const sections=grades.filter(a=>str(a.section)===$('Section').value);
      fill('Subject',distinct(sections,'subjectId').map(x=>({...x,label:subjects.find(s=>s.id===x.value)?.name||sections.find(a=>str(a.subjectId)===x.value)?.subjectName||x.value})),'اختر المادة');
    }
    function meta(){
      const s=selection();
      $('Meta').textContent='الصف: '+(s.grade||'—')+'  |  الفصل والشعبة: '+(s.section||'—')+'  |  المادة: '+($('Subject').selectedOptions[0]?.textContent||'—');
      $('Teacher').textContent='المعلم: '+(context?.name||'—');
      $('Supervisor').textContent='المشرف التربوي: '+(supervisorNames.join('، ')||'غير مسند في النظام');
    }
    function editable(value,label,oninput,max=100){
      const input=document.createElement('input'); input.type='text';input.value=value||'';
      input.maxLength=max;input.setAttribute('aria-label',label);input.autocomplete='off';
      input.addEventListener('input',()=>oninput(input.value));return input;
    }
    function render(draft){
      $('Head').replaceChildren();$('Rows').replaceChildren();
      const row1=document.createElement('tr'), row2=document.createElement('tr');
      const serial=document.createElement('th');serial.rowSpan=2;serial.className='rf-index';serial.scope='col';serial.textContent='م';row1.append(serial);
      const name=document.createElement('th');name.rowSpan=2;name.className='rf-name';name.scope='col';name.textContent='اسم الطالب';row1.append(name);
      const absence=document.createElement('th');absence.colSpan=5;absence.scope='colgroup';absence.textContent='الغياب';row1.append(absence);
      for(let i=0;i<7;i++){
        const th=document.createElement('th');th.rowSpan=2;th.scope='col';
        th.append(editable(draft.labels[i],'عنوان المتابعة '+(i+1),v=>draft.labels[i]=v,60));
        const total=editable(draft.totals[i],'الدرجة النهائية للمتابعة '+(i+1),v=>draft.totals[i]=v,12);total.className='rf-total';total.placeholder='الدرجة';th.append(total);row1.append(th);
      }
      ['أ','ن','ث','ر','خ'].forEach(day=>{const th=document.createElement('th');th.scope='col';th.textContent=day;row2.append(th);});
      $('Head').append(row1,row2);
      draft.students.forEach(student=>{
        const tr=document.createElement('tr'), name=document.createElement('th');name.scope='row';name.className='rf-name';name.textContent=student.name;const serial=document.createElement('td');serial.className='rf-index';serial.textContent=student.serial;tr.append(serial,name);
        const values=draft.values[student.id]||(draft.values[student.id]=Array(12).fill(''));
        for(let i=0;i<12;i++){
          const td=document.createElement('td');td.append(editable(values[i],student.name+' — '+(i<5?'غياب '+['أ','ن','ث','ر','خ'][i]:'متابعة '+(i-4)),v=>values[i]=v,20));tr.append(td);
        }
        $('Rows').append(tr);
      });
      $('Count').textContent='عدد الطلاب: '+draft.students.length;
      $('Print').disabled=!draft.students.length||!attributionReady;
    }
    async function load(){
      const token=++epoch,s=selection();active=null;$('Print').disabled=true;$('Head').replaceChildren();$('Rows').replaceChildren();$('Count').textContent='';meta();
      if(!allowed(context?.assignments||[],s)){message('اختر الصف والفصل والشعبة والمادة من إسناداتك.');return;}
      message('جارٍ تحميل أسماء الطلاب…');
      try{
        // Use original assignment value for Firestore's type-sensitive query.
        const a=context.assignments.find(a=>allowed([a],s));
        const snap=await db.collection('students').where('grade','==',a.grade).get();
        if(token!==epoch)return;
        const students=roster(snap.docs.map(d=>({...d.data(),id:d.id})),s);
        let draft=drafts.get(key(s));
        if(!draft){draft={labels:Array.from({length:7},(_,i)=>'متابعة '+(i+1)),totals:Array(7).fill(''),values:{}};drafts.set(key(s),draft);}
        draft.students=students;active=draft;render(draft);
        message(students.length?'تم تحميل طلاب الفصل. يمكنك تعديل العناوين والدرجات وخانات الغياب.':'لا يوجد طلاب في الفصل المختار.');
      }catch(e){if(token===epoch)message('تعذر تحميل الطلاب. أعد الاختيار للمحاولة مرة أخرى.');}
    }
    let opening=false,readyAccount='';
    async function open(){
      const next=getContext();
      if(!next||next.role!=='teacher'||!next.email){message('الخدمة متاحة للمعلم بعد تسجيل الدخول.');return;}
      if(opening)return;
      if(readyAccount===next.email){meta();return;}
      opening=true;context=next;attributionReady=false;message('جارٍ تحميل الإسنادات والمشرف المسؤول…');
      try{
        const [sub,users,legacy]=await Promise.all([db.collection('subjects').get(),db.collection('users').where('role','==','supervisor').get(),db.collection('supervisors').get()]);
        subjects=sub.docs.map(d=>({...d.data(),id:d.id}));
        supervisorNames=supervisors(context.email,users.docs.map(d=>({...d.data(),id:d.id})),legacy.docs.map(d=>({...d.data(),id:d.id})));
        attributionReady=true;readyAccount=next.email;filters();meta();message('اختر الصف ثم الفصل والشعبة ثم المادة.');
      }catch(e){message('تعذر تحميل بيانات الخدمة. أغلقها وافتحها لإعادة المحاولة.');}
      finally{opening=false;}
    }
    ['Grade','Section','Subject'].forEach(id=>$(id).addEventListener('change',()=>{filters();load();}));
    $('Reload').addEventListener('click',()=>{if(readyAccount)load();else open();});
    $('Print').addEventListener('click',async()=>{
      if(!active||!active.students.length||!allowed(context.assignments,selection())||!attributionReady)return;
      $('Print').disabled=true;
      const frame=document.createElement('iframe');frame.title='معاينة طباعة سجل المتابعة';frame.className='rf-print-frame';document.body.append(frame);
      try{
        const doc=frame.contentDocument;doc.documentElement.lang='ar';doc.documentElement.dir='rtl';
        const title=doc.createElement('title');title.textContent='سجل غياب ومتابعة الدرجات';doc.head.append(title);
        const css=doc.createElement('link');css.rel='stylesheet';css.href=new URL('teacher-followup-register.css?v=20261129-3',document.baseURI).href;
        const cssReady=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=()=>reject(Error('تعذر تحميل تنسيق الطباعة'));});doc.head.append(css);
        const snapshot=doc.importNode($('Sheet'),true);
        snapshot.querySelectorAll('input').forEach(input=>{const span=doc.createElement('span');span.className=input.className;span.textContent=input.value;input.replaceWith(span);});
        const rows=[...snapshot.querySelector('tbody').rows];let groups=pages(rows);
        function renderPages(){
        doc.body.replaceChildren();
        groups.forEach((group,index)=>{
          const sheet=snapshot.cloneNode(true);sheet.hidden=false;
          sheet.removeAttribute('id');sheet.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
          sheet.querySelector('tbody').replaceChildren(...group.map(row=>row.cloneNode(true)));
          sheet.querySelector('.rf-count').textContent='عدد الطلاب: '+rows.length+' | الصفحة '+(index+1)+' من '+groups.length;
          sheet.querySelectorAll('img').forEach(img=>img.src=new URL(img.getAttribute('src'),document.baseURI).href);
          doc.body.append(sheet);
        });
        }
        renderPages();
        await cssReady;
        // Apply the same print rules during measurement, inside the isolated frame only.
        const measurementStyle=doc.createElement('style');
        measurementStyle.textContent=[...css.sheet.cssRules].filter(rule=>rule.media?.mediaText==='print').map(rule=>[...rule.cssRules].map(x=>x.cssText).join('\n')).join('\n');
        doc.head.append(measurementStyle);
        await Promise.all([...doc.images].map(img=>img.decode()));
        if(doc.fonts)await doc.fonts.ready;
        // CSS table heights are minimums: split any page whose real content needs more room.
        const tableBudget=150*96/25.4;
        for(let attempt=0;attempt<6;attempt++){
          const sheets=[...doc.body.children];let changed=false;
          groups=groups.flatMap((group,index)=>{
            if(sheets[index].querySelector('table').getBoundingClientRect().height>tableBudget+1&&group.length>1){
              changed=true;const middle=Math.ceil(group.length/2);return [group.slice(0,middle),group.slice(middle)];
            }
            return [group];
          });
          if(!changed)break;
          renderPages();
        }
        await Promise.all([...doc.images].map(img=>img.decode()));
        // No script strings or user HTML enter the print document.
        frame.contentWindow.addEventListener('afterprint',()=>setTimeout(()=>frame.remove(),500),{once:true});
        frame.contentWindow.focus();frame.contentWindow.print();
      }catch(e){frame.remove();message('تعذر تجهيز الطباعة. تحقق من تحميل الشعارات ثم حاول مجددًا.');}
      finally{$('Print').disabled=false;}
    });
    return {open};
  }
  return {allowed,roster,supervisors,text,pages,mount};
});
