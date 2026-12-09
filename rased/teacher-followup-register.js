/* Additive teacher register with browser-local drafts. Official grading/attendance are never written. */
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
    const studentsPerPage=25, result=[];
    for(let start=0;start<students.length;start+=studentsPerPage){
      result.push(students.slice(start,start+studentsPerPage));
    }
    return result;
  }
  const followupColumnCount=4;
  const days=['أ','ن','ث','ر','خ'];
  const weeklyGroups=['الغياب','المشاركة','الواجب'];
  const weeklyLabels=weeklyGroups.flatMap(group=>days.map(day=>group+' '+day));
  const componentLabels=['الأنشطة','التطبيقات','الاختبار','المجموع'];
  const componentMax=[10,10,20,60];
  const scoreKeys=['activities','applications','exam'];

  function weekDates(selectedDate){
    const start=new Date(selectedDate+'T00:00:00Z');
    if(!Number.isFinite(start.getTime()))return [];
    start.setUTCDate(start.getUTCDate()-start.getUTCDay());
    return days.map((_,index)=>new Date(start.getTime()+index*86400000).toISOString().slice(0,10));
  }
  function matchingComponentScores(sessions,scope,period,weekNumber){
    if(!['first','second'].includes(period)||!Number.isInteger(weekNumber)||weekNumber<1||weekNumber>18)return undefined;
    return sessions.find(session=>session.recordType==='registerScores'&&session.period===period&&session.displayWeek===weekNumber
      &&norm(session.teacherEmail)===norm(scope.email)&&allowed([session],scope));
  }
  function weeklyRecords(sessions,dates,scope,period,weekNumber,examPeriod){
    const records=new Map();
    const scoped=sessions.filter(session=>norm(session.teacherEmail)===norm(scope.email)&&allowed([session],scope));
    const independent=dates.length?matchingComponentScores(scoped,scope,period,weekNumber):undefined;
    const ordered=scoped.filter(session=>session.recordType!=='registerScores'&&session.date)
      .sort((a,b)=>a.date.localeCompare(b.date)||Number(a.period)-Number(b.period));
    ordered.filter(session=>dates.includes(session.date)).forEach(session=>{
      const dayIndex=dates.indexOf(session.date);
      (session.entries||[]).forEach(entry=>{
        const key=str(entry.code);
        if(!key)return;
        const record=records.get(key)||{marks:[],participation:[],homework:[],scores:[]};
        if(record.marks[dayIndex]!=='غ'){
          if(entry.status==='غائب')record.marks[dayIndex]='غ';
          else if(entry.status==='حاضر')record.marks[dayIndex]='✓';
        }
        if(record.marks[dayIndex]==='غ'){
          record.participation[dayIndex]='غ';
          record.homework[dayIndex]='غ';
        }else{
          for(const field of ['participation','homework']){
            if(entry[field]==='yes'||entry[field]==='no')record[field][dayIndex]=entry[field]==='yes'?'✓':'✗';
          }
        }
        records.set(key,record);
      });
    });
    const override=['first','second'].includes(examPeriod);
    const examRecord=override?scoped.find(session=>session.recordType==='registerScores'&&session.period===examPeriod):independent;
    const scoresByStudent=new Map((independent?.scores||[]).map(row=>[str(row.code),override?{...row,exam:undefined,examRaw:undefined,examStatus:undefined}:row]));
    if(override)(examRecord?.scores||[]).forEach(row=>{
      const code=str(row.code);
      scoresByStudent.set(code,{...scoresByStudent.get(code),code,exam:row.exam,examRaw:row.examRaw,examFullMark:row.examFullMark,examStatus:row.examStatus});
    });
    scoresByStudent.forEach(entry=>{
      const key=str(entry.code);
      if(!key)return;
      const record=records.get(key)||{marks:[],participation:[],homework:[],scores:[]};
      record.examDisplay=examResultDisplay(entry);
      if(record.examDisplay!==undefined)records.set(key,record);
      scoreKeys.forEach((field,index)=>{
        const value=entry[field];
        if(typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=componentMax[index]){
          record.scores[index]=value;
          records.set(key,record);
        }
      });
    });
    return records;
  }
  function examResultDisplay(row){
    const status=str(row?.examStatus);
    if(status==='absent'||status==='غائب')return 'غ';
    if(status==='excused')return 'بعذر';
    if(status==='exempt')return 'معفى';
    if(status==='pending')return 'قيد الرصد';
    if(status)return status;
    if(typeof row?.examRaw==='number'&&Number.isFinite(row.examRaw)){
      const number=new Intl.NumberFormat('ar-SA',{maximumFractionDigits:20});
      const mark=number.format(row.examRaw);
      return row.examFullMark>0&&row.examFullMark!==20?mark+' / '+number.format(row.examFullMark):mark;
    }
    return undefined;
  }
  function weeklyScore(marks){
    return marks.some(Boolean)?marks.filter(mark=>mark==='✓').length*2:undefined;
  }
  function weeklyHomeworkScore(marks){
    if(!marks.some(mark=>mark==='✓'||mark==='✗'))return undefined;
    const eligibleDays=days.length-marks.filter(mark=>mark==='غ').length;
    const completedDays=marks.filter(mark=>mark==='✓').length;
    return completedDays*10/eligibleDays;
  }
  function weeklyParentMessage(student,record,dates,subject,teacher){
    if(!dates.length||![record.marks,record.participation,record.homework].some(marks=>marks.some(Boolean)))return '';
    const labels=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس'];
    const marks={'✓':'حاضر','غ':'غائب'};
    const participation={'✓':'شارك','✗':'لم يشارك','غ':'غائب'};
    const homework={'✓':'أنجز الواجب','✗':'لم ينجز الواجب','غ':'غائب'};
    const grade=value=>value===undefined?'لم تُرصد':String(value)+' من ١٠';
    const absent=record.marks.filter(mark=>mark==='غ').length;
    const status=(lookup,mark)=>lookup[mark]||'لم يُرصد';
    return [
      'السلام عليكم ورحمة الله وبركاته،',
      'متابعة الطالب '+student.name+(subject?' في مادة '+subject:''),
      'الأسبوع من '+dates[0]+' إلى '+dates[dates.length-1],
      'أيام الغياب المسجلة: '+absent,
      'درجة المشاركة: '+grade(weeklyScore(record.participation)),
      'درجة الواجب: '+grade(totalScore([weeklyHomeworkScore(record.homework)])),
      '',
      ...dates.map((date,index)=>labels[index]+' ('+date+'): '+status(marks,record.marks[index])+' | المشاركة: '+status(participation,record.participation[index])+' | الواجب: '+status(homework,record.homework[index])),
      ...(teacher?['','المعلم: '+teacher]:[])
    ].join('\n');
  }
  function totalScore(scores){
    return scores.some(score=>score!==undefined)?Math.round(scores.reduce((total,score)=>total+(score??0),0)*100)/100:undefined;
  }
  function enabledScoreSummary(participation,homework,scores,enabled){
    const selected=scoreKeys.map((_,index)=>enabled[index]?scores[index]:undefined);
    return {selected,max:20+enabled.reduce((sum,on,index)=>sum+(on?componentMax[index]:0),0),total:totalScore([participation,homework,...selected])};
  }
  function attendanceMarks(sessions,dates,scope){
    return new Map([...weeklyRecords(sessions,dates,scope)].map(([key,record])=>[key,record.marks]));
  }
  function useBlankWeeklyHomeworkColumn(sheet){
    const table=sheet.querySelector('table');
    const groups=table.querySelectorAll(':scope > colgroup');
    const homeworkDays=groups[groups.length-3];
    const homeworkScore=groups[groups.length-2].querySelector('col');
    const width=parseFloat(homeworkDays.style.width)*homeworkDays.span+parseFloat(homeworkScore.style.width);
    homeworkScore.style.width=width+'%';
    homeworkDays.remove();
    const heading=table.querySelector('[data-rf-homework-heading]');
    heading.colSpan=1;heading.rowSpan=2;heading.scope='col';
    table.querySelectorAll('[data-rf-homework-day], [data-rf-homework-score-heading]').forEach(cell=>cell.remove());
    table.querySelectorAll('[data-rf-homework-score]').forEach(cell=>cell.classList.add('rf-group-start'));
  }
  function omitInactivePrintColumns(sheet){
    const omitted=sheet.querySelectorAll('thead [data-rf-print-excluded]').length;
    if(!omitted)return;
    const components=sheet.querySelector('table > colgroup:last-of-type');
    components.span-=omitted;
    sheet.querySelectorAll('[data-rf-print-excluded]').forEach(cell=>cell.remove());
  }
  function newDraft(){
    return {
      labels:Array.from({length:followupColumnCount},(_,i)=>'متابعة '+(i+1)),
      totals:Array(followupColumnCount).fill(''),
      weeklyGrades:['',''],
      values:Object.create(null)
    };
  }
  function readDraft(storageKey){
    const draft=newDraft();
    const raw=localStorage.getItem(storageKey);
    let saved;
    try{saved=JSON.parse(raw);}
    catch(e){return draft;}
    if(!saved||typeof saved!=='object')return draft;
    for(const field of ['labels','totals','weeklyGrades']){
      if(Array.isArray(saved[field])){
        draft[field]=draft[field].map((fallback,i)=>typeof saved[field][i]==='string'?saved[field][i]:fallback);
      }
    }
    for(const [studentId,row] of Object.entries(saved.values||{})){
      if(Array.isArray(row))draft.values[studentId]=row;
      else if(row&&typeof row==='object'){
        const restored=[];
        for(const [index,value] of Object.entries(row)){
          const n=Number(index);
          if(Number.isInteger(n)&&n>=0&&typeof value==='string')restored[n]=value;
        }
        draft.values[studentId]=restored;
      }
    }
    return draft;
  }

  function mount({db,getContext,normalizePhone,whatsAppLink}){
    const $=id=>document.getElementById('rf'+id), panel=$('Panel');
    if(!panel||panel.dataset.mounted)return;
    panel.dataset.mounted='true';
    let epoch=0, active=null, context=null, subjects=[], supervisorNames=[], attributionReady=false;
    const drafts=new Map(),unsaved=new Set();
    const week=$('Week'), weekRange=$('WeekRange'), options=$('ScoreOptions');
    const period=$('Period'), weekNumber=$('WeekNumber'), examPeriod=$('ExamPeriod');
    let blankSheet=null;
    const switches=options?[...options.querySelectorAll('input[type="checkbox"]')]:[];
    const weeklySettings=new Map();
    function readSettings(settingsKey){
      if(weeklySettings.has(settingsKey))return weeklySettings.get(settingsKey);
      try{
        const value=JSON.parse(localStorage.getItem(settingsKey));
        if(Array.isArray(value)&&value.length===scoreKeys.length&&value.every(item=>typeof item==='boolean'))return value;
      }catch(e){/* Use defaults when browser storage is unavailable. */}
      return scoreKeys.map(()=>true);
    }
    if(week)week.value=weekDates(new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Riyadh'}))[0];
    function selectedWeek(){
      const dates=weekDates(week?.value||'');
      if(week&&dates.length)week.value=dates[0];
      if(weekRange)weekRange.textContent=dates.length?dates[0]+' إلى '+dates[days.length-1]:'';
      return dates;
    }
    function setPrintDisabled(disabled){
      $('Print').disabled=disabled;
      if($('PrintBlank'))$('PrintBlank').disabled=disabled;
    }
    selectedWeek();
    const selection=()=>({grade:$('Grade').value,section:$('Section').value,subjectId:$('Subject').value});
    const key=s=>'rased:teacher-followup:v1:'+JSON.stringify([norm(context.email),s.grade,s.section,s.subjectId]);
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
      const teacher=$('Teacher'), supervisor=$('Supervisor');
      if(teacher)teacher.textContent=context?.name||'—';
      if(supervisor)supervisor.textContent=supervisorNames.join('، ')||'غير مسند في النظام';
    }
    function editable(value,label,oninput,max=100){
      const input=document.createElement('input'); input.type='text';input.value=value||'';
      input.maxLength=max;input.setAttribute('aria-label',label);input.autocomplete='off';
      input.addEventListener('input',()=>oninput(input.value));return input;
    }
    function render(draft,storageKey,records,linked,enabled,hasComponentScores){
      if(options)options.disabled=!hasComponentScores;
      switches.forEach((field,index)=>field.checked=enabled[index]);
      const maxTotal=enabledScoreSummary(undefined,undefined,[],enabled).max;
      const dates=linked?weekDates(week?.value||''):[];
      const subject=$('Subject').selectedOptions[0]?.textContent;
      const edit=(value,label,update,max)=>editable(value,label,next=>{
        if(active!==draft||norm(getContext()?.email)!==norm(context.email))return;
        update(draft,next);
        try{
          const saved=unsaved.has(storageKey)?draft:readDraft(storageKey);
          if(saved!==draft)update(saved,next);
          const {labels,totals,weeklyGrades,values}=saved;
          // Store only populated cells; sparse rows substantially reduce localStorage usage.
          const compactValues={};
          for(const [studentId,row] of Object.entries(values||{})){
            if(!Array.isArray(row))continue;
            const compactRow={};
            row.forEach((value,index)=>{if(typeof value==='string'&&value!=='')compactRow[index]=value;});
            if(Object.keys(compactRow).length)compactValues[studentId]=compactRow;
          }
          localStorage.setItem(storageKey,JSON.stringify({labels,totals,weeklyGrades,values:compactValues}));
          if(unsaved.delete(storageKey))message('تم حفظ المدخلات في هذا المتصفح.');
        }catch(e){
          unsaved.add(storageKey);
          message(e&&e.name==='QuotaExceededError'?'مساحة التخزين المحلية ممتلئة. احتفظنا بالتعديل الحالي مؤقتًا، لكن امسح مساحة الموقع أو صدّر السجل قبل مغادرة الصفحة.':'تعذر الحفظ في هذا المتصفح. مدخلاتك الحالية متاحة مؤقتًا إلى أن تغادر الصفحة.');
        }
      },max);
      $('Head').replaceChildren();$('Rows').replaceChildren();
      const row1=document.createElement('tr'), row2=document.createElement('tr');
      const serial=document.createElement('th');serial.rowSpan=2;serial.className='rf-index';serial.scope='col';serial.textContent='م';row1.append(serial);
      const name=document.createElement('th');name.rowSpan=2;name.className='rf-name';name.scope='col';name.textContent='اسم الطالب';row1.append(name);
      weeklyGroups.forEach((group,index)=>{
        const heading=document.createElement('th');
        heading.colSpan=days.length;heading.scope='colgroup';heading.textContent=group;
        if(index>0)heading.classList.add('rf-group-start');
        if(index===2)heading.dataset.rfHomeworkHeading='';
        if(index>0&&linked)heading.append(' | من ١٠');
        if(index>0&&!linked){
          const grade=edit(draft.weeklyGrades[index-1],'الدرجة النهائية — '+group,(target,value)=>target.weeklyGrades[index-1]=value,12);
          grade.style.display='inline-block';grade.style.width='4em';grade.placeholder='—';
          heading.append(' | الدرجة: ',grade);
        }
        row1.append(heading);
        if(index>0){
          const points=document.createElement('th');points.rowSpan=2;points.scope='col';points.textContent='الدرجة';
          if(index===2)points.dataset.rfHomeworkScoreHeading='';
          row1.append(points);
        }
        days.forEach((day,dayIndex)=>{
          const th=document.createElement('th');th.scope='col';th.textContent=day;
          if(index>0&&dayIndex===0)th.classList.add('rf-group-start');
          if(index===2)th.dataset.rfHomeworkDay='';
          row2.append(th);
        });
      });
      for(let i=0;i<draft.labels.length;i++){
        const th=document.createElement('th');th.rowSpan=2;th.scope='col';th.classList.add('rf-group-start');
        if(linked){
          th.textContent=componentLabels[i];
          if(i<scoreKeys.length&&!enabled[i])th.dataset.rfPrintExcluded='';
          const max=document.createElement('span');max.className='rf-total';max.textContent=i===scoreKeys.length?maxTotal:enabled[i]?componentMax[i]:'غير مفعّل';th.append(max);row1.append(th);
          continue;
        }
        th.append(edit(draft.labels[i],'عنوان المتابعة '+(i+1),(target,value)=>target.labels[i]=value,60));
        const total=edit(draft.totals[i],'الدرجة النهائية للمتابعة '+(i+1),(target,value)=>target.totals[i]=value,12);total.className='rf-total';total.placeholder='الدرجة';th.append(total);row1.append(th);
      }
      $('Head').append(row1,row2);
      const columns=[...weeklyLabels,...draft.labels.map((_,index)=>'متابعة '+(index+1))];
      draft.students.forEach(student=>{
        const tr=document.createElement('tr'), name=document.createElement('th');name.scope='row';name.className='rf-name';name.textContent=student.name;const serial=document.createElement('td');serial.className='rf-index';serial.textContent=student.serial;tr.append(serial,name);
        const values=draft.values[student.id]||[];
        const record=records.get(str(student.code||student.id))||{marks:[],participation:[],homework:[],scores:[]};
        if(linked&&typeof normalizePhone==='function'&&typeof whatsAppLink==='function'){
          const phone=normalizePhone(student.guardianPhone)||normalizePhone(student.phone);
          const draftMessage=weeklyParentMessage(student,record,dates,subject,context.name);
          const button=document.createElement('button');
          button.type='button';button.dataset.rfParentMessage='';button.textContent='واتساب ولي الأمر';
          button.style.cssText='display:block;margin-block-start:4px;padding:2px 6px;font:inherit;color:#075e54;cursor:pointer';
          button.setAttribute('aria-label','مسودة واتساب لولي أمر '+student.name);
          button.disabled=!phone||!draftMessage;
          button.title=!phone?'رقم ولي الأمر غير متاح':!draftMessage?'لا يوجد رصد لهذا الأسبوع':'فتح المسودة في واتساب';
          button.addEventListener('click',()=>{
            if(active!==draft||norm(getContext()?.email)!==norm(context.email))return;
            window.open(whatsAppLink(phone,draftMessage),'_blank','noopener,noreferrer');
          });
          name.append(button);
        }
        const participationScore=weeklyScore(record.participation),homeworkScore=totalScore([weeklyHomeworkScore(record.homework)]);
        const summary=enabledScoreSummary(participationScore,homeworkScore,record.scores,enabled);
        const sourced=[...days.map((_,i)=>record.marks[i]),...days.map((_,i)=>record.participation[i]),...days.map((_,i)=>record.homework[i]),...summary.selected.slice(0,2),enabled[2]?(record.examDisplay??summary.selected[2]):undefined,summary.total];
        columns.forEach((label,index)=>{
          const td=document.createElement('td');
          const componentIndex=index-weeklyLabels.length;
          if(index>=2*days.length&&index<3*days.length)td.dataset.rfHomeworkDay='';
          if(linked&&componentIndex>=0&&componentIndex<scoreKeys.length&&!enabled[componentIndex])td.dataset.rfPrintExcluded='';
          if(index>=weeklyLabels.length||(index>0&&index%days.length===0))td.classList.add('rf-group-start');
          const imported=linked?sourced[index]:undefined;
          const managed=linked&&index>=days.length;
          const field=edit(imported===undefined?(managed?'':values[index]):String(imported),student.name+' — '+label,(target,value)=>{
            const row=target.values[student.id]||(target.values[student.id]=[]);
            row[index]=value;
          },20);
          if(managed||imported!==undefined){
            field.readOnly=true;
            field.title='من بيانات متابعة الطالب للأسبوع المحدد';
            field.style.fontWeight='bold';
          }
          td.append(field);
          tr.append(td);
          if(index===2*days.length-1||index===3*days.length-1){
            const points=document.createElement('td');
            if(index===3*days.length-1)points.dataset.rfHomeworkScore='';
            const score=index===2*days.length-1?participationScore:homeworkScore;
            const value=document.createElement('input');value.type='text';value.readOnly=true;
            value.value=linked&&score!==undefined?String(score):'';
            value.setAttribute('aria-label','درجة '+(index===2*days.length-1?'المشاركة':'الواجب')+' — '+student.name);
            points.append(value);tr.append(points);
          }
        });
        $('Rows').append(tr);
      });
      $('Count').textContent='عدد الطلاب: '+draft.students.length;
      setPrintDisabled(!draft.students.length||!attributionReady);
    }
    async function load(){
      const token=++epoch,s=selection(),dates=selectedWeek();active=null;blankSheet=null;if(examPeriod)examPeriod.disabled=true;if(options)options.disabled=true;setPrintDisabled(true);$('Head').replaceChildren();$('Rows').replaceChildren();$('Count').textContent='';meta();
      if(!allowed(context?.assignments||[],s)){message('اختر الصف والفصل والشعبة والمادة من إسناداتك.');return;}
      message('جارٍ تحميل أسماء الطلاب…');
      try{
        // Use original assignment value for Firestore's type-sensitive query.
        const a=context.assignments.find(a=>allowed([a],s));
        const email=norm(context.email);
        const [snap,attendance]=await Promise.all([
          db.collection('students').where('grade','==',a.grade).get(),
          dates.length?db.collection('studentClassAttendance').where('teacherEmail','==',email).get()
            .then(result=>result.docs.map(doc=>doc.data())).catch(()=>null):Promise.resolve([])
        ]);
        if(token!==epoch)return;
        const students=roster(snap.docs.map(d=>({...d.data(),id:d.id})),s);
        const storageKey=key(s);
        let draft;
        try{draft=unsaved.has(storageKey)?drafts.get(storageKey):readDraft(storageKey); }
        catch(e){draft=drafts.get(storageKey)||newDraft();}
        drafts.set(storageKey,draft);
        const linked=dates.length>0,scoreScope={...s,email};
        const periodId=period?.value,displayWeek=Number(weekNumber?.value);
        const hasComponentScores=linked&&!!matchingComponentScores(attendance||[],scoreScope,periodId,displayWeek);
        const sessions=attendance||[];
        const records=weeklyRecords(sessions,dates,scoreScope,periodId,displayWeek);
        const settingsKey=storageKey+':score-options:'+dates[0]+':'+periodId+':'+displayWeek;
        let enabled=hasComponentScores?readSettings(settingsKey):scoreKeys.map(()=>false);
        function refresh(){
          const override=linked&&examPeriod?.value;
          const examRecords=override?weeklyRecords(sessions,dates,scoreScope,periodId,displayWeek,override):records;
          render(draft,storageKey,records,linked,enabled,hasComponentScores);
          blankSheet=override?$('Sheet').cloneNode(true):null;
          if(override){
            render(draft,storageKey,examRecords,linked,[enabled[0],enabled[1],true],hasComponentScores);
            if(switches[2])switches[2].disabled=true;
          }else if(switches[2])switches[2].disabled=false;
        }
        draft.students=students;active=draft;
        switches.forEach(field=>field.onchange=()=>{
          if(active!==draft||!hasComponentScores||norm(getContext()?.email)!==norm(context.email))return;
          const next=switches.map((control,index)=>index===2&&examPeriod?.value?enabled[index]:control.checked);
          enabled=next;
          weeklySettings.set(settingsKey,next);
          try{localStorage.setItem(settingsKey,JSON.stringify(next));}
          catch(e){message('تعذر حفظ تفعيل البنود في هذا المتصفح. سيُطبق الاختيار في الصفحة الحالية.');}
          refresh();
        });
        if(examPeriod){
          examPeriod.disabled=!linked||attendance===null||!students.length;
          examPeriod.onchange=()=>{
            if(active!==draft||token!==epoch)return;
            refresh();
            if(examPeriod.value){
              const saved=sessions.some(session=>session.recordType==='registerScores'&&session.period===examPeriod.value&&norm(session.teacherEmail)===email&&allowed([session],scoreScope)&&(session.scores||[]).some(row=>typeof row.exam==='number'||row.examStatus));
              message(saved?'تم عرض اختبار الفترة المختارة في السجل المعبّأ.':'لا توجد نتائج اختبار محفوظة للفترة المختارة.');
            }else message('تم عرض درجات الاختبار حسب الأسبوع المحدد.');
          };
        }
        refresh();
        if(!students.length)message('لا يوجد طلاب في الفصل المختار.');
        else if(attendance===null)message('تعذر تحميل الحضور. يمكنك الطباعة أو الضغط على تحديث للمحاولة مرة أخرى.');
        else if(dates.length&&!records.size)message('لا توجد بيانات متابعة محفوظة للمادة في هذا الأسبوع.');
        else message('تم تحميل بيانات الأسبوع من متابعة الطالب.');
      }catch(e){if(token===epoch)message('تعذر تحميل الطلاب. أعد الاختيار للمحاولة مرة أخرى.');}
    }
    let opening=false,readyAccount='';
    async function open(){
      const next=getContext();
      if(!next||next.role!=='teacher'||!next.email){message('الخدمة متاحة للمعلم بعد تسجيل الدخول.');return;}
      if(opening)return;
      if(readyAccount===next.email){meta();return;}
      ++epoch;active=null;setPrintDisabled(true);$('Head').replaceChildren();$('Rows').replaceChildren();$('Count').textContent='';
      opening=true;context=next;attributionReady=false;message('جارٍ تحميل الإسنادات والمشرف المسؤول…');
      try{
        const [sub,users,legacy]=await Promise.all([
          db.collection('subjects').get(),
          db.collection('users').where('role','==','supervisor').get(),
          db.collection('supervisors').get()
        ]);
        supervisorNames=supervisors(context.email,users.docs.map(d=>({...d.data(),id:d.id})),legacy.docs.map(d=>({...d.data(),id:d.id})));
        subjects=sub.docs.map(d=>({...d.data(),id:d.id}));
        attributionReady=true;readyAccount=next.email;filters();meta();message('اختر الصف ثم الفصل والشعبة ثم المادة.');
      }catch(e){message('تعذر تحميل بيانات الخدمة. أغلقها وافتحها لإعادة المحاولة.');}
      finally{opening=false;}
    }
    ['Grade','Section','Subject'].forEach(id=>$(id).addEventListener('change',()=>{filters();load();}));
    $('Reload').addEventListener('click',()=>{if(readyAccount)load();else open();});
    [week,period,weekNumber].forEach(field=>field?.addEventListener('change',load));
    async function printRegister(blank){
      if(!active||!active.students.length||norm(getContext()?.email)!==norm(context.email)||!allowed(context.assignments,selection())||!attributionReady)return;
      setPrintDisabled(true);
      const frame=document.createElement('iframe');frame.title='معاينة طباعة سجل المتابعة';frame.className='rf-print-frame';frame.style.width='281mm';document.body.append(frame);
      try{
        const doc=frame.contentDocument;doc.documentElement.lang='ar';doc.documentElement.dir='rtl';
        const title=doc.createElement('title');title.textContent='سجل غياب ومتابعة الدرجات';doc.head.append(title);
        const css=doc.createElement('link');css.rel='stylesheet';css.href=new URL('teacher-followup-register.css?v=20261129-3',document.baseURI).href;
        const cssReady=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=()=>reject(Error('تعذر تحميل تنسيق الطباعة'));});doc.head.append(css);
        const snapshot=doc.importNode(blank&&blankSheet?blankSheet:$('Sheet'),true);
        snapshot.querySelectorAll('[data-rf-parent-message]').forEach(button=>button.remove());
        omitInactivePrintColumns(snapshot);
        if(blank){
          useBlankWeeklyHomeworkColumn(snapshot);
          snapshot.querySelectorAll('tbody input').forEach(input=>input.value='');
        }
        snapshot.querySelectorAll('input').forEach(input=>{const span=doc.createElement('span');span.className=input.className;if(input.readOnly)span.style.fontWeight='bold';span.textContent=input.value||(input.placeholder==='—'?'—':'');input.replaceWith(span);});
        const rows=[...snapshot.querySelector('tbody').rows];
        const groups=pages(rows);
        groups.forEach((group,index)=>{
          const sheet=snapshot.cloneNode(true);sheet.hidden=false;
          sheet.removeAttribute('id');sheet.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
          sheet.querySelector('tbody').replaceChildren(...group.map(row=>row.cloneNode(true)));
          sheet.querySelector('.rf-count').textContent='عدد الطلاب: '+rows.length+' | الصفحة '+(index+1)+' من '+groups.length;
          sheet.querySelectorAll('img').forEach(img=>img.src=new URL(img.getAttribute('src'),document.baseURI).href);
          doc.body.append(sheet);
        });
        await cssReady;
        // Apply the same print rules during measurement, inside the isolated frame only.
        const printLayout=`
          .rf-sheet{padding-inline:2mm}
          .rf-sheet table{border:1px solid #536d62}
          .rf-sheet table .rf-group-start{border-inline-start:2px solid #263b32}
        `;
        const printStyle=doc.createElement('style');
        printStyle.textContent='@media print{'+printLayout+'}';
        doc.head.append(printStyle);
        const measurementStyle=doc.createElement('style');
        measurementStyle.textContent=[...css.sheet.cssRules].filter(rule=>rule.media?.mediaText==='print').map(rule=>[...rule.cssRules].map(x=>x.cssText).join('\n')).join('\n')+printLayout;
        doc.head.append(measurementStyle);
        await Promise.all([...doc.images].map(img=>img.decode()));
        if(doc.fonts)await doc.fonts.ready;
        // Keep each group together. Fit unusually tall content to the table's print area.
        const tableHeight=150*96/25.4;
        doc.querySelectorAll('.rf-sheet table').forEach(table=>{
          const {height,width}=table.getBoundingClientRect();
          if(height>tableHeight+1){
            const scale=tableHeight/height;
            table.style.zoom=scale;
            table.style.width=(width/scale)+'px';
            table.style.height=(150/scale)+'mm';
          }
        });
        // No script strings or user HTML enter the print document.
        frame.contentWindow.addEventListener('afterprint',()=>setTimeout(()=>frame.remove(),500),{once:true});
        frame.contentWindow.focus();frame.contentWindow.print();
      }catch(e){frame.remove();message('تعذر تجهيز الطباعة. تحقق من تحميل الشعارات ثم حاول مجددًا.');}
      finally{setPrintDisabled(!active?.students.length||!attributionReady);}
    }
    $('Print').addEventListener('click',()=>printRegister(false));
    if($('PrintBlank'))$('PrintBlank').addEventListener('click',()=>printRegister(true));
    return {open};
  }
  return {allowed,roster,supervisors,text,pages,weekDates,attendanceMarks,weeklyRecords,matchingComponentScores,examResultDisplay,weeklyScore,weeklyHomeworkScore,weeklyParentMessage,totalScore,enabledScoreSummary,mount};
});
