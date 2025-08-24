// テスト用スクリプト
// ブラウザのコンソールで実行して機能をテストできます

class TestRunner {
    constructor() {
        this.baseUrl = 'http://localhost:3000';
        this.testResults = [];
    }

    // テスト結果を記録
    logTest(name, success, details = '') {
        const result = {
            name,
            success,
            details,
            timestamp: new Date().toISOString()
        };
        this.testResults.push(result);
        
        const status = success ? '✅' : '❌';
        console.log(`${status} ${name}: ${details}`);
        return result;
    }

    // API接続テスト
    async testApiConnection() {
        try {
            const response = await fetch(`${this.baseUrl}/api/test`);
            const data = await response.json();
            
            if (data.status === 'ok') {
                return this.logTest('API接続テスト', true, `サーバー正常稼働 - ユーザー: ${data.data.users}, 店舗: ${data.data.stores}`);
            } else {
                return this.logTest('API接続テスト', false, 'サーバー応答異常');
            }
        } catch (error) {
            return this.logTest('API接続テスト', false, `接続エラー: ${error.message}`);
        }
    }

    // ユーザー取得テスト
    async testUserFetch() {
        try {
            const response = await fetch(`${this.baseUrl}/tables/users`);
            const data = await response.json();
            
            if (data.data && data.data.length > 0) {
                const adminUser = data.data.find(u => u.username === 'admin');
                if (adminUser) {
                    return this.logTest('ユーザー取得テスト', true, `ユーザー数: ${data.data.length}, adminユーザー存在`);
                } else {
                    return this.logTest('ユーザー取得テスト', false, 'adminユーザーが見つかりません');
                }
            } else {
                return this.logTest('ユーザー取得テスト', false, 'ユーザーデータが空です');
            }
        } catch (error) {
            return this.logTest('ユーザー取得テスト', false, `エラー: ${error.message}`);
        }
    }

    // 店舗取得テスト
    async testStoreFetch() {
        try {
            const response = await fetch(`${this.baseUrl}/tables/stores`);
            const data = await response.json();
            
            if (data.data && data.data.length > 0) {
                const fashionStore = data.data.find(s => s.store_name === 'Fashion Boutique');
                if (fashionStore) {
                    return this.logTest('店舗取得テスト', true, `店舗数: ${data.data.length}, Fashion Boutique存在`);
                } else {
                    return this.logTest('店舗取得テスト', false, 'Fashion Boutiqueが見つかりません');
                }
            } else {
                return this.logTest('店舗取得テスト', false, '店舗データが空です');
            }
        } catch (error) {
            return this.logTest('店舗取得テスト', false, `エラー: ${error.message}`);
        }
    }

    // 権限取得テスト
    async testPermissionFetch() {
        try {
            const response = await fetch(`${this.baseUrl}/tables/user_store_permissions`);
            const data = await response.json();
            
            if (data.data && data.data.length > 0) {
                const adminPermissions = data.data.filter(p => p.user_id === 'admin-001');
                if (adminPermissions.length > 0) {
                    return this.logTest('権限取得テスト', true, `権限数: ${data.data.length}, admin権限: ${adminPermissions.length}`);
                } else {
                    return this.logTest('権限取得テスト', false, 'admin権限が見つかりません');
                }
            } else {
                return this.logTest('権限取得テスト', false, '権限データが空です');
            }
        } catch (error) {
            return this.logTest('権限取得テスト', false, `エラー: ${error.message}`);
        }
    }

