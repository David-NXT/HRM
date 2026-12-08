(() => {
    const toggle = document.querySelector('#nav-toggle');
    const navigation = document.querySelector('#hr-navigation');
    const mobileQuery = window.matchMedia('(max-width: 1050px)');
    function setNavigation(open) {
        const mobile = mobileQuery.matches;
        open = mobile && open;
        document.body.classList.toggle('nav-open', open);
        toggle?.setAttribute('aria-expanded', String(open));
        toggle?.setAttribute('aria-label', open ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
        if (navigation) navigation.inert = mobile && !open;
    }
    toggle?.addEventListener('click', () => setNavigation(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', event => {
        if (document.body.classList.contains('nav-open') && !event.target.closest('.app-header')) setNavigation(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
            setNavigation(false);
            toggle?.focus();
        }
    });
    mobileQuery.addEventListener('change', () => {
        const focusInsideMenu = navigation?.contains(document.activeElement);
        setNavigation(false);
        if (mobileQuery.matches && focusInsideMenu) toggle?.focus();
    });
    setNavigation(false);
    const date = document.querySelector('#today-label');
    if (date) {
        const now = new Date();
        date.textContent = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: 'long', year: 'numeric' }).format(now);
        date.dateTime = new Intl.DateTimeFormat('sv-SE').format(now);
    }

    const tones = new Map([
        ['Đang hoạt động', 'green'], ['Đã chấp thuận', 'green'], ['Đã hoàn tất', 'green'],
        ['Chờ duyệt', 'amber'], ['Cần bổ sung thông tin', 'amber'], ['Đang xử lý', 'amber'],
        ['Đã khóa', 'amber'], ['Đã nghỉ việc', 'slate'], ['Ngừng hoạt động', 'slate'],
        ['Đã hủy', 'slate'], ['Bản nháp', 'slate'], ['Đã gia hạn', 'indigo'],
        ['Đã xem', 'indigo'], ['Mới', 'indigo'], ['Đã từ chối', 'red']
    ]);
    function enhanceTables() {
        document.querySelectorAll('.page-content table').forEach(table => {
            if (!table.closest('.table-scroll, .table')) {
                const wrapper = document.createElement('div');
                wrapper.className = 'table-scroll';
                table.before(wrapper);
                wrapper.append(table);
            }
            table.querySelectorAll('tbody').forEach(body => {
                if (!body.children.length) {
                    const row = body.insertRow();
                    row.className = 'empty-row';
                    const cell = row.insertCell();
                    cell.colSpan = table.querySelectorAll('thead th').length || 1;
                    cell.className = 'empty-cell';
                    cell.textContent = 'Chưa có dữ liệu để hiển thị.';
                }
            });
            table.querySelectorAll('td').forEach(cell => {
                const text = cell.textContent.trim();
                if (!tones.has(text) || cell.children.length) return;
                const badge = document.createElement('span');
                badge.className = 'badge';
                badge.dataset.tone = tones.get(text);
                badge.textContent = text;
                cell.replaceChildren(badge);
            });
        });
    }
    enhanceTables();
    const content = document.querySelector('#main-content');
    if (content) new MutationObserver(enhanceTables).observe(content, { childList: true, subtree: true });
})();
