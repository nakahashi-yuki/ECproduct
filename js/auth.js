// 認証システム - ユーザー管理とセッション管理
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.userPermissions = [];
        this.init();
    }

    init() {
        this.checkExistingSession();
        this.setupEventListeners();
        this.initializeDemoUsers();
    }

    // デモユーザーの初期化
    async initializeDemoUsers() {
        try {
            // 管理者ユーザー
            await this.createDemoUser({
                id: 'admin-001',
                username: 'admin',
                email: 'admin@example.com',
                password: 'admin123',
                role: 'admin',
                is_active: true
            });

            // マネージャーユーザー
            await this.createDemoUser({
                id: 'manager-001',
                username: 'manager',
                email: 'manager@example.com',
                password: 'manager123',
                role: 'manager',
                is_active: true
            });

            // 一般ユーザー
            await this.createDemoUser({
                id: 'user-001',
                username: 'user',
                email: 'user@example.com',
                password: 'user123',
                role: 'user',
                is_active: true
            });

            // デモ店舗の作成
            await this.createDemoStores();
            
        } catch (error) {
            console.error('デモユーザー初期化エラー:', error);
        }
    }

    // デモユーザー作成
    async createDemoUser(userData) {
        try {
            // 全ユーザーを取得して重複チェック
            const allUsers = await fetch(`tables/users?limit=100`);
            const existingData = await allUsers.json();
            
            const existingUser = existingData.data?.find(u => 
                u.username === userData.username || u.id === userData.id
            );
            
            if (existingUser) {
                console.log(`デモユーザー既存: ${userData.username}`);
                return; // 既に存在する場合はスキップ
            }

            // 新規ユーザー作成
            const response = await fetch('tables/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: userData.id,
                    username: userData.username,
                    email: userData.email,
                    password_hash: await this.hashPassword(userData.password),
                    role: userData.role,
                    is_active: userData.is_active,
                    last_login: null
                })
            });

            if (response.ok) {
                console.log(`デモユーザー作成: ${userData.username}`);
            } else {
                const errorText = await response.text();
                console.error(`デモユーザー作成失敗 (${userData.username}):`, errorText);
            }
        } catch (error) {
            console.error(`デモユーザー作成エラー (${userData.username}):`, error);
        }
    }

    // デモ店舗作成
    async createDemoStores() {
        const demoStores = [
            {
                id: 'store-fashion-001',
                store_name: 'Fashion Boutique',
                description: '高品質なファッションアイテムを扱うブティック',
                fixed_prompt: 'high-end fashion photography, luxury brand style, elegant composition, professional lighting, premium quality, sophisticated aesthetic',
                brand_style: 'luxury_fashion',
                is_active: true,
                created_by: 'admin-001'
            },
            {
                id: 'store-lifestyle-001',
                store_name: 'Lifestyle Gallery',
                description: 'ライフスタイル商品とインテリアの専門店',
                fixed_prompt: 'lifestyle product photography, minimalist design, natural lighting, clean background, modern aesthetic, home decor style',
                brand_style: 'minimalist_lifestyle',
                is_active: true,
                created_by: 'admin-001'
            },
            {
                id: 'store-electronics-001',
                store_name: 'Tech Hub',
                description: '最新テクノロジー商品の販売',
                fixed_prompt: 'technology product photography, sleek design, futuristic style, high-tech aesthetic, modern composition, innovative look',
                brand_style: 'tech_modern',
                is_active: true,
                created_by: 'admin-001'
            }
        ];

        for (const store of demoStores) {
            try {
                // 全店舗を取得して重複チェック
                const allStores = await fetch(`tables/stores?limit=100`);
                const existingData = await allStores.json();
                
                const existingStore = existingData.data?.find(s => 
                    s.store_name === store.store_name || s.id === store.id
                );
                
                if (existingStore) {
                    console.log(`デモ店舗既存: ${store.store_name}`);
                    // 既存の場合でも権限設定を確認
                    await this.assignStorePermissions(store.id);
                    continue;
                }

                // 新規店舗作成
                const response = await fetch('tables/stores', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(store)
                });

                if (response.ok) {
                    console.log(`デモ店舗作成: ${store.store_name}`);
                } else {
                    const errorText = await response.text();
                    console.error(`デモ店舗作成失敗 (${store.store_name}):`, errorText);
                }
                
                // 権限設定
                await this.assignStorePermissions(store.id);
                
            } catch (error) {
                console.error(`デモ店舗作成エラー (${store.store_name}):`, error);
            }
        }
    }

    // 店舗権限の割り当て
    async assignStorePermissions(storeId) {
        const permissions = [
            { user_id: 'admin-001', store_id: storeId, permission_level: 'admin' },
            { user_id: 'manager-001', store_id: storeId, permission_level: 'write' },
            { user_id: 'user-001', store_id: storeId, permission_level: 'read' }
        ];

        for (const permission of permissions) {
            try {
                const permId = `perm-${permission.user_id}-${storeId}`;
                
                // 既存権限をチェック
                const existingPerms = await fetch(`tables/user_store_permissions?limit=100`);
                const existingData = await existingPerms.json();
                
                const existingPerm = existingData.data?.find(p => 
                    p.id === permId || (p.user_id === permission.user_id && p.store_id === storeId)
                );
                
                if (existingPerm) {
                    console.log(`権限既存: ${permission.user_id} -> ${storeId}`);
                    continue;
                }

                const response = await fetch('tables/user_store_permissions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        id: permId,
                        user_id: permission.user_id,
                        store_id: permission.store_id,
                        permission_level: permission.permission_level,
                        granted_by: 'admin-001',
                        granted_at: new Date().toISOString()
                    })
                });

                if (response.ok) {
                    console.log(`権限設定: ${permission.user_id} -> ${storeId} (${permission.permission_level})`);
                } else {
                    const errorText = await response.text();
                    console.error(`権限設定失敗: ${permission.user_id} -> ${storeId}:`, errorText);
                }
            } catch (error) {
                console.error('権限割り当てエラー:', error);
            }
        }
    }

    // パスワードハッシュ化（簡易版、実際の実装では強力なハッシュ化を使用）
    async hashPassword(password) {
        // 実際のプロダクションではbcryptなどを使用
        return btoa(password + 'ec_image_gen_salt');
    }

    // パスワード検証
    async verifyPassword(password, hash) {
        const hashedInput = await this.hashPassword(password);
        return hashedInput === hash;
    }

    // イベントリスナー設定
    setupEventListeners() {
        // ログインフォーム
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.login();
            });
        }

        // パスワード表示切り替え
        const togglePassword = document.getElementById('togglePassword');
        if (togglePassword) {
            togglePassword.addEventListener('click', () => {
                this.togglePasswordVisibility();
            });
        }
    }

    // パスワード表示切り替え
    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password');
        const toggleIcon = document.querySelector('#togglePassword i');
        
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleIcon.className = 'fas fa-eye-slash text-gray-400 hover:text-gray-600 cursor-pointer';
        } else {
            passwordInput.type = 'password';
            toggleIcon.className = 'fas fa-eye text-gray-400 hover:text-gray-600 cursor-pointer';
        }
    }

    // ログイン処理
    async login() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        if (!username || !password) {
            this.showNotification('ユーザー名とパスワードを入力してください', 'error');
            return;
        }

        this.setLoginLoading(true);

        try {
            // 全ユーザーを取得してローカルで検索
            const response = await fetch(`tables/users?limit=100`);
            const userData = await response.json();
            
            let user = null;
            if (userData.data && userData.data.length > 0) {
                // ユーザー名またはメールアドレスでマッチング
                user = userData.data.find(u => 
                    u.username === username || u.email === username
                );
            }

            if (!user) {
                // デバッグ情報
                console.log('検索したユーザー:', username);
                console.log('取得したユーザー一覧:', userData.data?.map(u => u.username));
                this.showNotification('ユーザーが見つかりません', 'error');
                return;
            }

            if (!user.is_active) {
                this.showNotification('アカウントが無効化されています', 'error');
                return;
            }

            // パスワード検証
            const isValidPassword = await this.verifyPassword(password, user.password_hash);
            console.log('パスワード検証:', {
                inputPassword: password,
                storedHash: user.password_hash,
                isValid: isValidPassword
            });
            if (!isValidPassword) {
                this.showNotification('パスワードが正しくありません', 'error');
                return;
            }

            // ログイン成功
            await this.onLoginSuccess(user);

        } catch (error) {
            console.error('ログインエラー:', error);
            this.showNotification('ログイン中にエラーが発生しました', 'error');
        } finally {
            this.setLoginLoading(false);
        }
    }

    // ログイン成功時の処理
    async onLoginSuccess(user) {
        // 最終ログイン日時を更新
        try {
            await fetch(`tables/users/${user.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...user,
                    last_login: new Date().toISOString()
                })
            });
        } catch (error) {
            console.error('ログイン日時更新エラー:', error);
        }

        // セッション情報を保存
        this.currentUser = user;
        sessionStorage.setItem('currentUser', JSON.stringify(user));

        // ユーザー権限を取得
        await this.loadUserPermissions(user.id);

        this.showNotification(`ようこそ、${user.username}さん！`, 'success');

        // メイン画面にリダイレクト
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    // ユーザー権限読み込み
    async loadUserPermissions(userId) {
        try {
            const response = await fetch(`tables/user_store_permissions?search=${userId}&limit=100`);
            const permissionData = await response.json();
            
            if (permissionData.data) {
                this.userPermissions = permissionData.data.filter(p => p.user_id === userId);
                sessionStorage.setItem('userPermissions', JSON.stringify(this.userPermissions));
            }
        } catch (error) {
            console.error('権限読み込みエラー:', error);
        }
    }

    // 既存セッションの確認
    checkExistingSession() {
        const savedUser = sessionStorage.getItem('currentUser');
        const savedPermissions = sessionStorage.getItem('userPermissions');
        
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
        }
        
        if (savedPermissions) {
            this.userPermissions = JSON.parse(savedPermissions);
        }

        // ログインページでログイン済みの場合はリダイレクト
        if (this.isLoggedIn() && window.location.pathname.includes('login.html')) {
            window.location.href = 'index.html';
        }

        // メインページでログインしていない場合はログインページへ
        if (!this.isLoggedIn() && !window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
        }
    }

    // ログイン状態確認
    isLoggedIn() {
        return this.currentUser !== null;
    }

    // ログアウト
    logout() {
        this.currentUser = null;
        this.userPermissions = [];
        sessionStorage.removeItem('currentUser');
        sessionStorage.removeItem('userPermissions');
        window.location.href = 'login.html';
    }

    // 店舗アクセス権限確認
    hasStoreAccess(storeId, requiredLevel = 'read') {
        const permission = this.userPermissions.find(p => p.store_id === storeId);
        if (!permission) return false;

        const levels = { 'read': 1, 'write': 2, 'admin': 3 };
        const userLevel = levels[permission.permission_level] || 0;
        const requiredLevelValue = levels[requiredLevel] || 0;

        return userLevel >= requiredLevelValue;
    }

    // アクセス可能な店舗一覧取得
    getAccessibleStores() {
        return this.userPermissions.map(p => p.store_id);
    }

    // ローディング状態設定
    setLoginLoading(isLoading) {
        const loginBtn = document.querySelector('#loginForm button[type="submit"]');
        const loginBtnText = document.getElementById('loginBtnText');
        const loginSpinner = document.getElementById('loginSpinner');

        if (isLoading) {
            loginBtn.disabled = true;
            loginBtnText.textContent = 'ログイン中...';
            loginSpinner.classList.remove('hidden');
        } else {
            loginBtn.disabled = false;
            loginBtnText.textContent = 'ログイン';
            loginSpinner.classList.add('hidden');
        }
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

        const container = document.getElementById('notifications') || document.body;
        container.appendChild(notification);

        // アニメーション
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
}

// 認証システム初期化
let authSystem;
document.addEventListener('DOMContentLoaded', () => {
    authSystem = new AuthSystem();
    window.authSystem = authSystem; // グローバルアクセス用
});

// グローバル関数
window.logout = () => {
    if (authSystem) {
        authSystem.logout();
    }
};