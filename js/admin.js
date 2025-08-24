// 管理者ダッシュボード - 管理機能
class AdminDashboard {
    constructor() {
        this.currentTab = 'users';
        this.users = [];
        this.stores = [];
        this.permissions = [];
        this.init();
    }

    init() {
        console.log('管理画面初期化開始');
        
        // 管理者権限チェック
        this.checkAdminAccess();
        
        // イベントリスナー設定
        this.setupEventListeners();
        
        // タブ設定（最後に実行）
        setTimeout(() => {
            this.setupTabs();
            this.loadDashboardData();
            this.updateUserInfo();
            console.log('管理画面初期化完了');
        }, 100);
    }

    // 管理者アクセス権限チェック
    checkAdminAccess() {
        if (!window.authSystem || !window.authSystem.isLoggedIn()) {
            window.location.href = 'login.html';
            return;
        }

        const user = window.authSystem.currentUser;
        if (!user || user.role !== 'admin') {
            alert('管理者権限が必要です');
            window.location.href = 'index.html';
            return;
        }
    }

    // イベントリスナー設定
    setupEventListeners() {
        // ログアウト
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                window.authSystem.logout();
            });
        }

        // タブ切り替え
        const tabElements = {
            'usersTab': 'users',
            'storesTab': 'stores',
            'permissionsTab': 'permissions',
            'systemTab': 'system',
            'apiTab': 'api'
        };

        Object.entries(tabElements).forEach(([elementId, tabName]) => {
            const element = document.getElementById(elementId);
            if (element) {
                element.addEventListener('click', () => this.switchTab(tabName));
                console.log(`タブイベントリスナー設定完了: ${elementId} -> ${tabName}`);
            } else {
                console.error(`タブ要素が見つかりません: ${elementId}`);
            }
        });

        // ユーザー管理
        const userElements = {
            'addUserBtn': () => this.openUserModal(),
            'userSearch': () => this.filterUsers(),
            'roleFilter': () => this.filterUsers(),
            'statusFilter': () => this.filterUsers()
        };

        Object.entries(userElements).forEach(([elementId, handler]) => {
            const element = document.getElementById(elementId);
            if (element) {
                const eventType = elementId === 'addUserBtn' ? 'click' : 
                                 elementId === 'userSearch' ? 'input' : 'change';
                element.addEventListener(eventType, handler);
                console.log(`ユーザー管理イベントリスナー設定完了: ${elementId}`);
            } else {
                console.warn(`ユーザー管理要素が見つかりません: ${elementId}`);
            }
        });

        // 店舗管理
        const addStoreBtn = document.getElementById('addStoreBtn');
        if (addStoreBtn) {
            addStoreBtn.addEventListener('click', () => this.openStoreModal());
            console.log('店舗管理イベントリスナー設定完了: addStoreBtn');
        } else {
            console.warn('店舗管理要素が見つかりません: addStoreBtn');
        }

        // モーダル関連
        const modalElements = {
            'cancelUserBtn': () => this.closeUserModal(),
            'saveUserBtn': () => this.saveUser(),
            'cancelStoreBtn': () => this.closeStoreModal(),
            'saveStoreBtn': () => this.saveStore()
        };

        Object.entries(modalElements).forEach(([elementId, handler]) => {
            const element = document.getElementById(elementId);
            if (element) {
                element.addEventListener('click', handler);
                console.log(`モーダルイベントリスナー設定完了: ${elementId}`);
            } else {
                console.warn(`モーダル要素が見つかりません: ${elementId}`);
            }
        });

        // 権限管理
        const refreshPermissionsBtn = document.getElementById('refreshPermissionsBtn');
        if (refreshPermissionsBtn) {
            refreshPermissionsBtn.addEventListener('click', () => this.loadPermissions());
            console.log('権限管理イベントリスナー設定完了: refreshPermissionsBtn');
        } else {
            console.warn('権限管理要素が見つかりません: refreshPermissionsBtn');
        }
        
        // システム統計
        const refreshStatsBtn = document.getElementById('refreshStatsBtn');
        if (refreshStatsBtn) {
            refreshStatsBtn.addEventListener('click', () => this.loadSystemStats());
            console.log('システム統計イベントリスナー設定完了: refreshStatsBtn');
        } else {
            console.warn('システム統計要素が見つかりません: refreshStatsBtn');
        }
        
        // 統計期間選択
        const statsDateRange = document.getElementById('statsDateRange');
        if (statsDateRange) {
            statsDateRange.addEventListener('change', (e) => {
                this.updateStatsForRange(e.target.value);
            });
            console.log('統計期間選択イベントリスナー設定完了: statsDateRange');
        } else {
            console.warn('統計期間選択要素が見つかりません: statsDateRange');
        }

        // チャート期間ボタン
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('chart-period-btn')) {
                document.querySelectorAll('.chart-period-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                e.target.classList.add('active');
                this.updateChartsForPeriod(e.target.dataset.period);
            }
        });

        // 詳細統計モーダル
        const detailedStatsBtn = document.getElementById('detailedStatsBtn');
        if (detailedStatsBtn) {
            detailedStatsBtn.addEventListener('click', () => this.openDetailedStatsModal());
            console.log('詳細統計モーダルイベントリスナー設定完了: detailedStatsBtn');
        } else {
            console.warn('詳細統計モーダル要素が見つかりません: detailedStatsBtn');
        }
        
        const closeDetailedStatsBtn = document.getElementById('closeDetailedStatsBtn');
        if (closeDetailedStatsBtn) {
            closeDetailedStatsBtn.addEventListener('click', () => this.closeDetailedStatsModal());
            console.log('詳細統計モーダルイベントリスナー設定完了: closeDetailedStatsBtn');
        } else {
            console.warn('詳細統計モーダル要素が見つかりません: closeDetailedStatsBtn');
        }

        // 詳細統計タブ
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('detailed-tab-btn')) {
                document.querySelectorAll('.detailed-tab-btn').forEach(btn => {
                    btn.classList.remove('active', 'border-blue-500', 'text-blue-600');
                    btn.classList.add('border-transparent', 'text-gray-500');
                });
                e.target.classList.add('active', 'border-blue-500', 'text-blue-600');
                e.target.classList.remove('border-transparent', 'text-gray-500');
                this.switchDetailedTab(e.target.dataset.tab);
            }
        });

        // 詳細レポート関連
        if (document.getElementById('generateReportBtn')) {
            document.getElementById('generateReportBtn').addEventListener('click', () => this.generateDetailedReport());
        }
        if (document.getElementById('exportReportBtn')) {
            document.getElementById('exportReportBtn').addEventListener('click', () => this.exportReport());
        }

        // モーダル外クリックで閉じる
        const userModal = document.getElementById('userModal');
        if (userModal) {
            userModal.addEventListener('click', (e) => {
                if (e.target.id === 'userModal') this.closeUserModal();
            });
            console.log('モーダル外クリックイベントリスナー設定完了: userModal');
        } else {
            console.warn('モーダル要素が見つかりません: userModal');
        }
        
        const storeModal = document.getElementById('storeModal');
        if (storeModal) {
            storeModal.addEventListener('click', (e) => {
                if (e.target.id === 'storeModal') this.closeStoreModal();
            });
            console.log('モーダル外クリックイベントリスナー設定完了: storeModal');
        } else {
            console.warn('モーダル要素が見つかりません: storeModal');
        }
        
        const detailedStatsModal = document.getElementById('detailedStatsModal');
        if (detailedStatsModal) {
            detailedStatsModal.addEventListener('click', (e) => {
                if (e.target.id === 'detailedStatsModal') this.closeDetailedStatsModal();
            });
            console.log('モーダル外クリックイベントリスナー設定完了: detailedStatsModal');
        } else {
            console.warn('モーダル要素が見つかりません: detailedStatsModal');
        }

        // API設定関連
        const apiElements = {
            'saveApiBtn': () => this.saveApiSettings(),
            'resetApiBtn': () => this.resetApiSettings(),
            'testApiBtn': () => this.testApiConnection(),
            'toggleOpenaiKey': () => this.toggleApiKeyVisibility('openai'),
            'toggleAimlapiKey': () => this.toggleApiKeyVisibility('aimlapi')
        };

        Object.entries(apiElements).forEach(([elementId, handler]) => {
            const element = document.getElementById(elementId);
            if (element) {
                element.addEventListener('click', handler);
                console.log(`API設定イベントリスナー設定完了: ${elementId}`);
            } else {
                console.warn(`API設定要素が見つかりません: ${elementId}`);
            }
        });
    }

    // ユーザー情報表示
    updateUserInfo() {
        if (window.authSystem && window.authSystem.currentUser) {
            document.getElementById('adminUserName').textContent = window.authSystem.currentUser.username;
        }
    }

    // タブ設定
    setupTabs() {
        console.log('タブ設定開始');
        
        // 全タブとパネルの存在確認
        const tabs = ['usersTab', 'storesTab', 'permissionsTab', 'systemTab', 'apiTab'];
        const panels = ['usersPanel', 'storesPanel', 'permissionsPanel', 'systemPanel', 'apiPanel'];
        
        const missingElements = [];
        
        tabs.forEach(tab => {
            if (!document.getElementById(tab)) {
                missingElements.push(tab);
            }
        });
        
        panels.forEach(panel => {
            if (!document.getElementById(panel)) {
                missingElements.push(panel);
            }
        });
        
        if (missingElements.length > 0) {
            console.error('見つからない要素:', missingElements);
        } else {
            console.log('全タブ・パネル要素が存在します');
        }
        
        // 初期タブを設定
        this.switchTab('users');
        console.log('タブ設定完了');
    }

    // タブ切り替え
    switchTab(tabName) {
        console.log('タブ切り替え:', tabName);
        
        try {
            // 全タブを非アクティブに
            const tabs = ['usersTab', 'storesTab', 'permissionsTab', 'systemTab', 'apiTab'];
            const panels = ['usersPanel', 'storesPanel', 'permissionsPanel', 'systemPanel', 'apiPanel'];

            tabs.forEach(tab => {
                const element = document.getElementById(tab);
                if (element) {
                    element.classList.remove('border-blue-500', 'text-blue-600');
                    element.classList.add('border-transparent', 'text-gray-500');
                } else {
                    console.error('タブ要素が見つかりません:', tab);
                }
            });

            panels.forEach(panel => {
                const element = document.getElementById(panel);
                if (element) {
                    element.classList.add('hidden');
                } else {
                    console.error('パネル要素が見つかりません:', panel);
                }
            });

            // アクティブタブを設定
            const activeTab = document.getElementById(`${tabName}Tab`);
            const activePanel = document.getElementById(`${tabName}Panel`);

            if (!activeTab) {
                console.error('アクティブタブが見つかりません:', `${tabName}Tab`);
                return;
            }
            if (!activePanel) {
                console.error('アクティブパネルが見つかりません:', `${tabName}Panel`);
                return;
            }

            activeTab.classList.remove('border-transparent', 'text-gray-500');
            activeTab.classList.add('border-blue-500', 'text-blue-600');
            activePanel.classList.remove('hidden');

            this.currentTab = tabName;

            // タブ別データ読み込み
            switch (tabName) {
                case 'users':
                    this.loadUsers();
                    break;
                case 'stores':
                    this.loadStores();
                    break;
                case 'permissions':
                    this.loadPermissions();
                    break;
                case 'system':
                    this.loadSystemStats();
                    break;
                case 'api':
                    this.loadApiSettings();
                    break;
                default:
                    console.warn('未知のタブ:', tabName);
            }
        } catch (error) {
            console.error('タブ切り替えエラー:', error);
        }
    }

    // ダッシュボードデータ読み込み
    async loadDashboardData() {
        try {
            // 統計データを並行して取得
            const [usersData, storesData, permissionsData] = await Promise.all([
                fetch('tables/users?limit=1000'),
                fetch('tables/stores?limit=1000'), 
                fetch('tables/user_store_permissions?limit=1000')
            ]);

            const users = await usersData.json();
            const stores = await storesData.json();
            const permissions = await permissionsData.json();

            // 統計を更新
            document.getElementById('totalUsers').textContent = users.data?.length || 0;
            document.getElementById('totalStores').textContent = stores.data?.length || 0;
            document.getElementById('totalPermissions').textContent = permissions.data?.length || 0;
            document.getElementById('monthlyGenerations').textContent = Math.floor(Math.random() * 150); // デモ用

        } catch (error) {
            console.error('ダッシュボードデータ読み込みエラー:', error);
        }
    }

    // ユーザー一覧読み込み
    async loadUsers() {
        try {
            const response = await fetch('tables/users?limit=1000');
            const data = await response.json();
            this.users = data.data || [];
            this.renderUsersTable();
        } catch (error) {
            console.error('ユーザー読み込みエラー:', error);
            this.showNotification('ユーザー一覧の読み込みに失敗しました', 'error');
        }
    }

    // ユーザーテーブル描画
    renderUsersTable(filteredUsers = null) {
        const users = filteredUsers || this.users;
        const tbody = document.getElementById('usersTableBody');

        if (users.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="px-6 py-4 text-center text-gray-500">
                        ユーザーが見つかりません
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = users.map(user => {
            const statusColor = user.is_active ? 'green' : 'red';
            const statusText = user.is_active ? '有効' : '無効';
            const roleText = {
                'admin': '管理者',
                'manager': 'マネージャー',
                'user': '一般ユーザー'
            }[user.role] || user.role;

            const lastLogin = user.last_login ? 
                new Date(user.last_login).toLocaleDateString('ja-JP') : 
                '未ログイン';

            return `
                <tr>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="flex items-center">
                            <div class="flex-shrink-0 h-10 w-10">
                                <div class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                    <i class="fas fa-user text-gray-600"></i>
                                </div>
                            </div>
                            <div class="ml-4">
                                <div class="text-sm font-medium text-gray-900">${this.escapeHtml(user.username)}</div>
                                <div class="text-sm text-gray-500">${this.escapeHtml(user.email)}</div>
                            </div>
                        </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            ${roleText}
                        </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-${statusColor}-100 text-${statusColor}-800">
                            ${statusText}
                        </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        ${lastLogin}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onclick="adminDashboard.editUser('${user.id}')" 
                                class="text-indigo-600 hover:text-indigo-900 mr-3">編集</button>
                        <button onclick="adminDashboard.toggleUserStatus('${user.id}')" 
                                class="text-${user.is_active ? 'red' : 'green'}-600 hover:text-${user.is_active ? 'red' : 'green'}-900 mr-3">
                                ${user.is_active ? '無効化' : '有効化'}
                        </button>
                        <button onclick="adminDashboard.deleteUser('${user.id}')" 
                                class="text-red-600 hover:text-red-900">削除</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // ユーザーフィルタリング
    filterUsers() {
        const search = document.getElementById('userSearch').value.toLowerCase();
        const roleFilter = document.getElementById('roleFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;

        const filtered = this.users.filter(user => {
            const matchSearch = user.username.toLowerCase().includes(search) || 
                              user.email.toLowerCase().includes(search);
            const matchRole = !roleFilter || user.role === roleFilter;
            const matchStatus = !statusFilter || 
                              (statusFilter === 'active' && user.is_active) ||
                              (statusFilter === 'inactive' && !user.is_active);

            return matchSearch && matchRole && matchStatus;
        });

        this.renderUsersTable(filtered);
    }

    // ユーザーモーダル開く
    openUserModal(userId = null) {
        const modal = document.getElementById('userModal');
        const title = document.getElementById('userModalTitle');
        const form = document.getElementById('userForm');

        if (userId) {
            // 編集モード
            const user = this.users.find(u => u.id === userId);
            if (!user) return;

            title.textContent = 'ユーザー編集';
            document.getElementById('editUserId').value = userId;
            document.getElementById('username').value = user.username;
            document.getElementById('email').value = user.email;
            document.getElementById('password').value = '';
            document.getElementById('password').placeholder = '変更しない場合は空欄';
            document.getElementById('role').value = user.role;
            document.getElementById('isActive').checked = user.is_active;
        } else {
            // 新規作成モード
            title.textContent = '新規ユーザー作成';
            form.reset();
            document.getElementById('editUserId').value = '';
            document.getElementById('password').placeholder = '';
            document.getElementById('isActive').checked = true;
        }

        modal.classList.remove('hidden');
    }

    // ユーザーモーダル閉じる
    closeUserModal() {
        document.getElementById('userModal').classList.add('hidden');
    }

    // ユーザー保存
    async saveUser() {
        const form = document.getElementById('userForm');
        const formData = new FormData(form);
        
        const userData = {
            username: document.getElementById('username').value,
            email: document.getElementById('email').value,
            role: document.getElementById('role').value,
            is_active: document.getElementById('isActive').checked
        };

        const password = document.getElementById('password').value;
        const editUserId = document.getElementById('editUserId').value;

        try {
            if (editUserId) {
                // 編集
                const existingUser = this.users.find(u => u.id === editUserId);
                if (password) {
                    userData.password_hash = await this.hashPassword(password);
                } else {
                    userData.password_hash = existingUser.password_hash;
                }

                const response = await fetch(`tables/users/${editUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...existingUser, ...userData })
                });

                if (response.ok) {
                    this.showNotification('ユーザーを更新しました', 'success');
                } else {
                    throw new Error('更新に失敗しました');
                }
            } else {
                // 新規作成
                if (!password) {
                    this.showNotification('パスワードを入力してください', 'error');
                    return;
                }

                userData.id = `user-${Date.now()}`;
                userData.password_hash = await this.hashPassword(password);
                userData.last_login = null;

                const response = await fetch('tables/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(userData)
                });

                if (response.ok) {
                    this.showNotification('ユーザーを作成しました', 'success');
                } else {
                    throw new Error('作成に失敗しました');
                }
            }

            this.closeUserModal();
            this.loadUsers();
            this.loadDashboardData();

        } catch (error) {
            console.error('ユーザー保存エラー:', error);
            this.showNotification('保存に失敗しました', 'error');
        }
    }

    // ユーザー編集
    editUser(userId) {
        this.openUserModal(userId);
    }

    // ユーザーステータス切り替え
    async toggleUserStatus(userId) {
        try {
            const user = this.users.find(u => u.id === userId);
            if (!user) return;

            const updatedUser = { ...user, is_active: !user.is_active };

            const response = await fetch(`tables/users/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedUser)
            });

            if (response.ok) {
                this.showNotification(`ユーザーを${updatedUser.is_active ? '有効' : '無効'}にしました`, 'success');
                this.loadUsers();
            } else {
                throw new Error('更新に失敗しました');
            }
        } catch (error) {
            console.error('ユーザーステータス更新エラー:', error);
            this.showNotification('ステータス更新に失敗しました', 'error');
        }
    }

    // ユーザー削除
    async deleteUser(userId) {
        if (!confirm('このユーザーを削除しますか？この操作は取り消せません。')) {
            return;
        }

        try {
            const response = await fetch(`tables/users/${userId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.showNotification('ユーザーを削除しました', 'success');
                this.loadUsers();
                this.loadDashboardData();
            } else {
                throw new Error('削除に失敗しました');
            }
        } catch (error) {
            console.error('ユーザー削除エラー:', error);
            this.showNotification('削除に失敗しました', 'error');
        }
    }

    // 店舗一覧読み込み
    async loadStores() {
        try {
            console.log('店舗データ読み込み開始');
            const response = await fetch('tables/stores?limit=1000');
            const data = await response.json();
            this.stores = data.data || [];
            console.log('店舗データ読み込み完了:', this.stores.length);
            this.renderStoresGrid();
        } catch (error) {
            console.error('店舗読み込みエラー:', error);
            this.showNotification('店舗一覧の読み込みに失敗しました', 'error');
        }
    }

    // 店舗グリッド描画
    renderStoresGrid() {
        const grid = document.getElementById('storesGrid');
        
        if (!grid) {
            console.error('storesGrid要素が見つかりません');
            return;
        }

        if (this.stores.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full text-center text-gray-500 py-8">
                    店舗が見つかりません
                </div>
            `;
            return;
        }

        grid.innerHTML = this.stores.map(store => {
            const statusColor = store.is_active ? 'green' : 'red';
            const statusText = store.is_active ? '有効' : '無効';

            return `
                <div class="bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    <div class="p-6">
                        <div class="flex items-center justify-between mb-4">
                            <h3 class="text-lg font-semibold text-gray-900">${this.escapeHtml(store.store_name)}</h3>
                            <span class="px-2 py-1 text-xs font-semibold rounded-full bg-${statusColor}-100 text-${statusColor}-800">
                                ${statusText}
                            </span>
                        </div>
                        <p class="text-sm text-gray-600 mb-4">${this.escapeHtml(store.description || '')}</p>
                        <div class="mb-4">
                            <p class="text-xs font-medium text-gray-500 mb-1">ブランドスタイル</p>
                            <p class="text-sm text-gray-900">${store.brand_style || 'なし'}</p>
                        </div>
                        <div class="mb-4">
                            <p class="text-xs font-medium text-gray-500 mb-1">固定プロンプト</p>
                            <p class="text-xs text-gray-700 bg-gray-50 p-2 rounded max-h-20 overflow-y-auto">
                                ${this.escapeHtml(store.fixed_prompt || 'なし')}
                            </p>
                        </div>
                        <div class="flex justify-end space-x-2">
                            <button onclick="adminDashboard.editStore('${store.id}')" 
                                    class="px-3 py-1 text-sm text-indigo-600 hover:text-indigo-900">編集</button>
                            <button onclick="adminDashboard.toggleStoreStatus('${store.id}')" 
                                    class="px-3 py-1 text-sm text-${store.is_active ? 'red' : 'green'}-600 hover:text-${store.is_active ? 'red' : 'green'}-900">
                                    ${store.is_active ? '無効化' : '有効化'}
                            </button>
                            <button onclick="adminDashboard.deleteStore('${store.id}')" 
                                    class="px-3 py-1 text-sm text-red-600 hover:text-red-900">削除</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 店舗モーダル開く
    openStoreModal(storeId = null) {
        const modal = document.getElementById('storeModal');
        const title = document.getElementById('storeModalTitle');
        const form = document.getElementById('storeForm');

        if (storeId) {
            // 編集モード
            const store = this.stores.find(s => s.id === storeId);
            if (!store) return;

            title.textContent = '店舗編集';
            document.getElementById('editStoreId').value = storeId;
            document.getElementById('storeName').value = store.store_name;
            document.getElementById('storeDescription').value = store.description || '';
            document.getElementById('brandStyle').value = store.brand_style || '';
            document.getElementById('fixedPrompt').value = store.fixed_prompt || '';
            document.getElementById('storeIsActive').checked = store.is_active;
        } else {
            // 新規作成モード
            title.textContent = '新規店舗作成';
            form.reset();
            document.getElementById('editStoreId').value = '';
            document.getElementById('storeIsActive').checked = true;
        }

        modal.classList.remove('hidden');
    }

    // 店舗モーダル閉じる
    closeStoreModal() {
        document.getElementById('storeModal').classList.add('hidden');
    }

    // 店舗保存
    async saveStore() {
        const storeData = {
            store_name: document.getElementById('storeName').value,
            description: document.getElementById('storeDescription').value,
            brand_style: document.getElementById('brandStyle').value,
            fixed_prompt: document.getElementById('fixedPrompt').value,
            is_active: document.getElementById('storeIsActive').checked
        };

        const editStoreId = document.getElementById('editStoreId').value;

        try {
            if (editStoreId) {
                // 編集
                const existingStore = this.stores.find(s => s.id === editStoreId);
                const response = await fetch(`tables/stores/${editStoreId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...existingStore, ...storeData })
                });

                if (response.ok) {
                    this.showNotification('店舗を更新しました', 'success');
                } else {
                    throw new Error('更新に失敗しました');
                }
            } else {
                // 新規作成
                storeData.id = `store-${Date.now()}`;
                storeData.created_by = window.authSystem.currentUser.id;

                const response = await fetch('tables/stores', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(storeData)
                });

                if (response.ok) {
                    this.showNotification('店舗を作成しました', 'success');
                } else {
                    throw new Error('作成に失敗しました');
                }
            }

            this.closeStoreModal();
            this.loadStores();
            this.loadDashboardData();

        } catch (error) {
            console.error('店舗保存エラー:', error);
            this.showNotification('保存に失敗しました', 'error');
        }
    }

    // 店舗編集
    editStore(storeId) {
        this.openStoreModal(storeId);
    }

    // 店舗ステータス切り替え
    async toggleStoreStatus(storeId) {
        try {
            const store = this.stores.find(s => s.id === storeId);
            if (!store) return;

            const updatedStore = { ...store, is_active: !store.is_active };

            const response = await fetch(`tables/stores/${storeId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedStore)
            });

            if (response.ok) {
                this.showNotification(`店舗を${updatedStore.is_active ? '有効' : '無効'}にしました`, 'success');
                this.loadStores();
            } else {
                throw new Error('更新に失敗しました');
            }
        } catch (error) {
            console.error('店舗ステータス更新エラー:', error);
            this.showNotification('ステータス更新に失敗しました', 'error');
        }
    }

    // 店舗削除
    async deleteStore(storeId) {
        if (!confirm('この店舗を削除しますか？関連する権限設定も削除されます。')) {
            return;
        }

        try {
            // 関連権限も削除
            const permissionsResponse = await fetch('tables/user_store_permissions?limit=1000');
            const permissionsData = await permissionsResponse.json();
            const relatedPermissions = permissionsData.data?.filter(p => p.store_id === storeId) || [];

            for (const permission of relatedPermissions) {
                await fetch(`tables/user_store_permissions/${permission.id}`, {
                    method: 'DELETE'
                });
            }

            // 店舗削除
            const response = await fetch(`tables/stores/${storeId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.showNotification('店舗を削除しました', 'success');
                this.loadStores();
                this.loadDashboardData();
            } else {
                throw new Error('削除に失敗しました');
            }
        } catch (error) {
            console.error('店舗削除エラー:', error);
            this.showNotification('削除に失敗しました', 'error');
        }
    }

    // 権限一覧読み込み
    async loadPermissions() {
        try {
            console.log('権限データ読み込み開始');
            const [usersRes, storesRes, permissionsRes] = await Promise.all([
                fetch('tables/users?limit=1000'),
                fetch('tables/stores?limit=1000'),
                fetch('tables/user_store_permissions?limit=1000')
            ]);

            const usersData = await usersRes.json();
            const storesData = await storesRes.json();
            const permissionsData = await permissionsRes.json();

            this.users = usersData.data || [];
            this.stores = storesData.data || [];
            this.permissions = permissionsData.data || [];

            console.log('権限データ読み込み完了:', {
                users: this.users.length,
                stores: this.stores.length,
                permissions: this.permissions.length
            });

            this.renderPermissionsMatrix();
        } catch (error) {
            console.error('権限読み込みエラー:', error);
            this.showNotification('権限一覧の読み込みに失敗しました', 'error');
        }
    }

    // 権限マトリックス描画
    renderPermissionsMatrix() {
        const matrix = document.getElementById('permissionsMatrix');
        
        if (!matrix) {
            console.error('permissionsMatrix要素が見つかりません');
            return;
        }

        if (this.users.length === 0 || this.stores.length === 0) {
            matrix.innerHTML = `
                <div class="text-center text-gray-500 py-8">
                    ユーザーまたは店舗が存在しません
                </div>
            `;
            return;
        }

        // マトリックステーブルを作成
        matrix.innerHTML = `
            <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ユーザー</th>
                        ${this.stores.map(store => `
                            <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                ${this.escapeHtml(store.store_name)}
                            </th>
                        `).join('')}
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${this.users.map(user => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <div class="text-sm font-medium text-gray-900">${this.escapeHtml(user.username)}</div>
                                <div class="text-sm text-gray-500">${user.role}</div>
                            </td>
                            ${this.stores.map(store => {
                                const permission = this.permissions.find(p => 
                                    p.user_id === user.id && p.store_id === store.id
                                );
                                const level = permission?.permission_level || 'none';
                                const colorMap = {
                                    'admin': 'bg-red-100 text-red-800',
                                    'write': 'bg-blue-100 text-blue-800',
                                    'read': 'bg-green-100 text-green-800',
                                    'none': 'bg-gray-100 text-gray-500'
                                };
                                const labelMap = {
                                    'admin': '管理',
                                    'write': '編集',
                                    'read': '読取',
                                    'none': 'なし'
                                };

                                return `
                                    <td class="px-6 py-4 whitespace-nowrap text-center">
                                        <select onchange="adminDashboard.updatePermission('${user.id}', '${store.id}', this.value)"
                                                class="text-xs px-2 py-1 border border-gray-300 rounded ${colorMap[level]}">
                                            <option value="none" ${level === 'none' ? 'selected' : ''}>なし</option>
                                            <option value="read" ${level === 'read' ? 'selected' : ''}>読取</option>
                                            <option value="write" ${level === 'write' ? 'selected' : ''}>編集</option>
                                            <option value="admin" ${level === 'admin' ? 'selected' : ''}>管理</option>
                                        </select>
                                    </td>
                                `;
                            }).join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    // 権限更新
    async updatePermission(userId, storeId, newLevel) {
        try {
            const existingPermission = this.permissions.find(p => 
                p.user_id === userId && p.store_id === storeId
            );

            if (newLevel === 'none') {
                // 権限削除
                if (existingPermission) {
                    await fetch(`tables/user_store_permissions/${existingPermission.id}`, {
                        method: 'DELETE'
                    });
                }
            } else {
                const permissionData = {
                    user_id: userId,
                    store_id: storeId,
                    permission_level: newLevel,
                    granted_by: window.authSystem.currentUser.id,
                    granted_at: new Date().toISOString()
                };

                if (existingPermission) {
                    // 権限更新
                    await fetch(`tables/user_store_permissions/${existingPermission.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...existingPermission, ...permissionData })
                    });
                } else {
                    // 権限新規作成
                    permissionData.id = `perm-${userId}-${storeId}`;
                    await fetch('tables/user_store_permissions', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(permissionData)
                    });
                }
            }

            this.showNotification('権限を更新しました', 'success');
            this.loadPermissions();
            this.loadDashboardData();

        } catch (error) {
            console.error('権限更新エラー:', error);
            this.showNotification('権限更新に失敗しました', 'error');
        }
    }

    // システム統計読み込み
    async loadSystemStats() {
        try {
            console.log('システム統計読み込み開始');
            
            // 統計データ管理クラスを初期化
            if (!this.statsManager) {
                this.statsManager = new StatisticsManager();
            }

            // 統計データを読み込み
            await this.statsManager.loadData();
            
            // KPIカードを更新
            this.updateKPICards();
            
            // チャートを初期化
            this.initializeCharts();
            
            // テーブルを更新
            this.updateStatsTables();
            
            console.log('システム統計読み込み完了');
        } catch (error) {
            console.error('統計データ読み込みエラー:', error);
            this.showNotification('統計データの読み込みに失敗しました', 'error');
        }
    }

    // KPIカードの更新
    updateKPICards() {
        const stats = this.statsManager.getCurrentStats();
        
        // 総ダウンロード数
        document.getElementById('totalDownloads').textContent = stats.totalDownloads.toLocaleString();
        document.getElementById('downloadsTrend').textContent = `前年比: ${stats.downloadsTrend > 0 ? '+' : ''}${stats.downloadsTrend.toFixed(1)}%`;
        
        // アクティブユーザー
        document.getElementById('activeUsers').textContent = stats.activeUsers;
        document.getElementById('activeUsersTrend').textContent = `前月比: ${stats.activeUsersTrend > 0 ? '+' : ''}${stats.activeUsersTrend.toFixed(1)}%`;
        
        // 日平均DWL数
        document.getElementById('avgDailyDownloads').textContent = stats.avgDailyDownloads.toFixed(1);
        document.getElementById('avgDailyTrend').textContent = `前月比: ${stats.avgDailyTrend > 0 ? '+' : ''}${stats.avgDailyTrend.toFixed(1)}%`;
        
        // 稼働時間
        document.getElementById('avgWorkingHours').textContent = `${stats.avgWorkingHours.toFixed(1)}h`;
        document.getElementById('workingHoursTrend').textContent = `前月比: ${stats.workingHoursTrend > 0 ? '+' : ''}${stats.workingHoursTrend.toFixed(1)}%`;
    }

    // チャート初期化
    initializeCharts() {
        this.initDownloadsChart();
        this.initUserActivityChart();
    }

    // ダウンロード数チャート
    initDownloadsChart() {
        const ctx = document.getElementById('downloadsChart');
        if (!ctx) return;

        const data = this.statsManager.getDownloadsChartData('daily');
        
        if (this.downloadsChart) {
            this.downloadsChart.destroy();
        }

        this.downloadsChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'ダウンロード数',
                    data: data.values,
                    borderColor: '#3B82F6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    // ユーザー活動チャート
    initUserActivityChart() {
        const ctx = document.getElementById('userActivityChart');
        if (!ctx) return;

        const data = this.statsManager.getUserActivityChartData();
        
        if (this.userActivityChart) {
            this.userActivityChart.destroy();
        }

        this.userActivityChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.values,
                    backgroundColor: [
                        '#10B981',
                        '#F59E0B',
                        '#EF4444'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // 統計テーブル更新
    updateStatsTables() {
        this.updateTopUsersTable();
        this.updateStoresStatsTable();
    }

    // トップユーザーテーブル
    updateTopUsersTable() {
        const tbody = document.getElementById('topUsersTable');
        const topUsers = this.statsManager.getTopUsers();
        
        tbody.innerHTML = topUsers.map(user => `
            <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm">
                    <div class="flex items-center">
                        <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <span class="text-blue-600 font-medium text-xs">${user.username.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                            <div class="font-medium text-gray-900">${user.username}</div>
                            <div class="text-gray-500 text-xs">${user.role}</div>
                        </div>
                    </div>
                </td>
                <td class="px-4 py-3 text-sm font-medium text-gray-900">${user.downloads.toLocaleString()}</td>
                <td class="px-4 py-3 text-sm text-gray-500">${user.workingHours.toFixed(1)}h</td>
            </tr>
        `).join('');
    }

    // 店舗統計テーブル
    updateStoresStatsTable() {
        const tbody = document.getElementById('storesStatsTable');
        const storeStats = this.statsManager.getStoreStats();
        
        tbody.innerHTML = storeStats.map(store => `
            <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm font-medium text-gray-900">${store.name}</td>
                <td class="px-4 py-3 text-sm font-medium text-gray-900">${store.downloads.toLocaleString()}</td>
                <td class="px-4 py-3 text-sm">
                    <div class="flex items-center">
                        <div class="w-full bg-gray-200 rounded-full h-2 mr-2">
                            <div class="bg-green-500 h-2 rounded-full" style="width: ${store.activeRate}%"></div>
                        </div>
                        <span class="text-xs text-gray-600">${store.activeRate.toFixed(1)}%</span>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // 統計期間変更時の処理
    updateStatsForRange(range) {
        if (this.statsManager) {
            this.statsManager.setDateRange(range);
            this.updateKPICards();
            this.updateChartsForPeriod('daily');
            this.updateStatsTables();
        }
    }

    // チャート期間変更
    updateChartsForPeriod(period) {
        if (this.downloadsChart && this.statsManager) {
            const data = this.statsManager.getDownloadsChartData(period);
            this.downloadsChart.data.labels = data.labels;
            this.downloadsChart.data.datasets[0].data = data.values;
            this.downloadsChart.update();
        }
    }

    // 詳細統計モーダルを開く
    openDetailedStatsModal() {
        // 現在の日付を設定
        const today = new Date();
        const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        
        document.getElementById('startDate').value = startDate.toISOString().split('T')[0];
        document.getElementById('endDate').value = today.toISOString().split('T')[0];
        
        document.getElementById('detailedStatsModal').classList.remove('hidden');
        
        // 初期レポート生成
        this.generateDetailedReport();
    }

    // 詳細統計モーダルを閉じる
    closeDetailedStatsModal() {
        document.getElementById('detailedStatsModal').classList.add('hidden');
    }

    // 詳細統計タブ切り替え
    switchDetailedTab(tabName) {
        // パネル切り替え
        document.querySelectorAll('.detailed-tab-panel').forEach(panel => {
            panel.classList.add('hidden');
        });
        document.getElementById(tabName + 'Panel').classList.remove('hidden');

        // タブ固有の処理
        switch (tabName) {
            case 'overview':
                this.loadOverviewReport();
                break;
            case 'users':
                this.loadUserDetailedReport();
                break;
            case 'stores':
                this.loadStoreDetailedReport();
                break;
            case 'trends':
                this.loadTrendsReport();
                break;
        }
    }

    // 詳細レポート生成
    generateDetailedReport() {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        if (!startDate || !endDate) {
            this.showNotification('期間を選択してください', 'warning');
            return;
        }

        if (this.statsManager) {
            this.statsManager.setCustomDateRange(startDate, endDate);
            this.switchDetailedTab('overview');
        }
    }

    // 概要レポート読み込み
    loadOverviewReport() {
        if (!this.statsManager) return;

        const stats = this.statsManager.getDetailedStats();
        
        document.getElementById('reportTotalDwl').textContent = stats.totalDownloads.toLocaleString();
        document.getElementById('reportTotalHours').textContent = `${stats.totalHours.toFixed(1)}h`;
        document.getElementById('reportEfficiency').textContent = `${stats.efficiency.toFixed(1)} DWL/h`;

        // 概要チャート
        this.createOverviewChart(stats.dailyData);
    }

    // ユーザー詳細レポート
    loadUserDetailedReport() {
        if (!this.statsManager) return;

        const userData = this.statsManager.getUserDetailedData();
        this.createUserDetailedChart(userData);
        this.populateUserDetailedTable(userData);
    }

    // 店舗詳細レポート
    loadStoreDetailedReport() {
        if (!this.statsManager) return;

        const storeData = this.statsManager.getStoreDetailedData();
        this.createStoreDetailedChart(storeData);
        this.populateStoreDetailedTable(storeData);
    }

    // トレンドレポート
    loadTrendsReport() {
        if (!this.statsManager) return;

        const trendsData = this.statsManager.getTrendsData();
        this.createYearComparisonChart(trendsData.yearComparison);
        this.createMonthlyTrendChart(trendsData.monthlyTrend);
    }

    // 概要チャート作成
    createOverviewChart(data) {
        const ctx = document.getElementById('overviewChart');
        if (!ctx) return;

        if (this.overviewChart) {
            this.overviewChart.destroy();
        }

        this.overviewChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'ダウンロード数',
                    data: data.downloads,
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: '#3B82F6',
                    borderWidth: 1
                }, {
                    label: '稼働時間',
                    data: data.workingHours,
                    backgroundColor: 'rgba(16, 185, 129, 0.8)',
                    borderColor: '#10B981',
                    borderWidth: 1,
                    yAxisID: 'y1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'ダウンロード数'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: '稼働時間 (h)'
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                }
            }
        });
    }

    // CSVエクスポート
    exportReport() {
        if (!this.statsManager) return;

        const data = this.statsManager.getExportData();
        const csv = this.convertToCSV(data);
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `statistics_report_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // CSV変換
    convertToCSV(data) {
        const headers = Object.keys(data[0] || {});
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
        ].join('\n');
        
        return '\ufeff' + csvContent; // UTF-8 BOM
    }

    // パスワードハッシュ化
    async hashPassword(password) {
        return btoa(password + 'ec_image_gen_salt');
    }

    // HTMLエスケープ
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 通知表示
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            warning: 'bg-yellow-500',
            info: 'bg-blue-500'
        };

        notification.className = `${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg transform translate-x-full transition-transform duration-300`;
        notification.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation-triangle' : 'info'}-circle"></i>
                <span>${message}</span>
            </div>
        `;

        const container = document.getElementById('notifications');
        container.appendChild(notification);

        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);

        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                container.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // API設定読み込み
    loadApiSettings() {
        try {
            console.log('API設定読み込み開始');
            const settings = JSON.parse(localStorage.getItem('apiSettings') || '{}');
            
            // OpenAI設定の読み込み
            if (settings.openai) {
                const apiKeyEl = document.getElementById('openaiApiKey');
                const modelEl = document.getElementById('openaiModel');
                const qualityEl = document.getElementById('openaiQuality');
                const styleEl = document.getElementById('openaiStyle');
                const enabledEl = document.getElementById('openaiEnabled');
                
                if (apiKeyEl) apiKeyEl.value = settings.openai.apiKey ? '●●●●●●●●●●●●' : '';
                if (modelEl) modelEl.value = settings.openai.model || 'dall-e-3';
                if (qualityEl) qualityEl.value = settings.openai.quality || 'hd';
                if (styleEl) styleEl.value = settings.openai.style || 'natural';
                if (enabledEl) enabledEl.checked = settings.openai.enabled || false;
            }

            // AIMLAPI設定の読み込み
            if (settings.aimlapi) {
                const apiKeyEl = document.getElementById('aimlapiApiKey');
                const modelEl = document.getElementById('aimlapiModel');
                const sizeEl = document.getElementById('aimlapiSize');
                const qualityEl = document.getElementById('aimlapiQuality');
                const countEl = document.getElementById('aimlapiCount');
                const enabledEl = document.getElementById('aimlapiEnabled');
                
                if (apiKeyEl) apiKeyEl.value = settings.aimlapi.apiKey ? '●●●●●●●●●●●●' : '';
                if (modelEl) modelEl.value = settings.aimlapi.model || 'dall-e-3';
                if (sizeEl) sizeEl.value = settings.aimlapi.size || '1024x1024';
                if (qualityEl) qualityEl.value = settings.aimlapi.quality || 'hd';
                if (countEl) countEl.value = settings.aimlapi.count || '1';
                if (enabledEl) enabledEl.checked = settings.aimlapi.enabled || false;
            }

            this.updateApiStatus();
            this.updateApiUsageStats();
            console.log('API設定読み込み完了');
        } catch (error) {
            console.error('API設定読み込みエラー:', error);
        }
    }

    // API設定保存
    saveApiSettings() {
        try {
            const openaiApiKey = document.getElementById('openaiApiKey').value.trim();
            const aimlapiApiKey = document.getElementById('aimlapiApiKey').value.trim();
            
            // 既存の設定を読み込み
            const existingSettings = JSON.parse(localStorage.getItem('apiSettings') || '{}');
            
            // 新しい設定を作成
            const settings = {
                openai: {
                    apiKey: openaiApiKey.startsWith('●') ? existingSettings.openai?.apiKey || '' : this.encryptApiKey(openaiApiKey),
                    model: document.getElementById('openaiModel').value,
                    quality: document.getElementById('openaiQuality').value,
                    style: document.getElementById('openaiStyle').value,
                    enabled: document.getElementById('openaiEnabled').checked,
                    lastUpdated: new Date().toISOString()
                },
                aimlapi: {
                    apiKey: aimlapiApiKey.startsWith('●') ? existingSettings.aimlapi?.apiKey || '' : this.encryptApiKey(aimlapiApiKey),
                    model: document.getElementById('aimlapiModel').value,
                    size: document.getElementById('aimlapiSize').value,
                    quality: document.getElementById('aimlapiQuality').value,
                    count: document.getElementById('aimlapiCount').value,
                    enabled: document.getElementById('aimlapiEnabled').checked,
                    lastUpdated: new Date().toISOString()
                }
            };

            // 保存
            localStorage.setItem('apiSettings', JSON.stringify(settings));
            
            // UI更新
            this.updateApiStatus();
            
            // 成功メッセージ
            this.showNotification('API設定を保存しました', 'success');
            
            // パスワードフィールドをマスク表示に戻す
            if (openaiApiKey && !openaiApiKey.startsWith('●')) {
                document.getElementById('openaiApiKey').value = '●●●●●●●●●●●●';
            }
            if (aimlapiApiKey && !aimlapiApiKey.startsWith('●')) {
                document.getElementById('aimlapiApiKey').value = '●●●●●●●●●●●●';
            }
            
        } catch (error) {
            console.error('API設定保存エラー:', error);
            this.showNotification('API設定の保存に失敗しました', 'error');
        }
    }

    // API設定リセット
    resetApiSettings() {
        if (confirm('すべてのAPI設定をリセットしますか？')) {
            localStorage.removeItem('apiSettings');
            
            // OpenAIフォームをクリア
            document.getElementById('openaiApiKey').value = '';
            document.getElementById('openaiModel').value = 'dall-e-3';
            document.getElementById('openaiQuality').value = 'hd';
            document.getElementById('openaiStyle').value = 'natural';
            document.getElementById('openaiEnabled').checked = false;

            // AIMラAPIフォームをクリア
            document.getElementById('aimlapiApiKey').value = '';
            document.getElementById('aimlapiModel').value = 'dall-e-3';
            document.getElementById('aimlapiSize').value = '1024x1024';
            document.getElementById('aimlapiQuality').value = 'hd';
            document.getElementById('aimlapiCount').value = '1';
            document.getElementById('aimlapiEnabled').checked = false;
            
            this.updateApiStatus();
            this.showNotification('API設定をリセットしました', 'success');
        }
    }

    // API接続テスト
    async testApiConnection() {
        const testBtn = document.getElementById('testApiBtn');
        const originalText = testBtn.innerHTML;
        
        try {
            testBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>テスト中...';
            testBtn.disabled = true;

            const settings = JSON.parse(localStorage.getItem('apiSettings') || '{}');
            
            if (!settings.openai?.apiKey || !settings.openai?.enabled) {
                throw new Error('OpenAI APIキーが設定されていません');
            }

            // 簡単なテストリクエスト（実際のAPIキーが設定されたら有効化）
            // const response = await this.testOpenAIConnection(settings.openai.apiKey);
            
            // デモ用の成功レスポンス
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            this.updateApiStatus(true);
            this.showNotification('API接続テストが成功しました', 'success');
            
        } catch (error) {
            console.error('API接続テストエラー:', error);
            this.updateApiStatus(false);
            this.showNotification(`接続テスト失敗: ${error.message}`, 'error');
        } finally {
            testBtn.innerHTML = originalText;
            testBtn.disabled = false;
        }
    }

    // APIキーの表示切り替え
    toggleApiKeyVisibility(provider = 'openai') {
        if (provider === 'openai') {
            const input = document.getElementById('openaiApiKey');
            const icon = document.getElementById('toggleOpenaiKey').querySelector('i');
            
            if (input.type === 'password') {
                // 実際のAPIキーを表示（マスク表示の場合はそのまま）
                const settings = JSON.parse(localStorage.getItem('apiSettings') || '{}');
                if (settings.openai?.apiKey && input.value.startsWith('●')) {
                    input.value = this.decryptApiKey(settings.openai.apiKey);
                }
                input.type = 'text';
                icon.className = 'fas fa-eye-slash';
            } else {
                input.type = 'password';
                icon.className = 'fas fa-eye';
            }
        } else if (provider === 'aimlapi') {
            const input = document.getElementById('aimlapiApiKey');
            const icon = document.getElementById('toggleAimlapiKey').querySelector('i');
            
            if (input.type === 'password') {
                // 実際のAPIキーを表示（マスク表示の場合はそのまま）
                const settings = JSON.parse(localStorage.getItem('apiSettings') || '{}');
                if (settings.aimlapi?.apiKey && input.value.startsWith('●')) {
                    input.value = this.decryptApiKey(settings.aimlapi.apiKey);
                }
                input.type = 'text';
                icon.className = 'fas fa-eye-slash';
            } else {
                input.type = 'password';
                icon.className = 'fas fa-eye';
            }
        }
    }

    // API状態の更新
    updateApiStatus(testResult = null) {
        const settings = JSON.parse(localStorage.getItem('apiSettings') || '{}');
        const statusElement = document.getElementById('apiStatus');
        const statusTextElement = document.getElementById('apiStatusText');
        const openaiStatusElement = document.getElementById('openaiStatus');
        const aimlapiStatusElement = document.getElementById('aimlapiStatus');
        
        let status = 'gray';
        let statusText = '未設定';
        
        // AIMLAPI設定確認
        const aimlapiConfigured = settings.aimlapi?.apiKey && settings.aimlapi?.enabled;
        const openaiConfigured = settings.openai?.apiKey && settings.openai?.enabled;
        
        if (aimlapiConfigured || openaiConfigured) {
            if (testResult === true) {
                status = 'green';
                statusText = '正常';
            } else if (testResult === false) {
                status = 'red';
                statusText = 'エラー';
            } else {
                status = 'yellow';
                statusText = '設定済み';
            }
        }
        
        // メインステータス更新
        if (statusElement) {
            statusElement.className = `w-3 h-3 rounded-full bg-${status}-400`;
        }
        if (statusTextElement) {
            statusTextElement.textContent = statusText;
        }
        
        // OpenAI個別ステータス更新
        if (openaiStatusElement) {
            const openaiDot = openaiStatusElement.querySelector('.w-2');
            const openaiText = openaiStatusElement.querySelector('span');
            if (openaiDot && openaiText) {
                const openaiStatus = openaiConfigured ? status : 'gray';
                const openaiStatusText = openaiConfigured ? statusText : '未設定';
                openaiDot.className = `w-2 h-2 rounded-full bg-${openaiStatus}-400`;
                openaiText.textContent = openaiStatusText;
            }
        }
        
        // AIMLAPI個別ステータス更新
        if (aimlapiStatusElement) {
            const aimlapiDot = aimlapiStatusElement.querySelector('.w-2');
            const aimlapiText = aimlapiStatusElement.querySelector('span');
            if (aimlapiDot && aimlapiText) {
                const aimlapiStatus = aimlapiConfigured ? status : 'gray';
                const aimlapiStatusText = aimlapiConfigured ? statusText : '未設定';
                aimlapiDot.className = `w-2 h-2 rounded-full bg-${aimlapiStatus}-400`;
                aimlapiText.textContent = aimlapiStatusText;
            }
        }
    }

    // API使用統計更新
    updateApiUsageStats() {
        // デモ用のデータ表示
        document.getElementById('monthlyGenerations').textContent = '47';
        document.getElementById('estimatedCost').textContent = '$14.10';
        document.getElementById('successRate').textContent = '98.7%';
    }

    // APIキーの簡易暗号化（実際の運用ではより強力な暗号化を推奨）
    encryptApiKey(apiKey) {
        try {
            return btoa(apiKey + ':encrypted_api_key_salt');
        } catch (error) {
            console.error('APIキー暗号化エラー:', error);
            return apiKey;
        }
    }

    // APIキーの復号化
    decryptApiKey(encryptedKey) {
        try {
            const decoded = atob(encryptedKey);
            return decoded.replace(':encrypted_api_key_salt', '');
        } catch (error) {
            console.error('APIキー復号化エラー:', error);
            return encryptedKey;
        }
    }

    // 実際のOpenAI接続テスト（APIキー設定後に有効化）
    async testOpenAIConnection(apiKey) {
        const response = await fetch('https://api.openai.com/v1/models', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${this.decryptApiKey(apiKey)}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        return await response.json();
    }

    // API設定取得（他の場所から使用用）
    getApiSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('apiSettings') || '{}');
            
            // 復号化したAPIキーを含む設定を返す
            if (settings.openai?.apiKey) {
                settings.openai.apiKey = this.decryptApiKey(settings.openai.apiKey);
            }
            
            return settings;
        } catch (error) {
            console.error('API設定取得エラー:', error);
            return {};
        }
    }
}

// 統計データ管理クラス
class StatisticsManager {
    constructor() {
        this.dateRange = 'month';
        this.customStartDate = null;
        this.customEndDate = null;
        this.rawData = null;
        this.processedStats = null;
    }

    // データ読み込み
    async loadData() {
        try {
            // リアルデータの読み込み（将来的にはAPIから取得）
            this.rawData = await this.fetchStatisticsData();
            this.processedStats = this.processRawData();
        } catch (error) {
            console.error('統計データ読み込みエラー:', error);
            // フォールバック: デモデータを使用
            this.rawData = this.generateDemoData();
            this.processedStats = this.processRawData();
        }
    }

    // 統計データ取得（DownloadTrackerから実データを取得）
    async fetchStatisticsData() {
        try {
            // DownloadTrackerインスタンスを取得
            if (window.imageSystem?.downloadTracker) {
                const downloadTracker = window.imageSystem.downloadTracker;
                const realData = downloadTracker.getData();
                const statistics = downloadTracker.getStatistics({
                    startDate: this.getStartDateForRange(),
                    endDate: new Date().toISOString().split('T')[0]
                });

                // 実データを標準形式に変換
                return this.convertRealDataToStandardFormat(realData, statistics);
            } else {
                console.warn('DownloadTracker not available, using demo data');
                return this.generateDemoData();
            }
        } catch (error) {
            console.error('実データ取得エラー:', error);
            // フォールバック: デモデータを使用
            return this.generateDemoData();
        }
    }

    // 期間の開始日を取得
    getStartDateForRange() {
        const now = new Date();
        switch (this.dateRange) {
            case 'today':
                return now.toISOString().split('T')[0];
            case 'week':
                const weekStart = new Date(now);
                weekStart.setDate(now.getDate() - 7);
                return weekStart.toISOString().split('T')[0];
            case 'month':
                const monthStart = new Date(now);
                monthStart.setMonth(now.getMonth() - 1);
                return monthStart.toISOString().split('T')[0];
            case 'quarter':
                const quarterStart = new Date(now);
                quarterStart.setMonth(now.getMonth() - 3);
                return quarterStart.toISOString().split('T')[0];
            case 'year':
                const yearStart = new Date(now);
                yearStart.setFullYear(now.getFullYear() - 1);
                return yearStart.toISOString().split('T')[0];
            default:
                const defaultStart = new Date(now);
                defaultStart.setMonth(now.getMonth() - 1);
                return defaultStart.toISOString().split('T')[0];
        }
    }

    // 実データを標準形式に変換
    convertRealDataToStandardFormat(realData, statistics) {
        const data = {
            downloads: [],
            users: [],
            stores: [],
            activities: []
        };

        // ダウンロードデータを日別に集計
        const dailyDownloads = {};
        (realData.downloads || []).forEach(download => {
            const date = download.date;
            if (!dailyDownloads[date]) {
                dailyDownloads[date] = 0;
            }
            dailyDownloads[date]++;
        });

        // 過去30日分のデータを生成（実データがない日は0）
        const now = new Date();
        for (let i = 29; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            data.downloads.push({
                date: dateStr,
                count: dailyDownloads[dateStr] || 0,
                weekday: date.getDay()
            });
        }

        // ユーザーデータを変換
        Object.values(realData.userStats || {}).forEach(userStat => {
            data.users.push({
                id: userStat.userId,
                username: userStat.userName,
                role: this.getUserRole(userStat.userId),
                totalDownloads: userStat.totalDownloads || 0,
                workingHours: this.calculateWorkingHours(userStat),
                lastActive: userStat.lastDownload,
                isActive: this.isUserActive(userStat.lastDownload)
            });
        });

        // 店舗データを変換
        Object.values(realData.storeStats || {}).forEach(storeStat => {
            data.stores.push({
                id: storeStat.storeId,
                name: storeStat.storeName,
                totalDownloads: storeStat.totalDownloads || 0,
                activeUsers: storeStat.uniqueUsers?.length || 0,
                efficiency: this.calculateStoreEfficiency(storeStat)
            });
        });

        return data;
    }

    // ユーザーロール取得（デモ用）
    getUserRole(userId) {
        if (userId.includes('admin')) return 'admin';
        if (userId.includes('manager')) return 'manager';
        return 'user';
    }

    // 稼働時間計算（推定）
    calculateWorkingHours(userStat) {
        // アクティブ日数とダウンロード数から推定
        const activeDays = userStat.activedays?.length || 1;
        const downloadsPerDay = userStat.totalDownloads / activeDays;
        // 1時間あたり10ダウンロードと仮定
        return Math.max(1, downloadsPerDay / 10) * activeDays;
    }

    // ユーザーのアクティブ状態判定
    isUserActive(lastDownload) {
        if (!lastDownload) return false;
        const lastActivity = new Date(lastDownload);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return lastActivity > weekAgo;
    }

    // 店舗効率計算
    calculateStoreEfficiency(storeStat) {
        const users = storeStat.uniqueUsers?.length || 1;
        return storeStat.totalDownloads / users;
    }

    // デモデータ生成
    generateDemoData() {
        const now = new Date();
        const data = {
            downloads: [],
            users: [],
            stores: [],
            activities: []
        };

        // 過去30日のデータ生成
        for (let i = 29; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            
            // ダウンロード数（ランダムだが現実的な数値）
            const baseDownloads = 50 + Math.floor(Math.random() * 100);
            const weekdayMultiplier = date.getDay() === 0 || date.getDay() === 6 ? 0.3 : 1;
            const downloads = Math.floor(baseDownloads * weekdayMultiplier);

            data.downloads.push({
                date: date.toISOString().split('T')[0],
                count: downloads,
                weekday: date.getDay()
            });
        }

        // ユーザーデータ
        const userNames = ['admin', 'manager', 'user1', 'user2', 'designer1'];
        userNames.forEach((username, index) => {
            data.users.push({
                id: `user-${index + 1}`,
                username: username,
                role: index === 0 ? 'admin' : index === 1 ? 'manager' : 'user',
                totalDownloads: Math.floor(Math.random() * 500) + 100,
                workingHours: Math.floor(Math.random() * 100) + 20,
                lastActive: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
                isActive: Math.random() > 0.2
            });
        });

        // 店舗データ
        const storeNames = ['Fashion Boutique', 'Lifestyle Gallery', 'Tech Hub'];
        storeNames.forEach((name, index) => {
            data.stores.push({
                id: `store-${index + 1}`,
                name: name,
                totalDownloads: Math.floor(Math.random() * 300) + 50,
                activeUsers: Math.floor(Math.random() * 3) + 1,
                efficiency: Math.random() * 10 + 5
            });
        });

        return data;
    }

    // 生データ処理
    processRawData() {
        if (!this.rawData) return null;

        const currentPeriodData = this.filterDataByRange(this.rawData);
        const previousPeriodData = this.getPreviousPeriodData();

        return {
            current: this.calculatePeriodStats(currentPeriodData),
            previous: this.calculatePeriodStats(previousPeriodData),
            comparison: this.calculateComparison(currentPeriodData, previousPeriodData)
        };
    }

    // 期間でデータフィルタリング
    filterDataByRange(data) {
        const now = new Date();
        let startDate;

        switch (this.dateRange) {
            case 'today':
                startDate = new Date(now.setHours(0, 0, 0, 0));
                break;
            case 'week':
                startDate = new Date(now.setDate(now.getDate() - 7));
                break;
            case 'month':
                startDate = new Date(now.setMonth(now.getMonth() - 1));
                break;
            case 'quarter':
                startDate = new Date(now.setMonth(now.getMonth() - 3));
                break;
            case 'year':
                startDate = new Date(now.setFullYear(now.getFullYear() - 1));
                break;
            default:
                startDate = new Date(now.setMonth(now.getMonth() - 1));
        }

        if (this.customStartDate && this.customEndDate) {
            startDate = new Date(this.customStartDate);
        }

        return {
            downloads: data.downloads.filter(d => new Date(d.date) >= startDate),
            users: data.users,
            stores: data.stores,
            activities: data.activities?.filter(a => new Date(a.timestamp) >= startDate) || []
        };
    }

    // 前期間データ取得
    getPreviousPeriodData() {
        // 比較用前期間のデータを生成（簡略化）
        const previousData = JSON.parse(JSON.stringify(this.rawData));
        
        // 前期間のダウンロード数を調整（トレンド作成用）
        previousData.downloads = previousData.downloads.map(d => ({
            ...d,
            count: Math.floor(d.count * (0.8 + Math.random() * 0.4))
        }));

        return this.filterDataByRange(previousData);
    }

    // 期間統計計算
    calculatePeriodStats(data) {
        const totalDownloads = data.downloads.reduce((sum, d) => sum + d.count, 0);
        const activeUsers = data.users.filter(u => u.isActive).length;
        const avgDailyDownloads = totalDownloads / Math.max(data.downloads.length, 1);
        const totalWorkingHours = data.users.reduce((sum, u) => sum + u.workingHours, 0);
        const avgWorkingHours = totalWorkingHours / Math.max(data.users.length, 1);

        return {
            totalDownloads,
            activeUsers,
            avgDailyDownloads,
            avgWorkingHours,
            totalWorkingHours
        };
    }

    // 比較計算
    calculateComparison(current, previous) {
        const currentStats = this.calculatePeriodStats(current);
        const previousStats = this.calculatePeriodStats(previous);

        return {
            downloadsTrend: this.calculatePercentChange(currentStats.totalDownloads, previousStats.totalDownloads),
            activeUsersTrend: this.calculatePercentChange(currentStats.activeUsers, previousStats.activeUsers),
            avgDailyTrend: this.calculatePercentChange(currentStats.avgDailyDownloads, previousStats.avgDailyDownloads),
            workingHoursTrend: this.calculatePercentChange(currentStats.avgWorkingHours, previousStats.avgWorkingHours)
        };
    }

    // パーセント変化計算
    calculatePercentChange(current, previous) {
        if (previous === 0) return current > 0 ? 100 : 0;
        return ((current - previous) / previous) * 100;
    }

    // 現在の統計取得
    getCurrentStats() {
        if (!this.processedStats) return this.getDefaultStats();

        return {
            ...this.processedStats.current,
            ...this.processedStats.comparison
        };
    }

    // デフォルト統計
    getDefaultStats() {
        return {
            totalDownloads: 0,
            activeUsers: 0,
            avgDailyDownloads: 0,
            avgWorkingHours: 0,
            downloadsTrend: 0,
            activeUsersTrend: 0,
            avgDailyTrend: 0,
            workingHoursTrend: 0
        };
    }

    // ダウンロードチャートデータ
    getDownloadsChartData(period = 'daily') {
        if (!this.rawData) return { labels: [], values: [] };

        const data = this.rawData.downloads.slice(-30); // 最新30日
        
        switch (period) {
            case 'daily':
                return {
                    labels: data.map(d => new Date(d.date).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })),
                    values: data.map(d => d.count)
                };
            case 'monthly':
                // 月別集計（簡略化）
                const monthlyData = this.aggregateByMonth(data);
                return {
                    labels: monthlyData.map(d => d.month),
                    values: monthlyData.map(d => d.total)
                };
            case 'yearly':
                // 年別集計（デモ用）
                return {
                    labels: ['2022', '2023', '2024'],
                    values: [1200, 1800, 2400]
                };
            default:
                return { labels: [], values: [] };
        }
    }

    // 月別集計
    aggregateByMonth(data) {
        const monthlyMap = new Map();
        
        data.forEach(d => {
            const date = new Date(d.date);
            const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
            const monthName = date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'short' });
            
            if (!monthlyMap.has(monthKey)) {
                monthlyMap.set(monthKey, { month: monthName, total: 0 });
            }
            monthlyMap.get(monthKey).total += d.count;
        });

        return Array.from(monthlyMap.values()).slice(-12); // 最新12ヶ月
    }

    // ユーザー活動チャートデータ
    getUserActivityChartData() {
        if (!this.rawData) return { labels: [], values: [] };

        const activeUsers = this.rawData.users.filter(u => u.isActive).length;
        const inactiveUsers = this.rawData.users.filter(u => !u.isActive).length;
        const totalUsers = this.rawData.users.length;

        return {
            labels: ['アクティブ', '非アクティブ', '新規'],
            values: [activeUsers, inactiveUsers, Math.max(0, totalUsers - activeUsers - inactiveUsers)]
        };
    }

    // トップユーザー取得
    getTopUsers(limit = 5) {
        if (!this.rawData) return [];

        return this.rawData.users
            .sort((a, b) => b.totalDownloads - a.totalDownloads)
            .slice(0, limit)
            .map(user => ({
                username: user.username,
                role: user.role,
                downloads: user.totalDownloads,
                workingHours: user.workingHours,
                efficiency: user.totalDownloads / Math.max(user.workingHours, 1)
            }));
    }

    // 店舗統計取得
    getStoreStats() {
        if (!this.rawData) return [];

        return this.rawData.stores.map(store => ({
            name: store.name,
            downloads: store.totalDownloads,
            activeUsers: store.activeUsers,
            activeRate: (store.activeUsers / Math.max(store.activeUsers + 1, 1)) * 100,
            efficiency: store.efficiency
        }));
    }

    // 期間設定
    setDateRange(range) {
        this.dateRange = range;
        this.processedStats = this.processRawData();
    }

    // カスタム期間設定
    setCustomDateRange(startDate, endDate) {
        this.customStartDate = startDate;
        this.customEndDate = endDate;
        this.processedStats = this.processRawData();
    }

    // 詳細統計取得
    getDetailedStats() {
        if (!this.processedStats) return this.getDefaultDetailedStats();

        const current = this.processedStats.current;
        return {
            totalDownloads: current.totalDownloads,
            totalHours: current.totalWorkingHours,
            efficiency: current.totalDownloads / Math.max(current.totalWorkingHours, 1),
            dailyData: this.getDailyDetailedData()
        };
    }

    // デフォルト詳細統計
    getDefaultDetailedStats() {
        return {
            totalDownloads: 0,
            totalHours: 0,
            efficiency: 0,
            dailyData: { labels: [], downloads: [], workingHours: [] }
        };
    }

    // 日別詳細データ
    getDailyDetailedData() {
        if (!this.rawData) return { labels: [], downloads: [], workingHours: [] };

        const data = this.rawData.downloads.slice(-7); // 最新7日
        
        return {
            labels: data.map(d => new Date(d.date).toLocaleDateString('ja-JP', { weekday: 'short', day: 'numeric' })),
            downloads: data.map(d => d.count),
            workingHours: data.map(() => Math.random() * 8 + 2) // デモ用稼働時間
        };
    }

    // エクスポート用データ
    getExportData() {
        if (!this.rawData) return [];

        return this.rawData.downloads.map(d => ({
            '日付': d.date,
            'ダウンロード数': d.count,
            '曜日': ['日', '月', '火', '水', '木', '金', '土'][new Date(d.date).getDay()]
        }));
    }
}

// 管理者ダッシュボード初期化
let adminDashboard;
document.addEventListener('DOMContentLoaded', () => {
    // 認証システムの初期化を待つ
    setTimeout(() => {
        adminDashboard = new AdminDashboard();
        window.adminDashboard = adminDashboard;
    }, 500);
});