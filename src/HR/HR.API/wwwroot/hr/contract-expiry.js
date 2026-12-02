const form=document.querySelector('#filters'),statusBox=document.querySelector('#status');
let page=1,total=0,currentAlert=null,busy=false;const pageSize=20;
async function request(url,options={}){
    const response=await fetch(url,{...options,headers:{'Content-Type':'application/json','X-Role':'HR'}});
    const body=await response.json().catch(()=>null);
    if(!response.ok)throw Error(body?.message||body?.title||`Yêu cầu không thành công (HTTP ${response.status}).`);
    return body;
}
async function perform(action){
    if(busy)return;busy=true;statusBox.textContent='Đang tải…';
    document.querySelectorAll('#main-content button').forEach(button=>button.disabled=true);
    try{await action()}catch(error){statusBox.textContent=hrErrorMessage(error)}
    finally{busy=false;document.querySelectorAll('#main-content button').forEach(button=>button.disabled=false);updatePagination()}
}
function updatePagination(){document.querySelector('#previous').disabled=busy||page===1;document.querySelector('#next').disabled=busy||page*pageSize>=total;document.querySelector('#pageInfo').textContent=`Trang ${page} · ${total} cảnh báo`}
function cell(row,value){const td=document.createElement('td');td.textContent=value??'';row.append(td);return td}
async function loadEmployees(){
    const query=new URLSearchParams({keyword:document.querySelector('#employeeKeyword').value,page:'1',pageSize:'100'});
    const employees=await request('/employees?'+query);const select=form.elements.employeeId;
    select.replaceChildren(new Option('Tất cả nhân viên',''));
    for(const item of employees.items)select.add(new Option(`${item.employeeCode} — ${item.fullName}`,item.employeeId));
}
async function loadAlerts(){
    const query=new URLSearchParams({page:String(page),pageSize:String(pageSize)});
    for(const key of ['status','employeeId','expiresFrom','expiresTo'])if(form.elements[key].value)query.set(key,form.elements[key].value);
    const result=await request('/contract-alerts?'+query);total=result.total;
    const rows=document.querySelector('#rows');rows.replaceChildren();
    for(const item of result.items){
        const row=document.createElement('tr');cell(row,`${item.employeeCode} — ${item.employeeName}`);cell(row,item.contractNumber);cell(row,item.expiryDate);
        cell(row,item.daysRemaining<0?`Quá hạn ${-item.daysRemaining} ngày`:`${item.daysRemaining} ngày`);cell(row,hrLabel(item.status));
        cell(row,item.isCurrentCycle?'Theo ngày hạn hiện tại':'Đợt cũ (hợp đồng đã đổi)').className=item.isCurrentCycle?'':'old';
        const action=cell(row,'');const open=document.createElement('button');open.type='button';open.textContent='Xem';open.onclick=()=>perform(async()=>{showDetail(await request('/contract-alerts/'+item.contractAlertId));statusBox.textContent='Đã tải chi tiết.'});action.append(open);rows.append(row);
    }
    updatePagination();statusBox.textContent=result.items.length?'Đã tải danh sách cảnh báo.':'Không có cảnh báo phù hợp.';
}
function showDetail(alert){
    currentAlert=alert;document.querySelector('#detail').hidden=false;
    document.querySelector('#cycleInfo').textContent=alert.isCurrentCycle?'Cảnh báo thuộc ngày hết hạn hiện tại của hợp đồng.':'Cảnh báo được giữ để tra cứu; hợp đồng đã gia hạn hoặc thay đổi ngày hết hạn.';
    const fields={ 'Nhân viên':`${alert.employeeCode} — ${alert.employeeName}`,'Trạng thái nhân viên':hrLabel(alert.employeeStatus),'Số hợp đồng':alert.contractNumber,'Loại hợp đồng':alert.contractType,'Trạng thái hợp đồng':hrLabel(alert.contractStatus),'Ngày bắt đầu':alert.contractStartDate,'Ngày hạn của đợt cảnh báo':alert.expiryDate,'Ngày hạn hiện tại':alert.currentContractEndDate??'Không xác định','Cảnh báo được tạo':new Date(alert.createdAt).toLocaleString('vi-VN') };
    const root=document.querySelector('#detailFields');root.replaceChildren();
    for(const [key,value]of Object.entries(fields)){const dt=document.createElement('dt');dt.textContent=key;const dd=document.createElement('dd');dd.textContent=value;root.append(dt,dd)}
    document.querySelector('#alertStatus').value=alert.status;
    const link=document.querySelector('#renewLink');const query=new URLSearchParams({employeeId:String(alert.employeeId)});
    if(alert.isActionable){query.set('renewContractId',String(alert.contractId));link.textContent='Tạo hợp đồng gia hạn'}else link.textContent='Xem hợp đồng hiện tại';
    link.href='/employment?'+query;
}
form.onsubmit=event=>{event.preventDefault();page=1;document.querySelector('#detail').hidden=true;currentAlert=null;perform(loadAlerts)};
document.querySelector('#findEmployee').onclick=()=>perform(async()=>{await loadEmployees();statusBox.textContent='Đã tải nhân viên (tối đa 100 kết quả).'});
document.querySelector('#previous').onclick=()=>{if(page>1){page--;perform(loadAlerts)}};
document.querySelector('#next').onclick=()=>{if(page*pageSize<total){page++;perform(loadAlerts)}};
document.querySelector('#saveStatus').onclick=()=>{if(!currentAlert)return;const alert=currentAlert;perform(async()=>{const updated=await request('/contract-alerts/'+alert.contractAlertId,{method:'PATCH',body:JSON.stringify({status:document.querySelector('#alertStatus').value,expectedVersion:alert.version})});showDetail(updated);await loadAlerts();statusBox.textContent='Đã lưu trạng thái xử lý.'})};
perform(async()=>{await Promise.all([loadEmployees(),loadAlerts()])});
