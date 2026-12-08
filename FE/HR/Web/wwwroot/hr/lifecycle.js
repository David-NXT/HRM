const onboardingForm = document.querySelector('#onboardingForm');
const offboardingForm = document.querySelector('#offboardingForm');
const onboardingSelect = document.querySelector('#onboardingSelect');
const managerQueueForm = document.querySelector('#managerQueueForm');
const managerReviewForm = document.querySelector('#managerReviewForm');
const recordForm = document.querySelector('#recordForm');
const recordSelect = document.querySelector('#recordSelect');
const statusBox = document.querySelector('#status');
let currentRecord = null;
let currentOnboarding = null;
let managerQueue = [];
let queueOwner = '';
let positions = [];
let busy = false;
const today = new Date().toISOString().slice(0, 10);
onboardingForm.elements.startDate.value = today;
offboardingForm.elements.lastWorkingDate.value = today;

async function request(url, options = {}) {
    const response = await fetch(url, {...options, headers: {'Content-Type': 'application/json', 'X-Role': 'HR', ...options.headers}});
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        const message = body?.message || (body?.errors ? Object.values(body.errors).flat().join(' ') : body?.title) || `Yêu cầu không thành công (HTTP ${response.status}).`;
        throw Error(message);
    }
    return body;
}
async function perform(action) {
    if (busy) return;
    busy = true;
    statusBox.textContent = 'Đang xử lý…';
    statusBox.classList.remove('error');
    document.querySelectorAll('#main-content button').forEach(button => button.disabled = true);
    recordSelect.disabled = true;
    onboardingSelect.disabled = true;
    document.querySelector('#recordStatus').disabled = true;
    try { await action(); }
    catch (error) { statusBox.textContent = hrErrorMessage(error); statusBox.classList.add('error'); }
    finally {
        busy = false;
        document.querySelectorAll('#main-content button').forEach(button => button.disabled = false);
        recordSelect.disabled = false;
        onboardingSelect.disabled = false;
        document.querySelector('#recordStatus').disabled = false;
        applyRecordState();
        applyOnboardingState();
        applyManagerState();
    }
}
function nullable(value) { return value.trim() || null; }
async function loadOptions() {
    const options = await request('/lifecycle/options');
    const departments = onboardingForm.elements.departmentId;
    departments.replaceChildren(new Option('Chọn phòng ban', ''));
    for (const item of options.departments) departments.add(new Option(`${item.code} — ${item.name}`, item.departmentId));
    positions = options.positions;
    updatePositionOptions();
}
function updatePositionOptions() {
    const select = onboardingForm.elements.positionId;
    const partTime = onboardingForm.elements.employmentType.value === 'PART_TIME';
    const eligible = positions.filter(item => !partTime || item.seniorityLevel === 'STAFF');
    select.replaceChildren(new Option(eligible.length ? 'Chọn chức vụ' : 'Chưa có chức vụ cấp nhân viên được phân loại', ''));
    for (const item of eligible) select.add(new Option(`${item.code} — ${item.name}`, item.positionId));
}
async function loadEmployees() {
    const query = new URLSearchParams({keyword: document.querySelector('#employeeKeyword').value, page: '1', pageSize: '100'});
    const data = await request('/employees?' + query);
    const select = offboardingForm.elements.employeeId;
    select.replaceChildren(new Option('Chọn nhân viên', ''));
    for (const employee of data.items.filter(item => item.status !== 'RESIGNED')) {
        select.add(new Option(`${employee.employeeCode} — ${employee.fullName} (${hrLabel(employee.status)})`, employee.employeeId));
    }
}
function addChecklistInput(rootId = 'checklistInputs') {
    const root = document.getElementById(rootId);
    if (root.children.length >= 50) return;
    const row = document.createElement('div'); row.className = 'checklist-input';
    const title = document.createElement('input'); title.type = 'text'; title.maxLength = 200; title.required = true; title.placeholder = 'Tên hạng mục bàn giao'; title.className = 'checklist-title'; title.setAttribute('aria-label', 'Tên hạng mục');
    const label = document.createElement('label'); label.className = 'checkbox';
    const required = document.createElement('input'); required.type = 'checkbox'; required.checked = true; required.className = 'checklist-required';
    label.append(required, document.createTextNode('Bắt buộc'));
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'secondary'; remove.textContent = 'Xóa'; remove.onclick = () => row.remove();
    row.append(title, label, remove); root.append(row);
}
function readChecklist(rootId) {
    return [...document.getElementById(rootId).children].map(row => ({
        title: row.querySelector('.checklist-title').value,
        isRequired: row.querySelector('.checklist-required').checked
    }));
}
// Lưu thông tin quy trình trước khi bàn giao và hoàn tất tiếp nhận.
onboardingForm.onsubmit = event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(onboardingForm));
    const payload = {
        employee: {employeeCode: data.employeeCode, fullName: data.fullName, dateOfBirth: data.dateOfBirth, gender: data.gender, email: data.email, phone: data.phone, citizenId: data.citizenId, address: nullable(data.address), employmentType: data.employmentType,
            ...(data.employmentType === 'PART_TIME' ? {partTimeSalary: Number(data.partTimeSalary)} : {baseSalary: Number(data.baseSalary)})},
        startDate: data.startDate, departmentId: data.departmentId, positionId: data.positionId, notes: nullable(data.notes)
    };
    perform(async () => {
        const process = currentOnboarding;
        const body = process
            ? {data: payload, expectedVersion: process.version}
            : {data: payload, requireManagerApproval: onboardingForm.elements.requireManagerApproval.checked,
                checklist: readChecklist('onboardingChecklistInputs')};
        const saved = await request(process ? '/onboarding/processes/' + process.processId : '/onboarding/processes',
            {method: process ? 'PUT' : 'POST', body: JSON.stringify(body)});
        await loadOnboarding(saved.processId);
        statusBox.textContent = 'Đã lưu hồ sơ tiếp nhận.';
    });
};
onboardingForm.elements.employmentType.addEventListener('change', updatePositionOptions);
async function loadOnboarding(preferredId = onboardingSelect.value) {
    const processes = await request('/onboarding/processes');
    onboardingSelect.replaceChildren(new Option('Chọn hồ sơ', ''));
    for (const process of processes)
        onboardingSelect.add(new Option(`${process.employeeCode} — ${process.employeeName} (${hrLabel(process.status)})`, process.processId));
    onboardingSelect.value = preferredId || '';
    if (onboardingSelect.value)
        showOnboarding(await request('/lifecycle/processes/' + onboardingSelect.value), true);
    else showOnboarding(null, true);
}
function applyOnboardingState() {
    const process = currentOnboarding;
    const completed = process?.status === 'COMPLETED';
    onboardingForm.querySelectorAll('input,select,textarea,button').forEach(control => control.disabled = busy || completed);
    onboardingForm.elements.requireManagerApproval.disabled = busy || !!process;
    document.querySelector('#newOnboardingChecklist').hidden = !!process;
    document.querySelector('#requestOnboardingApproval').disabled = busy || !canRequestApproval(process);
    document.querySelector('#completeOnboarding').disabled = busy || !process?.canComplete;
    document.querySelectorAll('#onboardingChecklistRows input,#onboardingChecklistRows textarea,#onboardingChecklistRows button')
        .forEach(control => control.disabled = busy || completed);
}
function canRequestApproval(process) {
    return process?.requireManagerApproval && !process.managerApproved && process.status === 'IN_PROGRESS';
}
function showOnboarding(process, refreshForm = false) {
    currentOnboarding = process;
    document.querySelector('#onboardingDetails').hidden = !process;
    if (refreshForm) {
        onboardingForm.reset();
        onboardingForm.elements.startDate.value = today;
        document.querySelector('#onboardingChecklistInputs').replaceChildren();
        const draft = process?.draft;
        if (draft) {
            for (const [name, value] of Object.entries(draft.employee))
                if (onboardingForm.elements[name]) onboardingForm.elements[name].value = value ?? '';
            onboardingForm.elements.baseSalary.value = draft.employee.baseSalary ?? 0;
            onboardingForm.elements.partTimeSalary.value = draft.employee.partTimeSalary ?? 0;
            updatePositionOptions();
            for (const key of ['startDate', 'departmentId', 'positionId', 'notes'])
                onboardingForm.elements[key].value = draft[key] ?? '';
        } else updatePositionOptions();
        onboardingForm.elements.requireManagerApproval.checked = !!process?.requireManagerApproval;
    }
    if (process) {
        const last = process.approvals[0];
        document.querySelector('#onboardingState').textContent =
            `${process.employeeCode} — ${process.employeeName} · ${hrLabel(process.status)}`
            + (last ? `\nQuyết định gần nhất: ${hrLabel(last.decision)} ${last.comment || ''}` : '');
        renderChecklist('onboardingChecklistRows', process.checklist, (item, isCompleted, completionNote) =>
            perform(async () => {
                const saved = await request(`/onboarding/processes/${process.processId}/checklist/${item.itemId}`, {
                    method: 'PUT', body: JSON.stringify({isCompleted, completionNote, expectedVersion: process.version})
                });
                showOnboarding(saved);
                statusBox.textContent = 'Đã lưu hạng mục tiếp nhận.';
            }));
    }
    applyOnboardingState();
}
function requestApproval(id, version) {
    return request(`/lifecycle/processes/${id}/request-approval`,
        {method: 'POST', body: JSON.stringify({expectedVersion: version})});
}
document.querySelector('#addOnboardingItem').onclick = () => addChecklistInput('onboardingChecklistInputs');
document.querySelector('#newOnboarding').onclick = () => {
    onboardingSelect.value = ''; showOnboarding(null, true);
    document.querySelector('#onboardingResult').hidden = true;
};
document.querySelector('#reloadOnboarding').onclick = () => perform(async () => {
    await loadOnboarding(); statusBox.textContent = 'Đã làm mới hồ sơ tiếp nhận.';
});
onboardingSelect.onchange = () => perform(async () => {
    const id = onboardingSelect.value;
    showOnboarding(id ? await request('/lifecycle/processes/' + id) : null, true);
    statusBox.textContent = id ? 'Đã mở hồ sơ tiếp nhận.' : '';
});
document.querySelector('#requestOnboardingApproval').onclick = () => perform(async () => {
    const process = currentOnboarding;
    if (!canRequestApproval(process)) return;
    showOnboarding(await requestApproval(process.processId, process.version));
    statusBox.textContent = 'Đã gửi yêu cầu cho Manager.';
});
document.querySelector('#completeOnboarding').onclick = () => perform(async () => {
    const process = currentOnboarding;
    if (!process?.canComplete) return;
    const result = await request(`/onboarding/processes/${process.processId}/complete`, {
        method: 'POST', body: JSON.stringify({expectedVersion: process.version})
    });
    const summary = document.querySelector('#onboardingResult');
    summary.hidden = false;
    summary.textContent = `Đã tiếp nhận ${result.employeeCode} · Ngày bắt đầu: ${result.startDate}\nGUID: ${result.employeeId}`;
    await loadOnboarding(process.processId);
    await loadEmployees();
    statusBox.textContent = 'Đã tạo hồ sơ nhân viên và công tác đầu tiên.';
});
offboardingForm.onsubmit = event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(offboardingForm));
    const checklist = readChecklist('checklistInputs');
    perform(async () => {
        const record = await request('/offboarding', {method: 'POST', body: JSON.stringify({employeeId: data.employeeId, lastWorkingDate: data.lastWorkingDate, notes: nullable(data.notes), checklist,
            requireManagerApproval: offboardingForm.elements.requireManagerApproval.checked})});
        document.querySelector('#recordStatus').value = 'IN_PROGRESS';
        await loadRecords(record.offboardingRecordId); statusBox.textContent = 'Đã mở hồ sơ nghỉ việc. Hoàn thành các mục bàn giao trước khi xác nhận.';
    });
};
async function loadRecords(preferredId = recordSelect.value) {
    const status = document.querySelector('#recordStatus').value;
    const records = await request('/offboarding' + (status ? '?status=' + encodeURIComponent(status) : ''));
    recordSelect.replaceChildren(new Option('Chọn hồ sơ', ''));
    for (const record of records) recordSelect.add(new Option(`#${record.offboardingRecordId} · ${record.employeeCode} — ${record.employeeName} · ${hrLabel(record.status)}`, record.offboardingRecordId));
    recordSelect.value = preferredId ? String(preferredId) : '';
    if (recordSelect.value) renderRecord(await request('/offboarding/' + recordSelect.value));
    else { currentRecord = null; document.querySelector('#recordDetails').hidden = true; }
}
function applyRecordState() {
    const completed = currentRecord?.status === 'COMPLETED';
    recordForm.querySelectorAll('input,textarea,button').forEach(control => control.disabled = busy || completed);
    document.querySelector('#completeRecord').disabled = busy || completed || !currentRecord
        || (currentRecord.requireManagerApproval && !currentRecord.managerApproved);
    document.querySelector('#requestOffboardingApproval').disabled = busy || !currentRecord?.processId
        || !canRequestApproval({status: currentRecord.processStatus, requireManagerApproval: currentRecord.requireManagerApproval,
            managerApproved: currentRecord.managerApproved});
    document.querySelectorAll('#checklistRows input,#checklistRows textarea,#checklistRows button').forEach(control => control.disabled = busy || completed);
}
function renderRecord(record) {
    currentRecord = record;
    document.querySelector('#recordDetails').hidden = false;
    document.querySelector('#recordSummary').textContent = `${record.employeeCode} — ${record.employeeName}\nQuy trình: ${hrLabel(record.processStatus || record.status)} · Nhân viên: ${hrLabel(record.employeeStatus)}`
        + (record.latestApproval ? `\nQuyết định gần nhất: ${hrLabel(record.latestApproval.decision)} ${record.latestApproval.comment || ''}` : '')
        + (record.completedAt ? '\nHoàn tất: ' + new Date(record.completedAt).toLocaleString('vi-VN') : '');
    recordForm.elements.lastWorkingDate.value = record.lastWorkingDate;
    recordForm.elements.notes.value = record.notes || '';
    renderChecklist('checklistRows', record.checklist, (item, isCompleted, completionNote) => perform(async () => {
        const updated = await request(`/offboarding/${record.offboardingRecordId}/checklist/${item.offboardingChecklistItemId}`, {
            method: 'PUT', body: JSON.stringify({isCompleted, completionNote, expectedVersion: record.version})
        });
        renderRecord(updated); statusBox.textContent = 'Đã cập nhật hạng mục bàn giao.';
    }));
    applyRecordState();
}
function renderChecklist(bodyId, items, onSave) {
    const body = document.getElementById(bodyId); body.replaceChildren();
    for (const item of items) {
        const row = document.createElement('tr');
        const stateCell = document.createElement('td'); const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = item.isCompleted; checkbox.setAttribute('aria-label', `Hoàn thành ${item.title}`); stateCell.append(checkbox);
        const titleCell = document.createElement('td'); titleCell.textContent = item.title + (item.isRequired ? ' (bắt buộc)' : ' (tùy chọn)');
        const noteCell = document.createElement('td'); const note = document.createElement('textarea'); note.maxLength = 1000; note.value = item.completionNote || ''; note.setAttribute('aria-label', `Ghi chú ${item.title}`); noteCell.append(note);
        const actionCell = document.createElement('td'); const save = document.createElement('button'); save.type = 'button'; save.textContent = 'Lưu';
        save.onclick = () => onSave(item, checkbox.checked, nullable(note.value));
        actionCell.append(save); row.append(stateCell, titleCell, noteCell, actionCell); body.append(row);
    }
}
document.querySelector('#requestOffboardingApproval').onclick = () => perform(async () => {
    const record = currentRecord;
    if (!record?.processId) return;
    await requestApproval(record.processId, record.processVersion);
    await loadRecords(record.offboardingRecordId);
    statusBox.textContent = 'Đã gửi yêu cầu cho Manager.';
});
recordForm.onsubmit = event => {
    event.preventDefault(); if (!currentRecord) return;
    const record = currentRecord;
    perform(async () => {
        const updated = await request(`/offboarding/${record.offboardingRecordId}`, {method: 'PUT', body: JSON.stringify({lastWorkingDate: recordForm.elements.lastWorkingDate.value, notes: nullable(recordForm.elements.notes.value), expectedVersion: record.version})});
        renderRecord(updated); statusBox.textContent = 'Đã cập nhật thông tin nghỉ việc.';
    });
};
document.querySelector('#completeRecord').onclick = () => {
    const record = currentRecord; if (!record || !confirm(`Xác nhận ${record.employeeName} hoàn tất nghỉ việc?`)) return;
    perform(async () => {
        const completed = await request(`/offboarding/${record.offboardingRecordId}/complete`, {method: 'POST', body: JSON.stringify({expectedVersion: record.version})});
        document.querySelector('#recordStatus').value = 'COMPLETED';
        await loadRecords(completed.offboardingRecordId); await loadEmployees();
        statusBox.textContent = 'Đã xác nhận nghỉ việc và đóng quá trình công tác.';
    });
};
document.querySelector('#searchEmployees').onclick = () => perform(async () => { await loadEmployees(); statusBox.textContent = 'Đã tải danh sách nhân viên (tối đa 100 kết quả).'; });
document.querySelector('#employeeKeyword').onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); document.querySelector('#searchEmployees').click(); } };
document.querySelector('#addChecklistItem').onclick = () => addChecklistInput();
document.querySelector('#recordStatus').onchange = () => perform(async () => { await loadRecords(''); statusBox.textContent = 'Đã tải danh sách hồ sơ.'; });
document.querySelector('#reloadRecords').onclick = () => perform(async () => { await loadRecords(); statusBox.textContent = 'Đã tải lại hồ sơ.'; });
recordSelect.onchange = () => {
    if (busy) return;
    if (!recordSelect.value) { currentRecord = null; document.querySelector('#recordDetails').hidden = true; return; }
    const id = recordSelect.value;
    perform(async () => { renderRecord(await request('/offboarding/' + id)); statusBox.textContent = 'Đã tải hồ sơ nghỉ việc.'; });
};
function applyManagerState() {
    const id = managerReviewForm.elements.processId.value;
    const process = managerQueue.find(item => item.processId === id);
    const summary = document.querySelector('#managerSummary');
    summary.hidden = !process;
    summary.textContent = process ? `Ngày hiệu lực: ${process.effectiveDate ?? '—'}\n${process.notes ?? ''}` : '';
    document.querySelector('#saveManagerDecision').disabled = busy || !process;
}
async function loadManagerQueue(managerId) {
    const select = managerReviewForm.elements.processId;
    queueOwner = ''; managerQueue = []; select.replaceChildren(new Option('Chọn hồ sơ', ''));
    const list = await request('/lifecycle/manager-approvals', {headers: {'X-Employee-Guid': managerId}});
    if (managerQueueForm.elements.managerId.value.trim() !== managerId) return;
    queueOwner = managerId; managerQueue = list;
    for (const process of list)
        select.add(new Option(`${hrLabel(process.processType)} · ${process.employeeCode} — ${process.employeeName}`, process.processId));
}
managerQueueForm.elements.managerId.oninput = () => {
    queueOwner = ''; managerQueue = [];
    managerReviewForm.elements.processId.replaceChildren(new Option('Chọn hồ sơ', ''));
    applyManagerState();
};
managerQueueForm.onsubmit = event => {
    event.preventDefault();
    perform(async () => {
        await loadManagerQueue(managerQueueForm.elements.managerId.value.trim());
        statusBox.textContent = `Có ${managerQueue.length} hồ sơ chờ xác nhận.`;
    });
};
managerReviewForm.elements.processId.onchange = applyManagerState;
managerReviewForm.onsubmit = event => {
    event.preventDefault();
    const process = managerQueue.find(item => item.processId === managerReviewForm.elements.processId.value);
    if (!process || !queueOwner) return;
    const managerId = queueOwner;
    const decision = managerReviewForm.elements.decision.value;
    const comment = nullable(managerReviewForm.elements.comment.value);
    perform(async () => {
        await request('/lifecycle/manager-approvals/' + process.processId, {
            method: 'POST', headers: {'X-Employee-Guid': managerId},
            body: JSON.stringify({decision, comment, expectedVersion: process.version})
        });
        managerReviewForm.elements.comment.value = '';
        await loadManagerQueue(managerId);
        statusBox.textContent = 'Đã lưu quyết định của Manager. HR có thể tải lại hồ sơ để xem kết quả.';
    });
};
addChecklistInput();
perform(async () => {
    await Promise.all([loadOptions(), loadEmployees(), loadRecords('')]);
    await loadOnboarding('');
    statusBox.textContent = 'Sẵn sàng quản lý tiếp nhận và nghỉ việc.';
});