    // 画像生成テスト（モック）
    async testImageGeneration() {
        try {
            const testPrompt = 'test product photography, clean background, professional lighting';
            const response = await fetch(`${this.baseUrl}/api/generate-image`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    prompt: testPrompt,
                    aspect_ratio: '1:1',
                    quality: 'hd',
                    style: 'natural'
                })
            });
            
            const data = await response.json();
            
            if (data.success && data.images && data.images.length > 0) {
                return this.logTest('画像生成テスト', true, `生成成功: ${data.images.length}枚, 時間: ${data.generation_time.toFixed(1)}秒`);
            } else {
                return this.logTest('画像生成テスト', false, '画像生成に失敗しました');
            }
        } catch (error) {
            return this.logTest('画像生成テスト', false, `エラー: ${error.message}`);
        }
    }

    // 新規ユーザー作成テスト
    async testUserCreation() {
        try {
            const testUser = {
                username: 'testuser',
                email: 'test@example.com',
                password_hash: 'dGVzdDEyMzplbmNyeXB0ZWRfYXBpX2tleV9zYWx0', // test123
                role: 'user',
                is_active: true
            };
            
            const response = await fetch(`${this.baseUrl}/tables/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(testUser)
            });
            
            if (response.ok) {
                const createdUser = await response.json();
                return this.logTest('ユーザー作成テスト', true, `ユーザー作成成功: ${createdUser.username}`);
            } else {
                return this.logTest('ユーザー作成テスト', false, `作成失敗: ${response.status}`);
            }
        } catch (error) {
            return this.logTest('ユーザー作成テスト', false, `エラー: ${error.message}`);
        }
    }

    // 新規店舗作成テスト
    async testStoreCreation() {
        try {
            const testStore = {
                store_name: 'Test Store',
                description: 'テスト用店舗',
                fixed_prompt: 'test photography, simple background, clean design',
                brand_style: 'test_style',
                is_active: true,
                created_by: 'admin-001'
            };
            
            const response = await fetch(`${this.baseUrl}/tables/stores`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(testStore)
            });
            
            if (response.ok) {
                const createdStore = await response.json();
                return this.logTest('店舗作成テスト', true, `店舗作成成功: ${createdStore.store_name}`);
            } else {
                return this.logTest('店舗作成テスト', false, `作成失敗: ${response.status}`);
            }
        } catch (error) {
            return this.logTest('店舗作成テスト', false, `エラー: ${error.message}`);
        }
    }

    // 全テスト実行
    async runAllTests() {
        console.log('🧪 テスト開始...');
        console.log('=====================================');
        
        await this.testApiConnection();
        await this.testUserFetch();
        await this.testStoreFetch();
        await this.testPermissionFetch();
        await this.testUserCreation();
        await this.testStoreCreation();
        await this.testImageGeneration();
        
        console.log('=====================================');
        this.printSummary();
    }

    // テスト結果サマリー
    printSummary() {
        const total = this.testResults.length;
        const passed = this.testResults.filter(r => r.success).length;
        const failed = total - passed;
        
        console.log(`📊 テスト結果サマリー:`);
        console.log(`   総テスト数: ${total}`);
        console.log(`   成功: ${passed} ✅`);
        console.log(`   失敗: ${failed} ❌`);
        console.log(`   成功率: ${((passed / total) * 100).toFixed(1)}%`);
        
        if (failed > 0) {
            console.log('\n❌ 失敗したテスト:');
            this.testResults.filter(r => !r.success).forEach(r => {
                console.log(`   - ${r.name}: ${r.details}`);
            });
        }
        
        console.log('\n📝 詳細結果:');
        this.testResults.forEach(r => {
            const status = r.success ? '✅' : '❌';
            console.log(`   ${status} ${r.name} (${r.timestamp})`);
        });
    }
}

// グローバルに公開
window.TestRunner = TestRunner;

// 簡単なテスト実行関数
window.runQuickTest = async () => {
    const runner = new TestRunner();
    await runner.runAllTests();
};

// 個別テスト実行関数
window.testApi = async () => {
    const runner = new TestRunner();
    await runner.testApiConnection();
};

window.testUsers = async () => {
    const runner = new TestRunner();
    await runner.testUserFetch();
};

window.testStores = async () => {
    const runner = new TestRunner();
    await runner.testStoreFetch();
};

window.testImageGen = async () => {
    const runner = new TestRunner();
    await runner.testImageGeneration();
};

console.log('🧪 テストスクリプトが読み込まれました');
console.log('📝 使用可能な関数:');
console.log('   runQuickTest() - 全テスト実行');
console.log('   testApi() - API接続テスト');
console.log('   testUsers() - ユーザー取得テスト');
console.log('   testStores() - 店舗取得テスト');
console.log('   testImageGen() - 画像生成テスト'); 