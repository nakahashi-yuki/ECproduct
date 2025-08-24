// テスト用モックサーバー
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = 3000;

// ミドルウェア設定
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// テスト用データストレージ
let users = [
    {
        id: 'admin-001',
        username: 'admin',
        email: 'admin@example.com',
        password_hash: 'YWRtaW4xMjNlY19pbWFnZV9nZW5fc2FsdA==', // admin123
        role: 'admin',
        is_active: true,
        last_login: null
    },
    {
        id: 'manager-001',
        username: 'manager',
        email: 'manager@example.com',
        password_hash: 'bWFuYWdlcjEyM2VjX2ltYWdlX2dlbl9zYWx0', // manager123
        role: 'manager',
        is_active: true,
        last_login: null
    },
    {
        id: 'user-001',
        username: 'user',
        email: 'user@example.com',
        password_hash: 'dXNlcjEyM2VjX2ltYWdlX2dlbl9zYWx0', // user123
        role: 'user',
        is_active: true,
        last_login: null
    }
];

let stores = [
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

let permissions = [
    { id: 'perm-admin-001-store-fashion-001', user_id: 'admin-001', store_id: 'store-fashion-001', permission_level: 'admin', granted_by: 'admin-001', granted_at: new Date().toISOString() },
    { id: 'perm-manager-001-store-fashion-001', user_id: 'manager-001', store_id: 'store-fashion-001', permission_level: 'write', granted_by: 'admin-001', granted_at: new Date().toISOString() },
    { id: 'perm-user-001-store-fashion-001', user_id: 'user-001', store_id: 'store-fashion-001', permission_level: 'read', granted_by: 'admin-001', granted_at: new Date().toISOString() },
    { id: 'perm-admin-001-store-lifestyle-001', user_id: 'admin-001', store_id: 'store-lifestyle-001', permission_level: 'admin', granted_by: 'admin-001', granted_at: new Date().toISOString() },
    { id: 'perm-manager-001-store-lifestyle-001', user_id: 'manager-001', store_id: 'store-lifestyle-001', permission_level: 'write', granted_by: 'admin-001', granted_at: new Date().toISOString() },
    { id: 'perm-user-001-store-lifestyle-001', user_id: 'user-001', store_id: 'store-lifestyle-001', permission_level: 'read', granted_by: 'admin-001', granted_at: new Date().toISOString() },
    { id: 'perm-admin-001-store-electronics-001', user_id: 'admin-001', store_id: 'store-electronics-001', permission_level: 'admin', granted_by: 'admin-001', granted_at: new Date().toISOString() },
    { id: 'perm-manager-001-store-electronics-001', user_id: 'manager-001', store_id: 'store-electronics-001', permission_level: 'write', granted_by: 'admin-001', granted_at: new Date().toISOString() },
    { id: 'perm-user-001-store-electronics-001', user_id: 'user-001', store_id: 'store-electronics-001', permission_level: 'read', granted_by: 'admin-001', granted_at: new Date().toISOString() }
];

let imageHistory = [];
let downloadStats = [];

// ユーザー管理API
app.get('/tables/users', (req, res) => {
    const { limit = 100, search } = req.query;
    let filteredUsers = [...users];
    
    if (search) {
        filteredUsers = filteredUsers.filter(user => 
            user.username.includes(search) || 
            user.email.includes(search) ||
            user.role.includes(search)
        );
    }
    
    res.json({
        data: filteredUsers.slice(0, parseInt(limit)),
        total: filteredUsers.length
    });
});

app.post('/tables/users', (req, res) => {
    const newUser = {
        ...req.body,
        id: req.body.id || `user-${Date.now()}`,
        created_at: new Date().toISOString()
    };
    
    users.push(newUser);
    res.status(201).json(newUser);
});

app.put('/tables/users/:id', (req, res) => {
    const { id } = req.params;
    const userIndex = users.findIndex(u => u.id === id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    users[userIndex] = { ...users[userIndex], ...req.body };
    res.json(users[userIndex]);
});

app.delete('/tables/users/:id', (req, res) => {
    const { id } = req.params;
    const userIndex = users.findIndex(u => u.id === id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    users.splice(userIndex, 1);
    res.status(204).send();
});

// 店舗管理API
app.get('/tables/stores', (req, res) => {
    const { limit = 100, search } = req.query;
    let filteredStores = [...stores];
    
    if (search) {
        filteredStores = filteredStores.filter(store => 
            store.store_name.includes(search) || 
            store.description.includes(search)
        );
    }
    
    res.json({
        data: filteredStores.slice(0, parseInt(limit)),
        total: filteredStores.length
    });
});

app.post('/tables/stores', (req, res) => {
    const newStore = {
        ...req.body,
        id: req.body.id || `store-${Date.now()}`,
        created_at: new Date().toISOString()
    };
    
    stores.push(newStore);
    res.status(201).json(newStore);
});

app.put('/tables/stores/:id', (req, res) => {
    const { id } = req.params;
    const storeIndex = stores.findIndex(s => s.id === id);
    
    if (storeIndex === -1) {
        return res.status(404).json({ error: 'Store not found' });
    }
    
    stores[storeIndex] = { ...stores[storeIndex], ...req.body };
    res.json(stores[storeIndex]);
});

app.delete('/tables/stores/:id', (req, res) => {
    const { id } = req.params;
    const storeIndex = stores.findIndex(s => s.id === id);
    
    if (storeIndex === -1) {
        return res.status(404).json({ error: 'Store not found' });
    }
    
    stores.splice(storeIndex, 1);
    res.status(204).send();
});

// 権限管理API
app.get('/tables/user_store_permissions', (req, res) => {
    const { limit = 100, search } = req.query;
    let filteredPermissions = [...permissions];
    
    if (search) {
        filteredPermissions = filteredPermissions.filter(perm => 
            perm.user_id.includes(search) || 
            perm.store_id.includes(search)
        );
    }
    
    res.json({
        data: filteredPermissions.slice(0, parseInt(limit)),
        total: filteredPermissions.length
    });
});

app.post('/tables/user_store_permissions', (req, res) => {
    const newPermission = {
        ...req.body,
        id: req.body.id || `perm-${Date.now()}`,
        granted_at: new Date().toISOString()
    };
    
    permissions.push(newPermission);
    res.status(201).json(newPermission);
});

app.delete('/tables/user_store_permissions/:id', (req, res) => {
    const { id } = req.params;
    const permIndex = permissions.findIndex(p => p.id === id);
    
    if (permIndex === -1) {
        return res.status(404).json({ error: 'Permission not found' });
    }
    
    permissions.splice(permIndex, 1);
    res.status(204).send();
});

// 画像生成履歴API
app.get('/tables/image_history', (req, res) => {
    const { limit = 100, user_id, store_id } = req.query;
    let filteredHistory = [...imageHistory];
    
    if (user_id) {
        filteredHistory = filteredHistory.filter(h => h.user_id === user_id);
    }
    
    if (store_id) {
        filteredHistory = filteredHistory.filter(h => h.store_id === store_id);
    }
    
    res.json({
        data: filteredHistory.slice(0, parseInt(limit)),
        total: filteredHistory.length
    });
});

app.post('/tables/image_history', (req, res) => {
    const newHistory = {
        ...req.body,
        id: `history-${Date.now()}`,
        created_at: new Date().toISOString()
    };
    
    imageHistory.push(newHistory);
    res.status(201).json(newHistory);
});

// ダウンロード統計API
app.get('/tables/download_stats', (req, res) => {
    const { limit = 100, user_id, store_id } = req.query;
    let filteredStats = [...downloadStats];
    
    if (user_id) {
        filteredStats = filteredStats.filter(s => s.user_id === user_id);
    }
    
    if (store_id) {
        filteredStats = filteredStats.filter(s => s.store_id === store_id);
    }
    
    res.json({
        data: filteredStats.slice(0, parseInt(limit)),
        total: filteredStats.length
    });
});

app.post('/tables/download_stats', (req, res) => {
    const newStat = {
        ...req.body,
        id: `download-${Date.now()}`,
        timestamp: new Date().toISOString()
    };
    
    downloadStats.push(newStat);
    res.status(201).json(newStat);
});

// AIMLAPI画像生成
app.post('/api/generate-image-aimlapi', async (req, res) => {
    const { prompt, model, size, quality, count, apiKey } = req.body;
    
    if (!apiKey) {
        return res.status(400).json({ error: 'API key is required' });
    }
    
    try {
        // AIMLAPI呼び出し
        const response = await fetch('https://api.aimlapi.com/images/generations', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt: prompt,
                model: model || 'dall-e-3',
                size: size || '1024x1024',
                quality: quality || 'hd',
                n: parseInt(count) || 1
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `API Error: ${response.status}`);
        }
        
        const data = await response.json();
        
        // レスポンスを変換
        const generatedImages = data.data.map((item, index) => ({
            id: `aiml-${Date.now()}-${index}`,
            url: item.url,
            prompt: prompt,
            model: model,
            size: size,
            quality: quality,
            generated_at: new Date().toISOString()
        }));
        
        res.json({
            success: true,
            images: generatedImages,
            prompt_used: prompt,
            generation_time: Math.random() * 10 + 5 // 5-15秒のランダム時間
        });
        
    } catch (error) {
        console.error('AIMLAPI Error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Image generation failed'
        });
    }
});

// モック画像生成API（テスト用）
app.post('/api/generate-image', (req, res) => {
    const { prompt, aspect_ratio, quality, style } = req.body;
    
    // シミュレーション用の遅延
    setTimeout(() => {
        // モック画像URL（実際の画像生成APIの代わり）
        const mockImageUrls = [
            'https://picsum.photos/512/512?random=1',
            'https://picsum.photos/512/512?random=2',
            'https://picsum.photos/512/512?random=3',
            'https://picsum.photos/512/512?random=4',
            'https://picsum.photos/512/512?random=5'
        ];
        
        const generatedImages = mockImageUrls.map((url, index) => ({
            id: `img-${Date.now()}-${index}`,
            url: url,
            prompt: prompt,
            aspect_ratio: aspect_ratio,
            quality: quality,
            style: style,
            generated_at: new Date().toISOString()
        }));
        
        res.json({
            success: true,
            images: generatedImages,
            prompt_used: prompt,
            generation_time: Math.random() * 5 + 2 // 2-7秒のランダム時間
        });
    }, 2000 + Math.random() * 3000); // 2-5秒のランダム遅延
});

// テスト用エンドポイント
app.get('/api/test', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Test server is running',
        timestamp: new Date().toISOString(),
        data: {
            users: users.length,
            stores: stores.length,
            permissions: permissions.length,
            imageHistory: imageHistory.length,
            downloadStats: downloadStats.length
        }
    });
});

// データリセットエンドポイント（テスト用）
app.post('/api/reset-test-data', (req, res) => {
    // テストデータを初期状態にリセット
    users = users.filter(u => ['admin-001', 'manager-001', 'user-001'].includes(u.id));
    stores = stores.filter(s => ['store-fashion-001', 'store-lifestyle-001', 'store-electronics-001'].includes(s.id));
    permissions = permissions.filter(p => p.id.startsWith('perm-admin-001') || p.id.startsWith('perm-manager-001') || p.id.startsWith('perm-user-001'));
    imageHistory = [];
    downloadStats = [];
    
    res.json({
        message: 'Test data reset successfully',
        timestamp: new Date().toISOString()
    });
});

// メインページ
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// サーバー起動
app.listen(PORT, () => {
    console.log(`🚀 Test server running at http://localhost:${PORT}`);
    console.log(`📊 Test API endpoint: http://localhost:${PORT}/api/test`);
    console.log(`🔄 Reset test data: POST http://localhost:${PORT}/api/reset-test-data`);
    console.log(`\n📝 Available test accounts:`);
    console.log(`   Admin: admin / admin123`);
    console.log(`   Manager: manager / manager123`);
    console.log(`   User: user / user123`);
}); 