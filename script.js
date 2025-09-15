document.addEventListener('DOMContentLoaded', () => {

    const categoryNameInput = document.getElementById('category-name-input');
    const linkNameInput = document.getElementById('link-name-input');
    const linkUrlInput = document.getElementById('link-url-input');
    const addBtn = document.getElementById('add-link-btn');
    const categoriesContainer = document.getElementById('categories-container');
    const emptyState = document.getElementById('empty-state');

    // ===============================================
    //   新增：在这里定义你的默认链接列表
    // ===============================================
    const defaultCategories = [
        {
            name: "国际校区常用网址",
            links: [
                { name: "国际校区官网 & MyZJU", url: "https://www.intl.zju.edu.cn/" },
                { name: "ZJUI 学院", url: "https://zjui.intl.zju.edu.cn/" },
                { name: "国际校区书院", url: "https://rc.intl.zju.edu.cn/" },
                { name: "国际校区图书馆", url: "https://lib.intl.zju.edu.cn/" },
                { name: "Blackboard", url: "https://learn.intl.zju.edu.cn/" },
                { name: "PeopleSoft", url: "https://scrsprd.zju.edu.cn/" },
                { name: "Resource Booker", url: "https://ibooking.intl.zju.edu.cn/" },
                { name: "Campus Operation and Service", url: "https://coc.intl.zju.edu.cn/" },
                { name: "Download VPN for UIUC", url: "https://webstore.illinois.edu/shop/product.aspx?zpid=2600" },
                { name: "Relate", url: "https://relate.intl.zju.edu.cn/" },
                { name: "校区警务室公安政务服务清单", url: "https://mp.weixin.qq.com/s/skonOc7SeaCMHww7rtUEqg" }
            ]
        }
    ];

    // ===============================================
    //   修改：初始化数据使用安全读取，损坏时回退默认列表
    // ===============================================
    function safeLoad(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return fallback;
            return parsed;
        } catch (e) {
            console.warn('本地数据损坏，已回退默认数据并清理。');
            try { localStorage.removeItem(key); } catch (_) {}
            return fallback;
        }
    }

    function safeSave(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.warn('保存到本地失败：', e);
        }
    }

    let categories = safeLoad('myLinkCategories', defaultCategories);

    
    // --- 以下所有代码保持原样，无需改动 ---

    function saveData() {
        safeSave('myLinkCategories', categories);
    }

    function render() {
        categoriesContainer.innerHTML = '';

        if (categories.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }

        categories.forEach((category, categoryIndex) => {
            const categoryBlock = document.createElement('section');
            categoryBlock.className = 'category-block';

            const categoryTitle = document.createElement('h2');
            categoryTitle.className = 'category-title';
            categoryTitle.textContent = category.name;
            
            const table = document.createElement('table');
            table.className = 'link-table';

            const thead = document.createElement('thead');
            thead.innerHTML = `
                <tr>
                    <th>课程名称</th>
                    <th>链接</th>
                    <th style="width: 50px;">操作</th>
                </tr>
            `;
            
            const tbody = document.createElement('tbody');

            category.links.forEach((link, linkIndex) => {
                const row = document.createElement('tr');

                const cellName = document.createElement('td');
                cellName.textContent = link.name;
                
                const cellUrl = document.createElement('td');
                const linkAnchor = document.createElement('a');
                linkAnchor.href = link.url;
                linkAnchor.target = '_blank';
                linkAnchor.rel = 'noopener noreferrer';
                linkAnchor.textContent = link.url;
                cellUrl.appendChild(linkAnchor);
                
                const cellAction = document.createElement('td');
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn';
                deleteBtn.innerHTML = '<i class="fas fa-times"></i>';
                deleteBtn.title = '删除此链接';
                deleteBtn.addEventListener('click', (e) => {
                    e.preventDefault(); 
                    e.stopPropagation();
                    deleteLink(categoryIndex, linkIndex);
                });
                cellAction.appendChild(deleteBtn);

                row.appendChild(cellName);
                row.appendChild(cellUrl);
                row.appendChild(cellAction);

                tbody.appendChild(row);
            });
            
            table.appendChild(thead);
            table.appendChild(tbody);

            categoryBlock.appendChild(categoryTitle);
            categoryBlock.appendChild(table);
            categoriesContainer.appendChild(categoryBlock);
        });
    }

    function addLink() {
        const categoryName = categoryNameInput.value.trim();
        const linkName = linkNameInput.value.trim();
        let linkUrl = linkUrlInput.value.trim();

        // URL 标准化与校验：补全协议/拒绝危险协议
        if (linkUrl && !/^https?:\/\//i.test(linkUrl)) {
            linkUrl = 'https://' + linkUrl;
        }
        try {
            const u = new URL(linkUrl);
            if (!/^https?:$/i.test(u.protocol)) {
                alert('只支持 http/https 链接');
                return;
            }
        } catch (_) {
            alert('请输入有效的链接地址');
            return;
        }

        if (!categoryName || !linkName || !linkUrl) {
            alert('请填写所有字段！');
            return;
        }

        let existingCategory = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());

        if (existingCategory) {
            // 去重：同名或同 URL 不重复添加
            const exists = existingCategory.links.some(l => l.name.toLowerCase() === linkName.toLowerCase() || l.url === linkUrl);
            if (!exists) {
                existingCategory.links.push({ name: linkName, url: linkUrl });
                // 分类内按名称排序
                existingCategory.links.sort((a, b) => a.name.localeCompare(b.name));
            } else {
                alert('该链接已存在（名称或 URL 重复）');
                return;
            }
        } else {
            categories.push({
                name: categoryName,
                links: [{ name: linkName, url: linkUrl }]
            });
        }
        
        categories.sort((a, b) => a.name.localeCompare(b.name));

        linkNameInput.value = '';
        linkUrlInput.value = '';

        saveData();
        render();
    }
    
    function deleteLink(categoryIndex, linkIndex) {
        const category = categories[categoryIndex];
        const link = category.links[linkIndex];

        if (confirm(`确定要删除链接 "${link.name}" 吗？`)) {
            category.links.splice(linkIndex, 1);
            if (category.links.length === 0) {
                categories.splice(categoryIndex, 1);
            }
            saveData();
            render();
        }
    }

    addBtn.addEventListener('click', addLink);
    [categoryNameInput, linkNameInput, linkUrlInput].forEach(input => {
        input.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                addLink();
            }
        });
    });

    render();
});