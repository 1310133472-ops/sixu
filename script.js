document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('thoughtForm');
    const thoughtsGrid = document.getElementById('thoughtsGrid');
    const adminToggle = document.getElementById('adminToggle');
    const adminModal = document.getElementById('adminModal');
    const closeBtn = document.querySelector('.close-btn');
    const loginBtn = document.getElementById('loginBtn');
    const adminPasswordInput = document.getElementById('adminPassword');
    
    let isAdmin = false;
    
    // Seed initial data for demonstration if empty
    if (!localStorage.getItem('sixu_thoughts')) {
        const seedData = [
            {
                id: Date.now() - 1000000000, // Some time in the past
                authorName: '星辰旅客',
                email: 'traveler@stars.com',
                content: '总觉得时间过得太快，但回头看看，原来自己已经走出了那么远。希望明年的我，依然能保持对世界的好奇心，不要被琐碎的生活磨平了棱角。',
                visibility: 'public',
                allowComments: true,
                comments: [],
                date: new Date(Date.now() - 10000000000).toISOString()
            },
            {
                id: Date.now() - 500000000,
                authorName: '匿名者',
                email: 'anon@shadows.net',
                content: '今天很累，工作上的事情让人喘不过气。不知道自己还能坚持多久。但愿一年后的我如果看到这段话，能够笑着说：“那些都过去了，我现在过得很好。”',
                visibility: 'private',
                allowComments: false,
                comments: [],
                date: new Date(Date.now() - 5000000000).toISOString()
            }
        ];
        localStorage.setItem('sixu_thoughts', JSON.stringify(seedData));
    }

    const calculateCapsuleTime = (dateString) => {
        const dateObj = new Date(dateString);
        const oneYearLater = new Date(dateObj.getTime() + 365 * 24 * 60 * 60 * 1000);
        const today = new Date();
        
        if (today >= oneYearLater) {
            return { text: '已解封', unlocked: true };
        } else {
            return { text: `将于 ${oneYearLater.getFullYear()}年 解封`, unlocked: false };
        }
    };

    const loadThoughts = () => {
        const thoughts = JSON.parse(localStorage.getItem('sixu_thoughts')) || [];
        thoughts.sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort newest first

        thoughtsGrid.innerHTML = '';
        let visibleCount = 0;

        thoughts.forEach((thought, index) => {
            // Respect privacy settings
            if (thought.visibility === 'private' && !isAdmin) return;
            
            visibleCount++;
            
            const card = document.createElement('div');
            card.className = `thought-card`;
            // Add staggered animation delay
            card.style.animationDelay = `${index * 0.1}s`;
            
            const dateObj = new Date(thought.date);
            const dateString = `${dateObj.getFullYear()}年${String(dateObj.getMonth() + 1).padStart(2, '0')}月${String(dateObj.getDate()).padStart(2, '0')}日`;
            
            const capsuleInfo = calculateCapsuleTime(thought.date);
            
            const visibilityIcon = thought.visibility === 'public' 
                ? '<i class="fa-solid fa-globe"></i> 公开' 
                : '<i class="fa-solid fa-lock"></i> 私密';

            let commentsHTML = '';
            if (thought.visibility === 'public' && thought.allowComments) {
                const comments = thought.comments || [];
                let commentsListHTML = comments.map(c => `
                    <div class="comment-item">
                        <div class="comment-header">
                            <span class="comment-author"><i class="fa-solid fa-user-small"></i> ${escapeHTML(c.authorName)}</span>
                            <span class="comment-date">${new Date(c.date).toLocaleDateString()}</span>
                        </div>
                        <div class="comment-text">${escapeHTML(c.content)}</div>
                    </div>
                `).join('');
                
                commentsHTML = `
                    <div class="comments-section">
                        <div class="comments-list">${commentsListHTML}</div>
                        <form class="comment-form" onsubmit="window.addComment(event, ${thought.id})">
                            <input type="text" class="comment-author-input" name="commentAuthor" placeholder="你的名字" required autocomplete="off">
                            <input type="email" class="comment-email-input" name="commentEmail" placeholder="邮箱(仅回访用)" required autocomplete="email">
                            <input type="text" class="comment-content-input" name="commentContent" placeholder="写下你的共鸣..." required autocomplete="off">
                            <button type="submit">留言 <i class="fa-solid fa-paper-plane"></i></button>
                        </form>
                    </div>
                `;
            }

            let authorDisplay = `<div class="author"><i class="fa-solid fa-user-astronaut"></i> ${escapeHTML(thought.authorName)}`;
            if (thought.visibility === 'public' && thought.publicEmail && thought.email) {
                authorDisplay += `<span class="author-email">(<a href="mailto:${escapeHTML(thought.email)}"><i class="fa-regular fa-envelope"></i> ${escapeHTML(thought.email)}</a>)</span>`;
            }
            authorDisplay += `</div>`;

            card.innerHTML = `
                <div class="card-header">
                    ${authorDisplay}
                    <div class="date">${dateString}</div>
                </div>
                <div class="content">${escapeHTML(thought.content)}</div>
                <div class="card-footer">
                    <span class="badge ${thought.visibility}">${visibilityIcon}</span>
                    <span class="time-capsule" style="color: ${capsuleInfo.unlocked ? '#dec9ff' : 'var(--text-secondary)'};">
                        <i class="fa-regular ${capsuleInfo.unlocked ? 'fa-envelope-open' : 'fa-hourglass-half'}"></i> 
                        ${capsuleInfo.text}
                    </span>
                </div>
                ${commentsHTML}
            `;
            
            thoughtsGrid.appendChild(card);
        });

        if (visibleCount === 0) {
            thoughtsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-meteor" style="font-size: 3rem; color: rgba(255,255,255,0.2); margin-bottom: 1rem; display: block;"></i>
                    <p>宇宙深处静悄悄的。成为第一个在这里封存时光的人吧。</p>
                </div>
            `;
        }
    };

    const saveThought = (e) => {
        e.preventDefault();
        
        const authorName = document.getElementById('authorName').value.trim();
        const email = document.getElementById('authorEmail').value.trim();
        const content = document.getElementById('thoughtContent').value.trim();
        const visibility = document.querySelector('input[name="visibility"]:checked').value;
        const allowComments = document.getElementById('allowComments').checked;
        const publicEmail = document.getElementById('allowPublicEmail').checked;
        
        if (!authorName || !email || !content) return;

        const newThought = {
            id: Date.now(),
            authorName,
            email,
            content,
            visibility,
            allowComments: visibility === 'public' ? allowComments : false,
            publicEmail: visibility === 'public' ? publicEmail : false,
            comments: [],
            date: new Date().toISOString()
        };

        const thoughts = JSON.parse(localStorage.getItem('sixu_thoughts')) || [];
        thoughts.push(newThought);
        localStorage.setItem('sixu_thoughts', JSON.stringify(thoughts));

        form.reset();
        loadThoughts();
        showToast('时光已封存，交由星空保管。', 'fa-solid fa-check-circle');
    };

    // Helper functions
    const escapeHTML = (str) => {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    const showToast = (message, icon = 'fa-solid fa-info-circle') => {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="${icon}"></i> ${message}`;
        document.body.appendChild(toast);
        
        // trigger reflow
        void toast.offsetWidth;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 500);
        }, 3500);
    };

    // Global function for adding comments
    window.addComment = (e, thoughtId) => {
        e.preventDefault();
        const form = e.target;
        const authorName = form.commentAuthor.value.trim();
        const email = form.commentEmail.value.trim();
        const content = form.commentContent.value.trim();
        
        if (!authorName || !email || !content) return;

        const thoughts = JSON.parse(localStorage.getItem('sixu_thoughts')) || [];
        const thoughtIndex = thoughts.findIndex(t => t.id === thoughtId);
        
        if (thoughtIndex !== -1) {
            if (!thoughts[thoughtIndex].comments) {
                thoughts[thoughtIndex].comments = [];
            }
            thoughts[thoughtIndex].comments.push({
                authorName,
                email,
                content,
                date: new Date().toISOString()
            });
            localStorage.setItem('sixu_thoughts', JSON.stringify(thoughts));
            loadThoughts();
            showToast('留言已送达。', 'fa-solid fa-check');
        }
    };

    // Event Listeners for UI
    form.addEventListener('submit', saveThought);

    // Toggle comment & email visibility options based on public/private
    const visibilityRadios = document.querySelectorAll('input[name="visibility"]');
    const optionsToggleContainer = document.getElementById('optionsToggleContainer');
    
    visibilityRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'private') {
                optionsToggleContainer.classList.add('hidden');
            } else {
                optionsToggleContainer.classList.remove('hidden');
            }
        });
    });
    
    adminToggle.addEventListener('click', () => {
        if (isAdmin) {
            isAdmin = false;
            adminToggle.innerHTML = '<i class="fa-solid fa-key"></i> 主理人视角';
            adminToggle.style.color = 'var(--text-secondary)';
            adminToggle.style.borderColor = 'rgba(255,255,255,0.1)';
            loadThoughts();
            showToast('已退出主理人视角。', 'fa-solid fa-door-closed');
        } else {
            adminModal.classList.add('visible');
            setTimeout(() => adminPasswordInput.focus(), 100);
        }
    });

    closeBtn.addEventListener('click', () => {
        adminModal.classList.remove('visible');
    });

    loginBtn.addEventListener('click', () => {
        if (adminPasswordInput.value === 'admin') {
            isAdmin = true;
            adminModal.classList.remove('visible');
            adminPasswordInput.value = '';
            adminToggle.innerHTML = '<i class="fa-solid fa-unlock-keyhole"></i> 取消全视界';
            adminToggle.style.color = '#c77dff';
            adminToggle.style.borderColor = '#c77dff';
            loadThoughts();
            showToast('欢迎回来，主理人。查阅世界被隐藏的声音。', 'fa-solid fa-eye');
        } else {
            adminPasswordInput.style.borderColor = '#e74c3c';
            adminPasswordInput.style.animation = 'shake 0.4s';
            setTimeout(() => {
                adminPasswordInput.style.animation = '';
                adminPasswordInput.style.borderColor = 'rgba(255,255,255,0.1)';
            }, 400);
        }
    });

    adminPasswordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') loginBtn.click();
    });

    // Close modal when clicking outside of it
    window.addEventListener('click', (e) => {
        if (e.target === adminModal) {
            adminModal.classList.remove('visible');
        }
    });

    // Add CSS Keyframes dynamically for the shake animation
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes shake {
            0% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            50% { transform: translateX(5px); }
            75% { transform: translateX(-5px); }
            100% { transform: translateX(0); }
        }
    `;
    document.head.appendChild(style);

    // Initial Initialization
    loadThoughts();
});
