const statusBox=document.querySelector('#status'),requestSelect=document.querySelector('#requestSelect');
let currentRequest=null,profileChanged=false,saving=false,selectionGeneration=0;
async function request(url,options={}){const response=await fetch(url,{...options,headers:{'Content-Type':'application/json','X-Role':'HR',...(options.headers||{})}});if(!response.ok){const body=await response.json().catch(()=>null);throw Error(body?.message||`Yêu cầu không thành công (HTTP ${response.status}).`)}return options.download?response.blob():await response.json().catch(()=>null)}
// Chỉ cho gửi quyết định cho đúng đề xuất đã tải; hồ sơ gốc cũ vẫn có thể trả bổ sung hoặc từ chối.
function updateReviewButton(){document.querySelector('#submitReview').disabled=saving||!currentRequest||currentRequest.status!=='PENDING'||(profileChanged&&document.querySelector('#decision').value==='APPROVE')}
function clearSelection(){currentRequest=null;profileChanged=false;document.querySelector('#employeeSummary').textContent='';document.querySelector('#currentProfile').replaceChildren();document.querySelector('#changes').replaceChildren();document.querySelector('#files').replaceChildren();document.querySelector('#reviewHistory').replaceChildren();document.querySelector('#reason').value='';updateReviewButton()}
// Làm mới danh sách đồng thời bỏ phiên bản yêu cầu cũ đang mở để tránh duyệt nhầm sau khi đổi bộ lọc.
// Gọi API danh sách đề nghị theo trạng thái: GET /update-requests - ProfileUpdateService.ListForReviewAsync()
async function load(){
    if(saving)return;
    const generation=++selectionGeneration;clearSelection();requestSelect.disabled=true;
    try{const status=document.querySelector('#statusFilter').value;const items=await request('/update-requests?status='+encodeURIComponent(status));if(generation!==selectionGeneration)return;requestSelect.replaceChildren(new Option('Chọn yêu cầu',''));for(const item of items)requestSelect.add(new Option(`Yêu cầu ${item.profileUpdateRequestId} · Nhân viên ${item.employeeId} · ${hrLabel(item.status)}`,item.profileUpdateRequestId));statusBox.textContent=items.length?`Đã tải ${items.length} yêu cầu.`:'Không có yêu cầu ở trạng thái này.'}
    catch(error){if(generation===selectionGeneration)statusBox.textContent=hrErrorMessage(error)}
    finally{if(generation===selectionGeneration)requestSelect.disabled=false}
}
function renderChanges(changes,root=document.querySelector('#changes')){root.replaceChildren();for(const key of ['fullName','dateOfBirth','gender','email','phone','citizenId','address']){const label=document.createElement('dt');label.textContent=hrFieldLabel(key);const content=document.createElement('dd');content.textContent=hrFieldValue(key,changes[key]);content.className='changed';root.append(label,content)}}
// Giữ version của đề xuất đã xem và đối chiếu baseline; bỏ kết quả tải cũ nếu HR đã chọn một yêu cầu khác.
// Gọi API đề nghị và hồ sơ nhân viên: GET /update-requests/{id}, /employees/{employeeId} - ProfileUpdateService.GetForReviewAsync()/EmployeeService.GetAsync()
async function showRequest(){
    if(saving)return;
    const id=requestSelect.value,generation=++selectionGeneration;clearSelection();if(!id)return;
    try{
        const selected=await request(`/update-requests/${id}`),employee=await request(`/employees/${selected.employeeId}`);
        if(generation!==selectionGeneration||requestSelect.value!==id)return;
        currentRequest=selected;profileChanged=selected.baseEmployeeVersion!==employee.version;
        document.querySelector('#employeeSummary').textContent=`${employee.employeeCode} — ${employee.fullName} · ${hrLabel(selected.status)}`;
        renderChanges(employee,document.querySelector('#currentProfile'));
        const proposal=document.querySelector('#changes');
        if(selected.items?.length){
            proposal.replaceChildren();
            for(const item of selected.items){
                const key=item.fieldName[0].toLowerCase()+item.fieldName.slice(1);
                const label=document.createElement('dt');label.textContent=hrFieldLabel(key);
                const value=document.createElement('dd');value.className='changed';
                value.textContent=hrFieldValue(key,item.oldValue)+' → '+hrFieldValue(key,item.newValue);
                proposal.append(label,value);
            }
        }else renderChanges(selected.changes);
        const history=document.querySelector('#reviewHistory');
        for(const entry of selected.history??[]){
            const li=document.createElement('li');
            li.textContent=[new Date(entry.changedAt).toLocaleString('vi-VN'),
                (entry.fromStatus?hrLabel(entry.fromStatus)+' → ':'')+hrLabel(entry.toStatus),
                entry.actorId,entry.note].filter(Boolean).join(' · ');
            history.append(li);
        }
        const files=document.querySelector('#files');
        for(const file of selected.attachments){const button=document.createElement('button');button.type='button';button.textContent=`Tải ${file.originalFileName}`;button.onclick=()=>downloadFile(selected.profileUpdateRequestId,file.profileUpdateAttachmentId,file.originalFileName);files.append(button)}
        document.querySelector('#reason').value=selected.reviewReason||'';
        statusBox.textContent=profileChanged?'Hồ sơ đã thay đổi hoặc yêu cầu cũ thiếu phiên bản gốc. Hãy yêu cầu nhân viên bổ sung và gửi lại; chưa thể chấp thuận đề xuất này.':'Đã mở đề xuất và hồ sơ hiện tại để đối chiếu.';
    }catch(error){if(generation===selectionGeneration)statusBox.textContent=hrErrorMessage(error)}
    finally{if(generation===selectionGeneration)updateReviewButton()}
}
// Gọi API tải minh chứng: GET /update-requests/{id}/attachments/{attachmentId} - ProfileUpdateService.GetReviewEvidenceAsync()
async function downloadFile(requestId,attachmentId,fileName){try{const blob=await request(`/update-requests/${requestId}/attachments/${attachmentId}`,{download:true});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=fileName;link.click();URL.revokeObjectURL(link.href)}catch(error){statusBox.textContent=hrErrorMessage(error)}}
// Gửi đúng version HR đã xem; API kiểm tra lại request và hồ sơ trước khi cập nhật cùng một giao dịch.
// Gọi API gửi quyết định duyệt: POST /update-requests/{id}/review - ProfileUpdateService.ReviewAsync()
async function submitReview(){
    if(saving||!currentRequest||requestSelect.value!==currentRequest.profileUpdateRequestId)return;
    const selected=currentRequest,decision=document.querySelector('#decision').value,reason=document.querySelector('#reason').value.trim()||null;
    const processorId=document.querySelector('#processorId').value.trim();
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(processorId)){
        statusBox.textContent='Hãy nhập GUID của nhân viên HR xử lý.';return;
    }
    if(selected.status!=='PENDING'){statusBox.textContent='Yêu cầu không còn chờ xử lý. Hãy tải lại.';return}
    if(decision==='APPROVE'&&profileChanged){statusBox.textContent='Hồ sơ đã thay đổi. Hãy yêu cầu bổ sung trước khi chấp thuận.';return}
    if(decision!=='APPROVE'&&!reason){statusBox.textContent='Cần nhập lý do từ chối hoặc nội dung cần bổ sung.';return}
    saving=true;updateReviewButton();requestSelect.disabled=true;document.querySelector('#statusFilter').disabled=true;
    try{
        await request(`/update-requests/${selected.profileUpdateRequestId}/review`,{method:'POST',body:JSON.stringify({decision,reason,expectedVersion:selected.version,processorId})});
        saving=false;await load();statusBox.textContent='Đã lưu quyết định xử lý.';
    }catch(error){statusBox.textContent=hrErrorMessage(error)}
    finally{saving=false;requestSelect.disabled=false;document.querySelector('#statusFilter').disabled=false;updateReviewButton()}
}
document.querySelector('#refresh').onclick=load;document.querySelector('#statusFilter').onchange=load;requestSelect.onchange=showRequest;document.querySelector('#decision').onchange=updateReviewButton;document.querySelector('#submitReview').onclick=submitReview;updateReviewButton();load();
