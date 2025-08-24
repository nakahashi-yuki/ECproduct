// EC商品画像生成システム - メインJavaScript
class ImageGenerationSystem {
    constructor() {
        this.fixedPrompt = '';
        this.generationHistory = [];
        this.copyrightDatabase = null;
        this.databaseLastUpdated = null;
        this.currentStore = null;
        this.accessibleStores = [];
        this.currentBatch = null;
        this.promptHistory = [];
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.setupEventListeners();
        this.setupRadioButtons();
        this.setupGenerateCountButtons();
        this.updateFixedPromptDisplay();
        this.setupInputUpdates();
        this.loadCopyrightDatabase();
        
        // 統計追跡機能初期化
        this.initializeStatisticsTracking();
        
        // 認証チェック（DOMContentLoaded後に実行）
        this.checkAuthenticationStatus();
    }

    // 統計追跡機能初期化
    initializeStatisticsTracking() {
        this.downloadTracker = new DownloadTracker();
        this.activityTracker = new ActivityTracker();
    }

    // 認証状態チェック
    checkAuthenticationStatus() {
        // セッションストレージから直接チェック
        const savedUser = sessionStorage.getItem('currentUser');
        
        if (!savedUser) {
            // 未ログインの場合はログインページへ
            window.location.href = 'login.html';
            return;
        }

        try {
            const user = JSON.parse(savedUser);
            console.log('認証済みユーザー:', user.username);
            
            // ユーザー情報と店舗情報の読み込み
            this.updateUserInfo();
            this.loadAccessibleStores();
        } catch (error) {
            console.error('ユーザー情報パースエラー:', error);
            window.location.href = 'login.html';
        }
    }

    // ローカルストレージから設定を読み込み
    loadFromStorage() {
        const savedPrompt = localStorage.getItem('fixedPrompt');
        const savedHistory = localStorage.getItem('generationHistory');
        const savedPromptHistory = localStorage.getItem('promptHistory');
        
        if (savedPrompt) {
            this.fixedPrompt = savedPrompt;
        }
        
        if (savedHistory) {
            try {
                this.generationHistory = JSON.parse(savedHistory);
            } catch (e) {
                console.error('履歴の読み込みに失敗:', e);
                this.generationHistory = [];
            }
        }

        if (savedPromptHistory) {
            try {
                this.promptHistory = JSON.parse(savedPromptHistory);
            } catch (e) {
                console.error('プロンプト履歴の読み込みに失敗:', e);
                this.promptHistory = [];
            }
        }
    }

    // ローカルストレージに設定を保存
    saveToStorage() {
        localStorage.setItem('fixedPrompt', this.fixedPrompt);
        localStorage.setItem('generationHistory', JSON.stringify(this.generationHistory));
        localStorage.setItem('promptHistory', JSON.stringify(this.promptHistory));
    }

    // イベントリスナーの設定
    setupEventListeners() {
        // 固定プロンプト編集関連
        document.getElementById('editFixedPromptBtn').addEventListener('click', () => {
            this.openFixedPromptModal();
        });

        document.getElementById('saveFixedPromptBtn').addEventListener('click', () => {
            this.saveFixedPrompt();
        });

        document.getElementById('cancelFixedPromptBtn').addEventListener('click', () => {
            this.closeFixedPromptModal();
        });

        // 履歴関連
        document.getElementById('historyBtn').addEventListener('click', () => {
            this.openHistoryModal();
        });

        document.getElementById('closeHistoryBtn').addEventListener('click', () => {
            this.closeHistoryModal();
        });

        // 履歴クリアボタン
        if (document.getElementById('clearHistoryBtn')) {
            document.getElementById('clearHistoryBtn').addEventListener('click', () => {
                this.clearHistory();
            });
        }

        // 履歴モーダルのオーバーレイクリック
        if (document.getElementById('historyModalOverlay')) {
            document.getElementById('historyModalOverlay').addEventListener('click', () => {
                this.closeHistoryModal();
            });
        }

        // 著作権チェック関連（動的ボタン用）
        document.addEventListener('click', (e) => {
            if (e.target.id === 'recheckBtn') {
                this.recheckCopyright();
            }
        });

        // 法的ガイドライン関連
        document.getElementById('legalGuideBtn').addEventListener('click', () => {
            this.openLegalGuideModal();
        });

        document.getElementById('closeLegalGuideBtn').addEventListener('click', () => {
            this.closeLegalGuideModal();
        });

        // 創作性ヘルプ関連
        document.getElementById('creativityHelpBtn').addEventListener('click', () => {
            this.openCreativityHelpModal();
        });

        document.getElementById('closeCreativityHelpBtn').addEventListener('click', () => {
            this.closeCreativityHelpModal();
        });

        // ログアウト
        document.getElementById('logoutBtn').addEventListener('click', () => {
            authSystem.logout();
        });

        // 管理画面
        document.getElementById('adminBtn').addEventListener('click', () => {
            window.location.href = 'admin.html';
        });

        // 追加プロンプト関連
        document.getElementById('addPromptBtn').addEventListener('click', () => {
            this.addPromptField();
        });

        // 履歴保存・表示関連
        document.addEventListener('click', (e) => {
            if (e.target.id === 'saveHistoryBtn') {
                this.saveToHistory();
            } else if (e.target.id === 'viewHistoryBtn') {
                this.openHistoryModal();
            } else if (e.target.classList.contains('remove-prompt-btn')) {
                this.removePromptField(e.target.dataset.index);
            }
        });

        // 店舗選択
        document.getElementById('storeSelector').addEventListener('change', (e) => {
            this.selectStore(e.target.value);
        });

        // 追加プロンプト・ダウンロード関連
        document.addEventListener('click', (e) => {
            if (e.target.id === 'refineBtn') {
                this.refineGeneration();
            } else if (e.target.id === 'downloadAllBtn') {
                this.downloadAllImages();
            } else if (e.target.id === 'generateProductInfoBtn') {
                this.generateProductInformation();
            }
        });

        // 画像生成フォーム
        document.getElementById('imageGenerationForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.generateImage();
        });

        // モーダル外クリックで閉じる
        document.getElementById('fixedPromptModal').addEventListener('click', (e) => {
            if (e.target.id === 'fixedPromptModal') {
                this.closeFixedPromptModal();
            }
        });

        document.getElementById('historyModal').addEventListener('click', (e) => {
            if (e.target.id === 'historyModal') {
                this.closeHistoryModal();
            }
        });

        document.getElementById('legalGuideModal').addEventListener('click', (e) => {
            if (e.target.id === 'legalGuideModal') {
                this.closeLegalGuideModal();
            }
        });

        document.getElementById('creativityHelpModal').addEventListener('click', (e) => {
            if (e.target.id === 'creativityHelpModal') {
                this.closeCreativityHelpModal();
            }
        });
    }

    // ラジオボタンの視覚的フィードバック設定
    setupRadioButtons() {
        const radioButtons = document.querySelectorAll('input[name="aspectRatio"]');
        radioButtons.forEach(radio => {
            radio.addEventListener('change', () => {
                // 全てのラベルからselectedクラスを削除
                document.querySelectorAll('label:has(input[name="aspectRatio"])').forEach(label => {
                    label.classList.remove('bg-indigo-50', 'border-indigo-500', 'text-indigo-700');
                    label.classList.add('border-gray-300');
                });
                
                // 選択されたラベルにselectedクラスを追加
                if (radio.checked) {
                    const label = radio.closest('label');
                    label.classList.add('bg-indigo-50', 'border-indigo-500', 'text-indigo-700');
                    label.classList.remove('border-gray-300');
                }
                
                this.updateCombinedPromptPreview();
            });
        });

        // 初期選択状態を設定
        const selectedRadio = document.querySelector('input[name="aspectRatio"]:checked');
        if (selectedRadio) {
            selectedRadio.dispatchEvent(new Event('change'));
        }
    }

    // 入力フィールドの更新監視
    setupInputUpdates() {
        const inputs = ['productTheme', 'imageDetails', 'productCategory'];
        inputs.forEach(inputId => {
            const element = document.getElementById(inputId);
            element.addEventListener('input', () => {
                this.updateCombinedPromptPreview();
            });
        });
    }

    // 結合プロンプトのプレビューを更新
    updateCombinedPromptPreview() {
        const theme = document.getElementById('productTheme').value.trim();
        const details = document.getElementById('imageDetails').value.trim();
        const category = document.getElementById('productCategory').value;
        const aspectRatio = document.querySelector('input[name="aspectRatio"]:checked').value;

        let combinedPrompt = '';

        if (theme || details) {
            // カテゴリー固有のプレフィックス
            const categoryPrompts = {
                'fashion': 'fashion product, ',
                'accessories': 'accessory product, ',
                'home': 'home decor product, ',
                'beauty': 'beauty product, ',
                'electronics': 'electronic device, ',
                'lifestyle': 'lifestyle product, '
            };

            combinedPrompt = categoryPrompts[category] || '';
            
            if (theme) {
                combinedPrompt += `${theme}, `;
            }
            
            if (details) {
                combinedPrompt += `${details}, `;
            }

            // 追加プロンプトを取得
            const additionalPrompts = this.getAdditionalPrompts();
            if (additionalPrompts.length > 0) {
                combinedPrompt += additionalPrompts.join(', ') + ', ';
            }
            
            if (this.fixedPrompt) {
                combinedPrompt += this.fixedPrompt;
            }
            
            combinedPrompt += `, aspect ratio ${aspectRatio}`;
        } else {
            combinedPrompt = '商品テーマとイメージ詳細を入力すると、固定プロンプトと結合されたプロンプトがここに表示されます。';
        }

        document.getElementById('combinedPromptPreview').textContent = combinedPrompt;
    }

    // 固定プロンプトモーダルを開く
    openFixedPromptModal() {
        document.getElementById('fixedPromptInput').value = this.fixedPrompt;
        document.getElementById('fixedPromptModal').classList.remove('hidden');
        document.getElementById('fixedPromptInput').focus();
    }

    // 固定プロンプトモーダルを閉じる
    closeFixedPromptModal() {
        document.getElementById('fixedPromptModal').classList.add('hidden');
    }

    // 固定プロンプトを保存
    saveFixedPrompt() {
        const newPrompt = document.getElementById('fixedPromptInput').value.trim();
        this.fixedPrompt = newPrompt;
        this.saveToStorage();
        this.updateFixedPromptDisplay();
        this.updateCombinedPromptPreview();
        this.closeFixedPromptModal();
        
        this.showNotification('固定プロンプトを保存しました', 'success');
    }

    // 追加プロンプトフィールドを追加
    addPromptField() {
        const container = document.getElementById('additionalPrompts');
        const index = container.children.length;
        
        const promptDiv = document.createElement('div');
        promptDiv.className = 'flex items-center space-x-2';
        promptDiv.innerHTML = `
            <input type="text" class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" 
                   placeholder="追加の詳細や要求を入力（例：背景を白に、照明を柔らかく）"
                   data-additional-prompt="${index}"
                   oninput="window.imageSystem.updateCombinedPromptPreview()">
            <button type="button" class="remove-prompt-btn px-2 py-2 text-red-600 hover:text-red-800" data-index="${index}">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        container.appendChild(promptDiv);
    }

    // 追加プロンプトフィールドを削除
    removePromptField(index) {
        const container = document.getElementById('additionalPrompts');
        const field = container.children[index];
        if (field) {
            field.remove();
            this.updateCombinedPromptPreview();
        }
    }

    // すべての追加プロンプトを取得
    getAdditionalPrompts() {
        const prompts = [];
        const inputs = document.querySelectorAll('[data-additional-prompt]');
        inputs.forEach(input => {
            const value = input.value.trim();
            if (value) {
                prompts.push(value);
            }
        });
        return prompts;
    }

    // 履歴に保存
    saveToHistory() {
        const currentResult = this.currentBatch;
        if (!currentResult || !currentResult.images || currentResult.images.length === 0) {
            this.showNotification('保存する画像がありません', 'error');
            return;
        }

        const historyItem = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            theme: document.getElementById('productTheme').value.trim(),
            details: document.getElementById('imageDetails').value.trim(),
            category: document.getElementById('productCategory').value,
            additionalPrompts: this.getAdditionalPrompts(),
            fixedPrompt: this.fixedPrompt,
            combinedPrompt: document.getElementById('combinedPromptPreview').textContent,
            aspectRatio: document.querySelector('input[name="aspectRatio"]:checked').value,
            imageCount: currentResult.images.length,
            images: currentResult.images.map(img => ({
                dataUrl: img.dataUrl,
                filename: img.filename
            })),
            copyrightCheck: currentResult.copyrightCheck || null,
            store: this.currentStore?.name || 'Unknown'
        };

        this.promptHistory.unshift(historyItem);
        
        // 履歴の上限を設定（例：50件）
        if (this.promptHistory.length > 50) {
            this.promptHistory = this.promptHistory.slice(0, 50);
        }

        this.saveToStorage();
        this.showNotification('履歴に保存しました', 'success');
    }

    // 固定プロンプトの表示を更新
    updateFixedPromptDisplay() {
        const display = document.getElementById('fixedPromptDisplay');
        if (this.fixedPrompt) {
            display.textContent = this.fixedPrompt;
            display.classList.remove('text-gray-400');
            display.classList.add('text-gray-700');
        } else {
            display.textContent = '現在固定プロンプトが設定されていません。編集ボタンから設定してください。';
            display.classList.remove('text-gray-700');
            display.classList.add('text-gray-400');
        }
    }

    // 履歴モーダルを開く
    openHistoryModal() {
        this.renderHistoryList();
        document.getElementById('historyModal').classList.remove('hidden');
    }

    // 履歴モーダルを閉じる
    closeHistoryModal() {
        document.getElementById('historyModal').classList.add('hidden');
    }

    // 履歴リストをレンダリング
    renderHistoryList() {
        const container = document.getElementById('historyContainer');
        const noHistoryMessage = document.getElementById('noHistoryMessage');
        
        if (this.promptHistory.length === 0) {
            container.innerHTML = '';
            noHistoryMessage.style.display = 'block';
            return;
        }

        noHistoryMessage.style.display = 'none';
        container.innerHTML = this.promptHistory.map(item => {
            const additionalPromptsHtml = item.additionalPrompts && item.additionalPrompts.length > 0 
                ? `<div class="text-xs text-blue-600 mb-2">
                     <strong>追加プロンプト:</strong> ${item.additionalPrompts.map(p => this.escapeHtml(p)).join(', ')}
                   </div>` 
                : '';

            const imagesHtml = item.images.map((img, index) => `
                <div class="relative group">
                    <img src="${img.dataUrl}" alt="生成画像 ${index + 1}" 
                         class="w-full h-32 object-cover rounded border">
                    <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 rounded flex items-center justify-center">
                        <button onclick="window.imageSystem.downloadHistoryImage('${img.dataUrl}', '${img.filename}')" 
                                class="opacity-0 group-hover:opacity-100 bg-white text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-100 transition-all">
                            <i class="fas fa-download mr-1"></i>ダウンロード
                        </button>
                    </div>
                </div>
            `).join('');

            return `
                <div class="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div class="flex justify-between items-start mb-3">
                        <div class="flex-1">
                            <h4 class="font-medium text-gray-900">${this.escapeHtml(item.theme)}</h4>
                            <p class="text-sm text-gray-500">${new Date(item.timestamp).toLocaleString('ja-JP')}</p>
                            <span class="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded mt-1">${item.category}</span>
                            <span class="inline-block px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded mt-1 ml-2">${item.store}</span>
                        </div>
                        <div class="flex items-center space-x-2">
                            <span class="text-xs text-gray-500">${item.imageCount}枚</span>
                            <button onclick="window.imageSystem.deleteHistoryItem(${item.id})" 
                                    class="text-red-500 hover:text-red-700 text-sm">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <p class="text-sm text-gray-700 mb-2">${this.escapeHtml(item.details)}</p>
                        ${additionalPromptsHtml}
                    </div>

                    <div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                        ${imagesHtml}
                    </div>

                    <div class="text-xs text-gray-500 bg-gray-50 p-3 rounded">
                        <div class="mb-1"><strong>結合プロンプト:</strong></div>
                        <div class="break-words">${this.escapeHtml(item.combinedPrompt)}</div>
                    </div>

                    ${item.copyrightCheck ? `
                        <div class="mt-2 text-xs ${item.copyrightCheck.isCompliant ? 'text-green-600' : 'text-red-600'}">
                            <i class="fas fa-${item.copyrightCheck.isCompliant ? 'check-circle' : 'exclamation-triangle'} mr-1"></i>
                            ${item.copyrightCheck.isCompliant ? '著作権チェック: 適法' : '著作権チェック: 要注意'}
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    // 履歴から画像をダウンロード
    downloadHistoryImage(dataUrl, filename) {
        const link = document.createElement('a');
        link.download = filename;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // ダウンロード統計を記録
        if (this.downloadTracker) {
            this.downloadTracker.recordDownload({
                userId: window.authSystem?.currentUser?.id || 'unknown',
                storeId: this.currentStore?.id || 'unknown',
                filename: filename,
                type: 'history_image',
                source: 'history_modal'
            });
        }
    }

    // 履歴アイテムを削除
    deleteHistoryItem(itemId) {
        if (confirm('この履歴を削除しますか？')) {
            this.promptHistory = this.promptHistory.filter(item => item.id !== itemId);
            this.saveToStorage();
            this.renderHistoryList();
            this.showNotification('履歴を削除しました', 'success');
        }
    }

    // 履歴をクリア
    clearHistory() {
        if (confirm('すべての履歴を削除しますか？この操作は元に戻せません。')) {
            this.promptHistory = [];
            this.saveToStorage();
            this.renderHistoryList();
            this.showNotification('履歴をクリアしました', 'success');
        }
    }

    // 画像生成実行
    async generateImage() {
        const theme = document.getElementById('productTheme').value.trim();
        const details = document.getElementById('imageDetails').value.trim();
        const category = document.getElementById('productCategory').value;
        const aspectRatio = document.querySelector('input[name="aspectRatio"]:checked').value;
        const generateCount = parseInt(document.querySelector('input[name="generateCount"]:checked').value);

        if (!theme || !details) {
            this.showNotification('商品テーマとイメージ詳細を入力してください', 'error');
            return;
        }

        if (!this.currentStore) {
            this.showNotification('店舗を選択してください', 'error');
            return;
        }

        // UI状態の更新
        this.setGeneratingState(true, generateCount);

        try {
            // プロンプトの結合
            const categoryPrompts = {
                'fashion': 'fashion product, ',
                'accessories': 'accessory product, ',
                'home': 'home decor product, ',
                'beauty': 'beauty product, ',
                'electronics': 'electronic device, ',
                'lifestyle': 'lifestyle product, '
            };

            // 追加プロンプトを取得
            const additionalPrompts = this.getAdditionalPrompts();
            const additionalPromptsText = additionalPrompts.length > 0 ? additionalPrompts.join(', ') + ', ' : '';
            
            const combinedPrompt = `${categoryPrompts[category]}${theme}, ${details}, ${additionalPromptsText}${this.fixedPrompt}`;

            // バッチ情報
            const batchId = `batch-${Date.now()}`;
            const batchInfo = {
                batch_id: batchId,
                user_id: window.authSystem?.currentUser?.id || 'unknown',
                store_id: this.currentStore.id,
                theme,
                details,
                category,
                aspectRatio,
                usedPrompt: combinedPrompt,
                createdAt: new Date().toISOString()
            };

            // プロンプト履歴に記録
            this.promptHistory.push({
                timestamp: new Date().toISOString(),
                type: 'initial',
                prompt: combinedPrompt,
                theme,
                details
            });

            // 画像生成実行（API設定に応じて切り替え）
            await this.executeImageGeneration(combinedPrompt, aspectRatio, generateCount, batchInfo);

        } catch (error) {
            console.error('画像生成エラー:', error);
            this.showNotification('画像生成中にエラーが発生しました', 'error');
        } finally {
            this.setGeneratingState(false);
        }
    }

    // 画像生成実行（API設定に応じて切り替え）
    async executeImageGeneration(prompt, aspectRatio, generateCount, batchInfo) {
        // API設定を確認
        const apiSettings = this.getApiSettings();
        
        if (apiSettings.aimlapi?.enabled && apiSettings.aimlapi?.apiKey) {
            // AIMLAPI使用
            return await this.generateWithAIMLAPI(prompt, aspectRatio, generateCount, batchInfo);
        } else if (apiSettings.openai?.enabled && apiSettings.openai?.apiKey) {
            // OpenAI API使用
            return await this.generateWithOpenAI(prompt, aspectRatio, generateCount, batchInfo);
        } else {
            // デモ用Canvas生成
            return await this.simulateImageGeneration(prompt, aspectRatio, generateCount, batchInfo);
        }
    }

    // AIMLAPI での画像生成
    async generateWithAIMLAPI(prompt, aspectRatio, generateCount, batchInfo) {
        const apiSettings = this.getApiSettings();
        const generatedImages = [];

        try {
            // AIMLAPI 一括生成呼び出し
            const sizeMapping = {
                '1:1': '1024x1024',
                '16:9': '1792x1024',
                '9:16': '1024x1792'
            };

            const response = await fetch('/api/generate-image-aimlapi', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    prompt: prompt,
                    model: apiSettings.aimlapi.model,
                    size: sizeMapping[aspectRatio] || '1024x1024',
                    quality: apiSettings.aimlapi.quality,
                    count: generateCount,
                    apiKey: this.decryptApiKey(apiSettings.aimlapi.apiKey)
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'AIMLAPI generation failed');
            }

            const data = await response.json();
            
            if (data.success && data.images) {
                for (let i = 0; i < data.images.length; i++) {
                    const imageData = data.images[i];
                    generatedImages.push(imageData.url);
                    
                    // 進捗更新
                    this.updateGenerationProgress(i + 1, generateCount, -1);
                    
                    // 各画像の表示
                    this.displayGeneratedImage(imageData.url, i + 1, batchInfo);
                }
            } else {
                throw new Error('No images generated');
            }

        } catch (error) {
            console.error('AIMLAPI画像生成エラー:', error);
            this.showNotification(`AIMLAPI画像生成エラー: ${error.message}`, 'error');
            
            // フォールバックとしてCanvas画像を生成
            for (let i = 0; i < generateCount; i++) {
                const fallbackUrl = await this.generateCanvasImage(batchInfo.theme, i + 1, aspectRatio);
                generatedImages.push(fallbackUrl);
                this.displayGeneratedImage(fallbackUrl, i + 1, batchInfo);
            }
        }

        return generatedImages;
    }

    // OpenAI DALL-E 3での画像生成
    async generateWithOpenAI(prompt, aspectRatio, generateCount, batchInfo) {
        const apiSettings = this.getApiSettings();
        const generatedImages = [];

        try {
            for (let i = 0; i < generateCount; i++) {
                const imageIndex = i + 1;
                
                // 進捗更新
                this.updateGenerationProgress(i, generateCount, imageIndex);
                
                try {
                    // OpenAI API呼び出し
                    const imageUrl = await this.callOpenAIAPI(prompt, aspectRatio, apiSettings.openai);
                    generatedImages.push(imageUrl);
                    
                } catch (error) {
                    console.error(`画像${imageIndex}生成エラー:`, error);
                    // エラー時はフォールバック画像を生成
                    const fallbackUrl = await this.generateCanvasImage(batchInfo.theme, imageIndex, aspectRatio);
                    generatedImages.push(fallbackUrl);
                }
                
                // 進捗更新
                this.updateGenerationProgress(i + 1, generateCount, -1);
                
                // API制限を考慮した間隔
                if (i < generateCount - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }

            // 生成完了処理
            this.handleGenerationComplete(generatedImages, batchInfo, prompt);
            
        } catch (error) {
            console.error('OpenAI画像生成エラー:', error);
            this.showNotification('AI画像生成中にエラーが発生しました', 'error');
            throw error;
        }
    }

    // OpenAI API呼び出し
    async callOpenAIAPI(prompt, aspectRatio, settings) {
        const sizeMap = {
            '1:1': '1024x1024',
            '4:3': '1024x1024', // DALL-E 3は正方形のみなので調整
            '3:4': '1024x1024',
            '16:9': '1792x1024',
            '9:16': '1024x1792'
        };

        const response = await fetch('https://api.openai.com/v1/images/generations', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${settings.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: settings.model || 'dall-e-3',
                prompt: prompt,
                n: 1,
                size: sizeMap[aspectRatio] || '1024x1024',
                quality: settings.quality || 'hd',
                style: settings.style || 'natural'
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`OpenAI API Error: ${response.status} - ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.data || data.data.length === 0) {
            throw new Error('OpenAI APIから画像URLを取得できませんでした');
        }

        // 画像URLをダウンロード可能な形式に変換
        return await this.convertUrlToDataUrl(data.data[0].url);
    }

    // URL画像をDataURLに変換（ダウンロード用）
    async convertUrlToDataUrl(imageUrl) {
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            
            return new Promise((resolve, reject) => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const img = new Image();
                
                img.crossOrigin = 'anonymous';
                img.onload = () => {
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    resolve(canvas.toDataURL('image/png'));
                };
                img.onerror = reject;
                img.src = URL.createObjectURL(blob);
            });
        } catch (error) {
            console.error('画像URL変換エラー:', error);
            throw error;
        }
    }

    // 生成完了処理の共通化
    handleGenerationComplete(generatedImages, batchInfo, prompt) {
        // 履歴に保存
        const historyItems = generatedImages.map((url, index) => ({
            ...batchInfo,
            id: `${batchInfo.batch_id}-${index + 1}`,
            imageUrl: url,
            imageIndex: index + 1
        }));
        
        this.generationHistory.push(...historyItems);
        this.saveToStorage();
        
        // currentBatchを設定（履歴保存用）
        this.currentBatch = {
            images: generatedImages.map((url, index) => ({
                dataUrl: url,
                filename: `${batchInfo.theme}_${index + 1}.png`
            })),
            copyrightCheck: null
        };
        
        this.displayGeneratedImages(generatedImages, prompt);
        this.showNotification(`${generatedImages.length}枚の画像生成が完了しました`, 'success');
    }

    // API設定取得
    getApiSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('apiSettings') || '{}');
            
            // APIキーが暗号化されている場合は復号化
            if (settings.openai?.apiKey) {
                settings.openai.apiKey = this.decryptApiKey(settings.openai.apiKey);
            }
            if (settings.aimlapi?.apiKey) {
                settings.aimlapi.apiKey = this.decryptApiKey(settings.aimlapi.apiKey);
            }
            
            return settings;
        } catch (error) {
            console.error('API設定取得エラー:', error);
            return {};
        }
    }

    // APIキー復号化（管理者側と同じロジック）
    decryptApiKey(encryptedKey) {
        try {
            const decoded = atob(encryptedKey);
            return decoded.replace(':encrypted_api_key_salt', '');
        } catch (error) {
            console.error('APIキー復号化エラー:', error);
            return encryptedKey;
        }
    }

    // 実際のCanvas画像生成（フォールバック用）
    async simulateImageGeneration(prompt, aspectRatio, generateCount, batchInfo) {
        return new Promise((resolve) => {
            const generatedImages = [];
            let completedCount = 0;
            
            // 複数画像を順次生成
            for (let i = 0; i < generateCount; i++) {
                setTimeout(async () => {
                    const imageIndex = i + 1;
                    
                    // 進捗更新
                    this.updateGenerationProgress(completedCount, generateCount, imageIndex);
                    
                    // 実際にダウンロード可能な画像を生成
                    const imageUrl = await this.generateCanvasImage(batchInfo.theme, imageIndex, aspectRatio);
                    
                    generatedImages.push(imageUrl);
                    completedCount++;
                    
                    // 進捗更新
                    this.updateGenerationProgress(completedCount, generateCount, -1);
                    
                    // 全画像生成完了時
                    if (completedCount === generateCount) {
                        this.handleGenerationComplete(generatedImages, batchInfo, prompt);
                        resolve(generatedImages);
                    }
                }, (i + 1) * 1500); // 1.5秒間隔で生成
            }
        });
    }

    // 進捗表示更新
    updateGenerationProgress(completed, total, currentIndex) {
        const progressInfo = document.getElementById('progressInfo');
        const progressBar = document.getElementById('progressBar');
        const progressPercentage = document.getElementById('progressPercentage');
        const generationStatus = document.getElementById('generationStatus');
        
        if (progressInfo) {
            if (currentIndex > 0) {
                progressInfo.textContent = `画像${currentIndex}を生成中... (${completed}/${total}枚完了)`;
            } else {
                progressInfo.textContent = `${completed}/${total}枚 生成完了`;
            }
        }
        
        // プログレスバー更新
        const percentage = (completed / total) * 100;
        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
        }
        if (progressPercentage) {
            progressPercentage.textContent = `${Math.round(percentage)}%`;
        }
        
        // 生成ステータス更新
        if (generationStatus) {
            const statusItems = [];
            for (let i = 1; i <= total; i++) {
                const status = i <= completed ? 'completed' : i === currentIndex ? 'generating' : 'pending';
                const icon = status === 'completed' ? '✅' : status === 'generating' ? '🔄' : '⏳';
                const color = status === 'completed' ? 'text-green-600' : status === 'generating' ? 'text-blue-600' : 'text-gray-400';
                statusItems.push(`<span class="${color}">${icon} 画像${i}</span>`);
            }
            generationStatus.innerHTML = `<div class="flex flex-wrap gap-2 text-sm">${statusItems.join('')}</div>`;
        }
    }

    // Canvas画像生成（実際にダウンロード可能）
    async generateCanvasImage(theme, imageIndex, aspectRatio) {
        return new Promise((resolve) => {
            // アスペクト比に基づいてサイズを決定
            const aspectRatios = {
                '1:1': [400, 400],
                '4:3': [400, 300],
                '3:4': [300, 400],
                '16:9': [400, 225],
                '9:16': [225, 400]
            };
            
            const [width, height] = aspectRatios[aspectRatio] || [400, 400];
            
            // Canvas作成
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            
            // 背景グラデーション
            const colors = [
                ['#4F46E5', '#7C3AED'], // 紫系
                ['#059669', '#10B981'], // 緑系
                ['#DC2626', '#EF4444'], // 赤系
                ['#EA580C', '#F97316'], // オレンジ系
                ['#0EA5E9', '#3B82F6']  // 青系
            ];
            const [color1, color2] = colors[(imageIndex - 1) % colors.length];
            
            const gradient = ctx.createLinearGradient(0, 0, width, height);
            gradient.addColorStop(0, color1);
            gradient.addColorStop(1, color2);
            
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
            
            // テキスト描画
            ctx.fillStyle = 'white';
            ctx.font = 'bold 24px "Noto Sans JP", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            // 影効果
            ctx.shadowColor = 'rgba(0,0,0,0.3)';
            ctx.shadowOffsetX = 2;
            ctx.shadowOffsetY = 2;
            ctx.shadowBlur = 4;
            
            // メインテキスト
            const mainText = `生成画像 ${imageIndex}`;
            ctx.fillText(mainText, width/2, height/2 - 20);
            
            // サブテキスト
            ctx.font = '16px "Noto Sans JP", sans-serif';
            const subText = theme.length > 20 ? theme.substring(0, 20) + '...' : theme;
            ctx.fillText(subText, width/2, height/2 + 15);
            
            // タイムスタンプ
            ctx.font = '12px "Noto Sans JP", sans-serif';
            const timestamp = new Date().toLocaleString('ja-JP');
            ctx.fillText(timestamp, width/2, height/2 + 35);
            
            // データURLに変換
            const dataUrl = canvas.toDataURL('image/png', 0.9);
            resolve(dataUrl);
        });
    }

    // 生成された画像を表示（複数画像対応）
    displayGeneratedImages(images, prompt) {
        document.getElementById('initialState').classList.add('hidden');
        document.getElementById('generationResult').classList.remove('hidden');
        
        const imageGrid = document.getElementById('imageGrid');
        const generateCount = images.length;
        
        // グリッドレイアウトの設定
        imageGrid.className = `grid gap-4 ${
            generateCount === 1 ? 'grid-cols-1' :
            generateCount === 2 ? 'grid-cols-2' :
            generateCount === 3 ? 'grid-cols-3' :
            generateCount === 4 ? 'grid-cols-2' :
            'grid-cols-2 lg:grid-cols-3'
        }`;
        
        imageGrid.innerHTML = images.map((imageUrl, index) => `
            <div class="relative bg-white rounded-lg border shadow-sm overflow-hidden">
                <img src="${imageUrl}" alt="生成された商品画像 ${index + 1}" 
                     class="w-full h-64 object-cover">
                <div class="p-3">
                    <div class="flex justify-between items-center">
                        <span class="text-sm font-medium text-gray-600">画像 ${index + 1}</span>
                        <div class="space-x-2">
                            <button onclick="window.open('${imageUrl}', '_blank')" 
                                    class="px-3 py-1 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700 transition-colors">
                                <i class="fas fa-external-link-alt"></i>
                            </button>
                            <button onclick="imageGenerationSystem.downloadSingleImage('${imageUrl}', ${index + 1})" 
                                    class="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                                    title="著作権チェック完了後にダウンロード可能">
                                <i class="fas fa-download"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
        
        document.getElementById('imageResult').classList.remove('hidden');
        document.getElementById('additionalPromptSection').classList.remove('hidden');
        
        // 著作権チェックを実行
        this.performCopyrightCheck(prompt, images[0]); // 最初の画像でチェック
    }

    // 単一画像ダウンロード
    downloadSingleImage(imageUrl, imageIndex) {
        this.downloadImage(imageUrl, `generated-image-${imageIndex}-${Date.now()}.png`);
    }

    // 画像ダウンロード（data URLとURL両方対応）
    async downloadImage(imageUrl, filename = null) {
        try {
            let blob;
            
            if (imageUrl.startsWith('data:')) {
                // Data URLの場合
                const response = await fetch(imageUrl);
                blob = await response.blob();
            } else {
                // 通常のURLの場合
                const response = await fetch(imageUrl);
                blob = await response.blob();
            }
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename || `generated-image-${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            this.showNotification('画像をダウンロードしました', 'success');
        } catch (error) {
            console.error('ダウンロードエラー:', error);
            this.showNotification('ダウンロードに失敗しました', 'error');
        }
    }

    // 単一画像ダウンロード（リスクレベルチェック付き）
    async downloadSingleImage(imageUrl, imageIndex) {
        // ダウンロードボタンが無効化されている場合はブロック
        const downloadBtn = document.querySelector(`button[onclick*="downloadSingleImage('${imageUrl}', ${imageIndex})"]`);
        if (downloadBtn && downloadBtn.disabled) {
            this.showNotification(downloadBtn.title || 'ダウンロードできません', 'error');
            return;
        }
        
        const filename = `generated-image-${imageIndex}-${Date.now()}.png`;
        await this.downloadImage(imageUrl, filename);
    }

    // 全画像一括ダウンロード（リスクレベルチェック付き）
    async downloadAllImages() {
        // ダウンロードボタンが無効化されている場合はブロック
        const downloadAllBtn = document.getElementById('downloadAllBtn');
        if (downloadAllBtn && downloadAllBtn.disabled) {
            this.showNotification(downloadAllBtn.title || 'ダウンロードできません', 'error');
            return;
        }
        
        const imageUrls = document.querySelectorAll('#imageGrid img');
        
        if (imageUrls.length === 0) {
            this.showNotification('ダウンロードする画像がありません', 'warning');
            return;
        }

        this.showNotification(`${imageUrls.length}枚の画像をダウンロード中...`, 'info');
        
        let successCount = 0;
        for (let i = 0; i < imageUrls.length; i++) {
            const img = imageUrls[i];
            const filename = `generated-image-${i + 1}-${Date.now()}.png`;
            
            try {
                await this.downloadImage(img.src, filename);
                successCount++;
                
                // ダウンロード統計を記録
                if (this.downloadTracker) {
                    this.downloadTracker.recordDownload({
                        userId: window.authSystem?.currentUser?.id || 'unknown',
                        storeId: this.currentStore?.id || 'unknown',
                        filename: filename,
                        type: 'generated_image'
                    });
                }
                
                // ダウンロード間隔を設ける
                await new Promise(resolve => setTimeout(resolve, 500));
            } catch (error) {
                console.error(`画像${i + 1}のダウンロードエラー:`, error);
            }
        }
        
        this.showNotification('全画像のダウンロードが完了しました', 'success');
    }

    // 生成中の状態設定
    setGeneratingState(isGenerating, generateCount = 1) {
        const form = document.getElementById('imageGenerationForm');
        const button = form.querySelector('button[type="submit"]');
        const buttonText = document.getElementById('generateBtnText');
        const loadingState = document.getElementById('loadingState');
        const imageResult = document.getElementById('imageResult');
        const additionalPromptSection = document.getElementById('additionalPromptSection');

        if (isGenerating) {
            form.classList.add('opacity-50', 'pointer-events-none');
            button.disabled = true;
            buttonText.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>生成中...';
            
            document.getElementById('initialState').classList.add('hidden');
            document.getElementById('generationResult').classList.remove('hidden');
            loadingState.classList.remove('hidden');
            imageResult.classList.add('hidden');
            additionalPromptSection.classList.add('hidden');
            
            // 進捗情報の初期化
            const progressInfo = document.getElementById('progressInfo');
            if (progressInfo) {
                progressInfo.textContent = `0/${generateCount}枚 生成中...`;
            }
        } else {
            form.classList.remove('opacity-50', 'pointer-events-none');
            button.disabled = false;
            buttonText.innerHTML = '<i class="fas fa-magic mr-2"></i>画像を生成する';
            loadingState.classList.add('hidden');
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

        notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300`;
        notification.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation-triangle' : 'info'}-circle"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // アニメーション
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);

        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // HTMLエスケープ
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 著作権チェック実行
    async performCopyrightCheck(prompt, imageUrl) {
        document.getElementById('copyrightCheckResult').classList.remove('hidden');
        
        // チェック開始通知
        this.showNotification('著作権チェックを開始しています...', 'info');
        
        try {
            const checkResult = await this.analyzeCopyrightRisk(prompt, imageUrl);
            this.displayCopyrightCheckResult(checkResult);
            
            // リスクレベルに応じた通知
            if (checkResult.overallRisk.level === 'high') {
                this.showNotification('⚠️ 高リスク：商用利用は推奨されません！詳細をご確認ください。', 'error');
            } else if (checkResult.overallRisk.level === 'medium') {
                this.showNotification('⚠️ 中リスク：注意深い検討が必要です。', 'warning');
            } else {
                this.showNotification('✅ 著作権チェック完了：比較的安全です。', 'success');
            }
        } catch (error) {
            console.error('著作権チェックエラー:', error);
            this.showNotification('著作権チェック中にエラーが発生しました', 'error');
        }
    }

    // 著作権リスク分析（日本法準拠）
    async analyzeCopyrightRisk(prompt, imageUrl) {
        // プロンプト分析
        const promptAnalysis = this.analyzePromptContent(prompt);
        
        // 各リスク項目の評価
        const copyrightRisk = this.evaluateCopyrightRisk(promptAnalysis);
        const trademarkRisk = this.evaluateTrademarkRisk(promptAnalysis);
        const personalityRisk = this.evaluatePersonalityRisk(promptAnalysis);
        
        // 総合リスク判定
        const overallRisk = this.calculateOverallRisk(copyrightRisk, trademarkRisk, personalityRisk);
        
        return {
            promptAnalysis,
            copyrightRisk,
            trademarkRisk,
            personalityRisk,
            overallRisk,
            recommendations: this.generateRecommendations(overallRisk, copyrightRisk, trademarkRisk, personalityRisk)
        };
    }

    // プロンプト内容分析（更新可能なデータベース対応）
    analyzePromptContent(prompt) {
        const lowerPrompt = prompt.toLowerCase();
        
        // デフォルトデータベースがない場合のフォールバック
        if (!this.copyrightDatabase) {
            this.useDefaultCopyrightDatabase();
        }
        
        const db = this.copyrightDatabase.keywords;
        
        // 著作権関連キーワードの収集
        const copyrightKeywords = [
            ...db.copyright.characters,
            ...db.copyright.disney,
            ...db.copyright.ghibli,
            ...db.copyright.international
        ];
        
        // 商標関連キーワードの収集
        const trademarkKeywords = [
            ...db.trademarks.fashion,
            ...db.trademarks.technology,
            ...db.trademarks.automotive,
            ...db.trademarks.food_beverage,
            'logo', 'ロゴ', 'brand', 'ブランド', 'trademark', '商標', 'company name', '会社名'
        ];
        
        // 肖像権関連キーワード
        const personalityKeywords = db.personality.categories;
        
        // キーワード検出
        const detectedCopyright = copyrightKeywords.filter(keyword => lowerPrompt.includes(keyword.toLowerCase()));
        const detectedTrademark = trademarkKeywords.filter(keyword => lowerPrompt.includes(keyword.toLowerCase()));
        const detectedPersonality = personalityKeywords.filter(keyword => lowerPrompt.includes(keyword.toLowerCase()));
        
        // 高リスクパターンの検出
        const highRiskPatterns = this.copyrightDatabase.riskPatterns.high || [];
        const mediumRiskPatterns = this.copyrightDatabase.riskPatterns.medium || [];
        
        const detectedHighRisk = highRiskPatterns.filter(pattern => lowerPrompt.includes(pattern.toLowerCase()));
        const detectedMediumRisk = mediumRiskPatterns.filter(pattern => lowerPrompt.includes(pattern.toLowerCase()));
        
        // 創作性の評価（日本著作権法に基づく）
        const creativityIndicators = [
            // 基本的な創作性キーワード
            'original', 'オリジナル', 'unique', 'ユニーク', 'creative', 'クリエイティブ',
            'custom', 'カスタム', 'bespoke', 'オーダーメイド', 'handmade', '手作り',
            
            // 芸術的表現
            'artistic', 'アーティスティック', 'stylized', 'スタイライズド', 
            'abstract', '抽象的', 'artisanal', 'アーティザン', 'conceptual', 'コンセプチュアル',
            
            // デザイン意図
            'designed', 'デザインした', 'crafted', 'クラフト', 'composed', '構成した',
            'envisioned', '構想した', 'conceived', '発想した', 'imagined', '想像した',
            
            // 個性・独自性
            'distinctive', '独特な', 'signature', 'シグネチャー', 'personalized', 'パーソナライズ',
            'individualized', '個別化', 'customized', 'カスタマイズ', 'tailored', 'テーラード',
            
            // 創作プロセス
            'inspired', 'インスパイア', 'influenced', '影響を受けた', 'interpreted', '解釈した',
            'reimagined', '再構想', 'reinvented', '再発明', 'transformed', '変換した',
            
            // 意図的選択
            'intentional', '意図的', 'purposeful', '目的のある', 'deliberate', '意図した',
            'thoughtful', '思慮深い', 'considered', '熟考した', 'curated', 'キュレーション',
            
            // 日本語特有の表現
            '独創的', '創作した', '考案した', '工夫した', '表現した', '作り込んだ',
            'こだわりの', '特別な', '独自の', '自分だけの', '新しい', 'オンリーワン'
        ];
        const detectedCreativity = creativityIndicators.filter(keyword => lowerPrompt.includes(keyword.toLowerCase()));
        
        return {
            originalPrompt: prompt,
            detectedCopyright,
            detectedTrademark,
            detectedPersonality,
            detectedHighRisk,
            detectedMediumRisk,
            detectedCreativity,
            hasProblematicContent: detectedCopyright.length > 0 || detectedTrademark.length > 0 || 
                                 detectedPersonality.length > 0 || detectedHighRisk.length > 0,
            databaseInfo: this.getCopyrightDatabaseInfo()
        };
    }

    // 著作権リスク評価
    evaluateCopyrightRisk(analysis) {
        let riskLevel = 'low';
        let issues = [];
        
        if (analysis.detectedCopyright.length > 0) {
            riskLevel = 'high';
            issues.push(`検出されたキャラクター・作品: ${analysis.detectedCopyright.join(', ')}`);
            issues.push('既存キャラクターや作品の特徴的要素が含まれている可能性があります');
        }
        
        // 創作性の評価（日本著作権法第2条1項1号に基づく）
        if (analysis.detectedCreativity.length === 0 && analysis.detectedCopyright.length === 0) {
            issues.push('人間の創作的関与を示すキーワードが不足しています');
            if (riskLevel === 'low') riskLevel = 'medium';
        }
        
        return {
            level: riskLevel,
            issues: issues,
            legalBasis: '著作権法第2条1項1号（著作物の定義）、第21条（複製権）'
        };
    }

    // 商標権リスク評価
    evaluateTrademarkRisk(analysis) {
        let riskLevel = 'low';
        let issues = [];
        
        if (analysis.detectedTrademark.length > 0) {
            riskLevel = 'high';
            issues.push(`商標関連キーワード検出: ${analysis.detectedTrademark.join(', ')}`);
            issues.push('既存商標の無断使用リスクがあります');
        }
        
        // 商品との関連性チェック
        const commercialTerms = ['product', '商品', 'brand', 'ブランド', 'logo', 'ロゴ'];
        const hasCommercialTerms = commercialTerms.some(term => 
            analysis.originalPrompt.toLowerCase().includes(term)
        );
        
        if (hasCommercialTerms && analysis.detectedTrademark.length > 0) {
            riskLevel = 'high';
            issues.push('商用目的での商標類似表現使用は法的リスクが高いです');
        }
        
        return {
            level: riskLevel,
            issues: issues,
            legalBasis: '商標法第25条（商標権の効力）、第37条（侵害とみなす行為）'
        };
    }

    // 肖像権・パブリシティ権リスク評価
    evaluatePersonalityRisk(analysis) {
        let riskLevel = 'low';
        let issues = [];
        
        if (analysis.detectedPersonality.length > 0) {
            riskLevel = 'high';
            issues.push(`人物関連キーワード検出: ${analysis.detectedPersonality.join(', ')}`);
            issues.push('実在人物の肖像権・パブリシティ権侵害のリスクがあります');
        }
        
        // 顔・人物の描写チェック
        const faceTerms = ['face', '顔', 'portrait', '肖像', 'person', '人物', 'celebrity', '有名人'];
        const hasFaceTerms = faceTerms.some(term => 
            analysis.originalPrompt.toLowerCase().includes(term)
        );
        
        if (hasFaceTerms) {
            if (riskLevel === 'low') riskLevel = 'medium';
            issues.push('人物の顔や肖像が含まれる可能性があります');
        }
        
        return {
            level: riskLevel,
            issues: issues,
            legalBasis: '民法第709条（不法行為）、パブリシティ権（判例法）'
        };
    }

    // 総合リスク判定（実用的に最適化）
    calculateOverallRisk(copyrightRisk, trademarkRisk, personalityRisk) {
        const risks = [copyrightRisk.level, trademarkRisk.level, personalityRisk.level];
        
        if (risks.includes('high')) {
            return {
                level: 'high',
                message: '商用利用は推奨されません',
                color: 'red',
                icon: 'fas fa-exclamation-triangle'
            };
        } else if (risks.includes('medium')) {
            return {
                level: 'medium',
                message: '注意深い検討が必要です',
                color: 'yellow',
                icon: 'fas fa-exclamation-circle'
            };
        } else {
            return {
                level: 'low',
                message: '商用利用可能です',
                color: 'green',
                icon: 'fas fa-check-circle'
            };
        }
    }

    // 推奨アクション生成（実用的に最適化）
    generateRecommendations(overallRisk, copyrightRisk, trademarkRisk, personalityRisk) {
        const recommendations = [];
        
        // 具体的な問題がある場合のみ推奨事項を表示
        if (copyrightRisk.level === 'high') {
            recommendations.push({
                type: 'critical',
                title: '既存キャラクター・作品の要素を除去',
                description: '検出されたキャラクターや作品名をプロンプトから除去し、オリジナル要素に変更してください。'
            });
        }
        
        if (trademarkRisk.level === 'high') {
            recommendations.push({
                type: 'critical',
                title: '商標関連表現の変更',
                description: 'ブランド名やロゴを想起させる表現を、一般的な記述に変更してください。'
            });
        }
        
        if (personalityRisk.level === 'high') {
            recommendations.push({
                type: 'critical',
                title: '人物特定要素の除去',
                description: '実在人物を特定できる要素を除去し、架空の人物設定に変更してください。'
            });
        }
        
        // 創作性が不足している場合のみ表示
        if (copyrightRisk.issues.some(issue => issue.includes('創作的関与を示すキーワードが不足'))) {
            recommendations.push({
                type: 'improvement',
                title: '創作性キーワードの追加',
                description: 'プロンプトに「オリジナル」「独自の」「カスタム」などの創作意図を示すキーワードを追加してください。'
            });
        }
        
        // 法的安全性の推奨事項（HIGH・MEDIUMリスクの場合のみ）
        if (overallRisk.level === 'high' || overallRisk.level === 'medium') {
            recommendations.push({
                type: 'legal',
                title: '専門家への相談',
                description: '商用利用前に知的財産権の専門家（弁護士・弁理士）への相談を強く推奨します。'
            });
        }
        
        // 推奨アクションがない場合は安全メッセージを表示
        if (recommendations.length === 0) {
            recommendations.push({
                type: 'success',
                title: '商用利用可能',
                description: '検出された問題はありません。このまま商用利用いただけます。'
            });
        }
        
        return recommendations;
    }

    // チェック結果表示
    displayCopyrightCheckResult(result) {
        // 総合リスク表示
        const overallRisk = document.getElementById('overallRisk');
        overallRisk.className = `mb-4 p-4 rounded-lg border-2 border-${result.overallRisk.color}-300 bg-${result.overallRisk.color}-50`;
        overallRisk.innerHTML = `
            <div class="flex items-center justify-between">
                <div class="flex items-center">
                    <i class="${result.overallRisk.icon} text-2xl text-${result.overallRisk.color}-600 mr-3"></i>
                    <div>
                        <h4 class="font-semibold text-${result.overallRisk.color}-900">
                            総合判定: ${result.overallRisk.level.toUpperCase()}リスク
                        </h4>
                        <p class="text-${result.overallRisk.color}-700">${result.overallRisk.message}</p>
                    </div>
                </div>
                <span class="px-3 py-1 bg-${result.overallRisk.color}-200 text-${result.overallRisk.color}-800 text-sm font-medium rounded-full">
                    ${result.overallRisk.level.toUpperCase()}
                </span>
            </div>
        `;

        // ダウンロードボタンの制御
        this.controlDownloadButtons(result.overallRisk.level);
        
        // プロンプト分析結果
        const promptAnalysis = document.getElementById('promptAnalysis');
        const dbInfo = result.promptAnalysis.databaseInfo;
        const detectedKeywords = [
            ...result.promptAnalysis.detectedCopyright, 
            ...result.promptAnalysis.detectedTrademark, 
            ...result.promptAnalysis.detectedPersonality
        ];
        
        promptAnalysis.innerHTML = `
            <div class="space-y-3">
                ${result.promptAnalysis.hasProblematicContent ? 
                    '<div class="flex items-center text-red-600"><i class="fas fa-exclamation-triangle mr-2"></i>問題のある要素が検出されました</div>' :
                    '<div class="flex items-center text-green-600"><i class="fas fa-check mr-2"></i>明らかな問題要素は検出されませんでした</div>'
                }
                
                <!-- 検出されたキーワードの詳細表示 -->
                ${detectedKeywords.length > 0 ? `
                    <div class="bg-red-50 p-3 rounded border border-red-200">
                        <h6 class="font-medium text-red-900 mb-2">🚨 検出された問題キーワード:</h6>
                        <div class="flex flex-wrap gap-1">
                            ${detectedKeywords.map(keyword => 
                                `<span class="px-2 py-1 bg-red-200 text-red-800 text-xs rounded">${keyword}</span>`
                            ).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <!-- 分析されたプロンプト -->
                <div class="bg-gray-50 p-3 rounded border">
                    <h6 class="font-medium text-gray-900 mb-2">🔍 分析対象プロンプト:</h6>
                    <div class="text-xs text-gray-700 font-mono bg-white p-2 rounded border">
                        "${result.promptAnalysis.originalPrompt}"
                    </div>
                </div>
                
                <!-- 統計情報 -->
                <div class="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                    <div class="grid grid-cols-2 gap-2">
                        <div>検出キーワード: <strong>${detectedKeywords.length}件</strong></div>
                        <div>データベース: <strong>v${dbInfo.version}</strong></div>
                        <div>総登録語: <strong>${dbInfo.totalKeywords.toLocaleString()}件</strong></div>
                        <div>最終更新: <strong>${new Date(dbInfo.lastUpdated).toLocaleDateString('ja-JP')}</strong></div>
                    </div>
                </div>
            </div>
        `;
        
        // 著作権リスク
        this.displayRiskDetails('copyrightRisk', result.copyrightRisk, 'red');
        
        // 商標権リスク
        this.displayRiskDetails('trademarkRisk', result.trademarkRisk, 'purple');
        
        // 肖像権リスク
        this.displayRiskDetails('personalityRisk', result.personalityRisk, 'green');
        
        // 推奨アクション
        const actionsList = document.getElementById('actionsList');
        actionsList.innerHTML = result.recommendations.map(rec => {
            const iconMap = {
                critical: 'fas fa-exclamation-triangle text-red-600',
                improvement: 'fas fa-lightbulb text-yellow-600',
                legal: 'fas fa-gavel text-blue-600',
                success: 'fas fa-check-circle text-green-600'
            };
            
            return `
                <div class="mb-3 p-3 bg-white rounded border">
                    <div class="flex items-start">
                        <i class="${iconMap[rec.type]} mr-3 mt-1"></i>
                        <div>
                            <h6 class="font-medium text-gray-900">${rec.title}</h6>
                            <p class="text-sm text-gray-600 mt-1">${rec.description}</p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // 免責事項の条件付き表示
        const legalDisclaimer = document.getElementById('legalDisclaimer');
        if (result.overallRisk.level !== 'low') {
            legalDisclaimer.classList.remove('hidden');
        } else {
            legalDisclaimer.classList.add('hidden');
        }
    }

    // リスク詳細表示ヘルパー
    displayRiskDetails(elementId, riskData, colorScheme) {
        const element = document.getElementById(elementId);
        const colorMap = {
            red: { bg: 'bg-red-50', text: 'text-red-700', badge: 'bg-red-200 text-red-800' },
            purple: { bg: 'bg-purple-50', text: 'text-purple-700', badge: 'bg-purple-200 text-purple-800' },
            green: { bg: 'bg-green-50', text: 'text-green-700', badge: 'bg-green-200 text-green-800' },
            yellow: { bg: 'bg-yellow-50', text: 'text-yellow-700', badge: 'bg-yellow-200 text-yellow-800' }
        };
        
        const colors = colorMap[colorScheme] || colorMap.red;
        
        element.innerHTML = `
            <div class="space-y-2">
                <div class="flex items-center justify-between">
                    <span class="px-2 py-1 text-xs font-medium rounded ${colors.badge}">
                        ${riskData.level.toUpperCase()}
                    </span>
                </div>
                ${riskData.issues.length > 0 ? `
                    <div class="space-y-1">
                        ${riskData.issues.map(issue => `
                            <div class="text-xs ${colors.text}">• ${issue}</div>
                        `).join('')}
                    </div>
                ` : `
                    <div class="text-xs text-gray-600">特に問題は検出されませんでした</div>
                `}
                <div class="text-xs text-gray-500 mt-2 pt-2 border-t">
                    <strong>法的根拠:</strong> ${riskData.legalBasis}
                </div>
            </div>
        `;
    }

    // 再チェック機能
    recheckCopyright() {
        const prompt = document.getElementById('combinedPromptPreview').textContent;
        const imageUrl = document.querySelector('#imageResult img')?.src;
        
        if (prompt && imageUrl) {
            this.performCopyrightCheck(prompt, imageUrl);
            this.showNotification('著作権チェックを再実行しました', 'info');
        }
    }

    // 法的ガイドラインモーダル開く
    openLegalGuideModal() {
        document.getElementById('legalGuideModal').classList.remove('hidden');
    }

    // 法的ガイドラインモーダル閉じる
    closeLegalGuideModal() {
        document.getElementById('legalGuideModal').classList.add('hidden');
    }

    // ユーザー情報表示更新
    updateUserInfo() {
        if (window.authSystem && window.authSystem.currentUser) {
            const userNameEl = document.getElementById('currentUserName');
            const userRoleEl = document.getElementById('userRole');
            const adminBtn = document.getElementById('adminBtn');
            
            if (userNameEl) userNameEl.textContent = window.authSystem.currentUser.username;
            if (userRoleEl) userRoleEl.textContent = window.authSystem.currentUser.role;
            
            // 管理者の場合、管理画面ボタンを表示
            if (adminBtn && window.authSystem.currentUser.role === 'admin') {
                adminBtn.classList.remove('hidden');
            }
        }
    }

    // アクセス可能な店舗一覧読み込み
    async loadAccessibleStores() {
        if (!window.authSystem || !window.authSystem.isLoggedIn()) return;

        try {
            const storeIds = window.authSystem.getAccessibleStores();
            const storeSelector = document.getElementById('storeSelector');
            
            if (!storeSelector) return;
            
            storeSelector.innerHTML = '<option value="">店舗を選択...</option>';

            for (const storeId of storeIds) {
                const response = await fetch(`tables/stores/${storeId}`);
                if (response.ok) {
                    const store = await response.json();
                    const option = document.createElement('option');
                    option.value = store.id;
                    option.textContent = store.store_name;
                    storeSelector.appendChild(option);
                    this.accessibleStores.push(store);
                }
            }

            // デフォルト店舗選択
            if (this.accessibleStores.length > 0) {
                this.selectStore(this.accessibleStores[0].id);
                storeSelector.value = this.accessibleStores[0].id;
            }
        } catch (error) {
            console.error('店舗読み込みエラー:', error);
            this.showNotification('店舗情報の読み込みに失敗しました', 'error');
        }
    }

    // 店舗選択
    selectStore(storeId) {
        if (!storeId) {
            this.currentStore = null;
            this.fixedPrompt = '';
            this.updateFixedPromptDisplay();
            return;
        }

        const store = this.accessibleStores.find(s => s.id === storeId);
        if (store) {
            this.currentStore = store;
            this.fixedPrompt = store.fixed_prompt || '';
            this.updateFixedPromptDisplay();
            this.updateCombinedPromptPreview();
            
            // 選択した店舗をローカルストレージに保存
            localStorage.setItem('selectedStoreId', storeId);
        }
    }

    // 生成枚数ボタンの設定
    setupGenerateCountButtons() {
        const countButtons = document.querySelectorAll('input[name="generateCount"]');
        countButtons.forEach(button => {
            button.addEventListener('change', () => {
                // 全てのラベルからselectedクラスを削除
                document.querySelectorAll('label:has(input[name="generateCount"])').forEach(label => {
                    label.classList.remove('bg-indigo-50', 'border-indigo-500', 'text-indigo-700');
                    label.classList.add('border-gray-300');
                });
                
                // 選択されたラベルにselectedクラスを追加
                if (button.checked) {
                    const label = button.closest('label');
                    label.classList.add('bg-indigo-50', 'border-indigo-500', 'text-indigo-700');
                    label.classList.remove('border-gray-300');
                }
            });
        });

        // 初期選択状態を設定
        const selectedButton = document.querySelector('input[name="generateCount"]:checked');
        if (selectedButton) {
            selectedButton.dispatchEvent(new Event('change'));
        }
    }

    // 著作権データベース読み込み（更新可能な形式）
    async loadCopyrightDatabase() {
        try {
            // ローカルストレージから前回の更新日をチェック
            const lastUpdated = localStorage.getItem('copyrightDbLastUpdated');
            const now = new Date();
            const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            
            // 1週間以上経過していたら更新を試行
            if (!lastUpdated || new Date(lastUpdated) < oneWeekAgo) {
                await this.updateCopyrightDatabase();
            } else {
                // ローカル保存されたデータベースを読み込み
                const savedDb = localStorage.getItem('copyrightDatabase');
                if (savedDb) {
                    this.copyrightDatabase = JSON.parse(savedDb);
                    this.databaseLastUpdated = lastUpdated;
                }
            }
        } catch (error) {
            console.warn('著作権データベースの読み込みに失敗、デフォルトデータを使用:', error);
            this.useDefaultCopyrightDatabase();
        }
    }

    // 著作権データベース更新（将来的に外部APIと連携可能）
    async updateCopyrightDatabase() {
        try {
            // 実装時には外部APIから最新データを取得
            // 現在はデフォルトデータベースを使用
            this.useDefaultCopyrightDatabase();
            
            // 更新日時を記録
            const now = new Date().toISOString();
            localStorage.setItem('copyrightDbLastUpdated', now);
            localStorage.setItem('copyrightDatabase', JSON.stringify(this.copyrightDatabase));
            this.databaseLastUpdated = now;
            
            console.log('著作権データベースを更新しました:', now);
        } catch (error) {
            console.error('著作権データベース更新エラー:', error);
            this.useDefaultCopyrightDatabase();
        }
    }

    // デフォルト著作権データベース（拡張可能な構造）
    useDefaultCopyrightDatabase() {
        this.copyrightDatabase = {
            version: '1.0.0',
            lastUpdated: new Date().toISOString(),
            sources: [
                '日本国特許庁商標データベース（概要）',
                '著名キャラクター・作品リスト（一般公開情報）',
                '日本著作権協会公開情報'
            ],
            keywords: {
                copyright: {
                    // 日本の人気キャラクター・作品（2024年版）
                    characters: [
                        'ポケモン', 'pokemon', 'ピカチュウ', 'pikachu', 'サトシ', 
                        'ドラゴンボール', 'dragon ball', '悟空', 'goku', 'ベジータ',
                        'ワンピース', 'one piece', 'ルフィ', 'luffy', 'ゾロ', 'ナミ',
                        'ナルト', 'naruto', 'サスケ', 'サクラ', 'カカシ',
                        'マリオ', 'mario', 'ルイージ', 'luigi', 'ピーチ姫', 'クッパ',
                        'ゼルダ', 'zelda', 'リンク', 'link', 'ガノンドロフ',
                        'セーラームーン', 'sailor moon', 'うさぎ', 'ちびうさ',
                        'ガンダム', 'gundam', 'アムロ', 'シャア', 'ザク',
                        'エヴァンゲリオン', 'evangelion', 'シンジ', 'レイ', 'アスカ',
                        'アンパンマン', 'バイキンマン', 'ドキンちゃん',
                        'ドラえもん', 'のび太', 'しずか', 'ジャイアン', 'スネ夫',
                        'ちびまる子ちゃん', 'サザエさん', 'クレヨンしんちゃん'
                    ],
                    disney: [
                        'ディズニー', 'disney', 'ミッキーマウス', 'mickey mouse', 'ミニー',
                        'ドナルドダック', 'グーフィー', 'プルート', 'チップとデール',
                        'アナと雪の女王', 'frozen', 'エルサ', 'アナ', 'オラフ',
                        'トイストーリー', 'toy story', 'ウッディ', 'バズ', 'ボー・ピープ',
                        'ライオンキング', 'lion king', 'シンバ', 'ナラ', 'ムファサ'
                    ],
                    ghibli: [
                        'ジブリ', 'ghibli', 'トトロ', 'totoro', 'メイ', 'さつき',
                        '千と千尋の神隠し', 'spirited away', '千尋', 'ハク', 'カオナシ',
                        '魔女の宅急便', "kiki's delivery service", 'キキ', 'ジジ',
                        'もののけ姫', 'princess mononoke', 'サン', 'アシタカ'
                    ],
                    international: [
                        'スーパーマン', 'superman', 'バットマン', 'batman', 'スパイダーマン', 'spiderman',
                        'アベンジャーズ', 'avengers', 'アイアンマン', 'ironman', 'キャプテンアメリカ',
                        'ハリーポッター', 'harry potter', 'ハーマイオニー', 'ロン', 'ダンブルドア'
                    ]
                },
                trademarks: {
                    // 主要ブランド・企業商標
                    fashion: [
                        'nike', 'ナイキ', 'swoosh', 'just do it',
                        'adidas', 'アディダス', 'three stripes',
                        'uniqlo', 'ユニクロ', 'gu', 'ジーユー',
                        'zara', 'ザラ', 'h&m', 'エイチアンドエム'
                    ],
                    technology: [
                        'apple', 'アップル', 'iphone', 'アイフォン', 'ipad', 'mac',
                        'google', 'グーグル', 'android', 'chrome',
                        'microsoft', 'マイクロソフト', 'windows', 'xbox',
                        'sony', 'ソニー', 'playstation', 'プレイステーション',
                        'nintendo', '任天堂', 'switch', 'スイッチ'
                    ],
                    automotive: [
                        'toyota', 'トヨタ', 'honda', 'ホンダ', 'nissan', '日産',
                        'mazda', 'マツダ', 'subaru', 'スバル', 'mitsubishi', '三菱',
                        'mercedes', 'メルセデス', 'bmw', 'audi', 'アウディ',
                        'tesla', 'テスラ'
                    ],
                    food_beverage: [
                        'coca cola', 'コカコーラ', 'pepsi', 'ペプシ',
                        'mcdonald', 'マクドナルド', 'kfc', 'ケンタッキー',
                        'starbucks', 'スターバックス', 'subway', 'サブウェイ'
                    ]
                },
                personality: {
                    // 肖像権・パブリシティ権対象
                    categories: [
                        'celebrity', '芸能人', 'actor', '俳優', 'actress', '女優',
                        'singer', '歌手', 'musician', 'ミュージシャン',
                        'politician', '政治家', 'prime minister', '総理大臣',
                        'emperor', '天皇', 'royal family', '皇室',
                        'athlete', 'アスリート', 'sports player', 'スポーツ選手',
                        'famous person', '有名人', 'influencer', 'インフルエンサー'
                    ]
                }
            },
            riskPatterns: {
                // 高リスクパターン
                high: [
                    'official logo', '公式ロゴ', 'trademark symbol', '商標マーク',
                    'character design', 'キャラクターデザイン', 'brand identity', 'ブランドアイデンティティ'
                ],
                // 中リスクパターン
                medium: [
                    'similar style', '類似スタイル', 'inspired by', 'インスパイア',
                    'in the style of', 'のスタイルで'
                ]
            }
        };
    }

    // データベース情報表示
    getCopyrightDatabaseInfo() {
        return {
            version: this.copyrightDatabase?.version || 'Unknown',
            lastUpdated: this.databaseLastUpdated || 'Unknown',
            sources: this.copyrightDatabase?.sources || [],
            totalKeywords: this.getTotalKeywordCount()
        };
    }

    // 総キーワード数計算
    getTotalKeywordCount() {
        if (!this.copyrightDatabase) return 0;
        
        let count = 0;
        const keywords = this.copyrightDatabase.keywords;
        
        // 各カテゴリーのキーワード数を集計
        Object.values(keywords).forEach(category => {
            Object.values(category).forEach(subcategory => {
                if (Array.isArray(subcategory)) {
                    count += subcategory.length;
                }
            });
        });
        
        return count;
    }

    // 追加プロンプトでの再生成（Phase Aで完全実装予定）
    refineGeneration() {
        const additionalPrompt = document.getElementById('additionalPrompt').value.trim();
        
        if (!additionalPrompt) {
            this.showNotification('追加の指示を入力してください', 'warning');
            return;
        }

        // プロンプト履歴に追加
        this.promptHistory.push({
            timestamp: new Date().toISOString(),
            type: 'refinement',
            prompt: additionalPrompt
        });

        this.showNotification('追加プロンプトによる再生成機能は Phase A で実装予定です', 'info');
    }

    // 商品情報生成（Phase Aで完全実装予定）
    generateProductInformation() {
        this.showNotification('商品情報生成機能は Phase A で実装予定です', 'info');
    }

    // 創作性ヘルプモーダル開く
    openCreativityHelpModal() {
        document.getElementById('creativityHelpModal').classList.remove('hidden');
    }

    // 創作性ヘルプモーダル閉じる
    closeCreativityHelpModal() {
        document.getElementById('creativityHelpModal').classList.add('hidden');
    }

    // ダウンロードボタンの制御（LOWリスク時のみ有効）
    controlDownloadButtons(riskLevel) {
        const downloadButtons = document.querySelectorAll('[onclick*="download"], #downloadAllBtn, #generateProductInfoBtn');
        const imageGrid = document.getElementById('imageGrid');
        
        if (riskLevel === 'low') {
            // LOWリスク: ダウンロード可能
            downloadButtons.forEach(btn => {
                btn.disabled = false;
                btn.classList.remove('opacity-50', 'cursor-not-allowed');
                btn.title = '';
            });
            
            // 各画像のダウンロードボタンも有効化
            const individualDownloadBtns = imageGrid?.querySelectorAll('button[onclick*="downloadSingleImage"]');
            individualDownloadBtns?.forEach(btn => {
                btn.disabled = false;
                btn.classList.remove('opacity-50', 'cursor-not-allowed');
                btn.title = '';
            });
        } else {
            // MEDIUM/HIGHリスク: ダウンロード無効
            const warningMessage = riskLevel === 'high' ? 
                'HIGHリスク: ダウンロードできません' : 
                'MEDIUMリスク: 問題を修正してからダウンロードしてください';
            
            downloadButtons.forEach(btn => {
                btn.disabled = true;
                btn.classList.add('opacity-50', 'cursor-not-allowed');
                btn.title = warningMessage;
            });
            
            // 各画像のダウンロードボタンも無効化
            const individualDownloadBtns = imageGrid?.querySelectorAll('button[onclick*="downloadSingleImage"]');
            individualDownloadBtns?.forEach(btn => {
                btn.disabled = true;
                btn.classList.add('opacity-50', 'cursor-not-allowed');
                btn.title = warningMessage;
            });
        }
    }
}

// システム初期化
let imageGenerationSystem;
document.addEventListener('DOMContentLoaded', () => {
    imageGenerationSystem = new ImageGenerationSystem();
    // グローバル変数として設定（履歴モーダルのボタンからアクセス用）
    window.imageSystem = imageGenerationSystem;
});

// 実際のAI画像生成APIとの統合例（コメントアウト状態）
/*
// 実際の画像生成API呼び出し例
async function callImageGenerationAPI(prompt, aspectRatio) {
    const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer YOUR_API_KEY'
        },
        body: JSON.stringify({
            prompt: prompt,
            aspect_ratio: aspectRatio,
            quality: 'high',
            style: 'photorealistic'
        })
    });
    
    if (!response.ok) {
        throw new Error('画像生成APIエラー');
    }
    
    const result = await response.json();
    return result.image_url;
}
*/

// ダウンロード追跡クラス
class DownloadTracker {
    constructor() {
        this.storageKey = 'downloadStatistics';
        this.maxRecords = 1000; // 最大記録数
        this.init();
    }

    // 初期化
    init() {
        this.ensureStorageStructure();
        this.cleanOldRecords();
    }

    // ストレージ構造の確保
    ensureStorageStructure() {
        const existing = localStorage.getItem(this.storageKey);
        if (!existing) {
            const initialData = {
                downloads: [],
                dailySummary: {},
                monthlySummary: {},
                userStats: {},
                storeStats: {},
                lastCleanup: new Date().toISOString()
            };
            localStorage.setItem(this.storageKey, JSON.stringify(initialData));
        }
    }

    // ダウンロード記録
    recordDownload(downloadData) {
        try {
            const data = this.getData();
            const timestamp = new Date().toISOString();
            const dateKey = timestamp.split('T')[0]; // YYYY-MM-DD
            const monthKey = dateKey.substring(0, 7); // YYYY-MM

            // 詳細記録
            const record = {
                id: this.generateId(),
                timestamp: timestamp,
                date: dateKey,
                month: monthKey,
                userId: downloadData.userId,
                userName: this.getUserName(downloadData.userId),
                storeId: downloadData.storeId,
                storeName: this.getStoreName(downloadData.storeId),
                filename: downloadData.filename,
                type: downloadData.type || 'generated_image',
                source: downloadData.source || 'main_app',
                fileSize: downloadData.fileSize || 0,
                userAgent: navigator.userAgent,
                ip: 'localhost' // 実際の環境では適切に取得
            };

            data.downloads.unshift(record);

            // レコード数制限
            if (data.downloads.length > this.maxRecords) {
                data.downloads = data.downloads.slice(0, this.maxRecords);
            }

            // 日別サマリー更新
            this.updateDailySummary(data, record);

            // 月別サマリー更新
            this.updateMonthlySummary(data, record);

            // ユーザー統計更新
            this.updateUserStats(data, record);

            // 店舗統計更新
            this.updateStoreStats(data, record);

            // 保存
            this.saveData(data);

            console.log('ダウンロード記録完了:', record);
            return record.id;

        } catch (error) {
            console.error('ダウンロード記録エラー:', error);
            return null;
        }
    }

    // 日別サマリー更新
    updateDailySummary(data, record) {
        const dateKey = record.date;
        
        if (!data.dailySummary[dateKey]) {
            data.dailySummary[dateKey] = {
                date: dateKey,
                totalDownloads: 0,
                uniqueUsers: new Set(),
                uniqueStores: new Set(),
                byType: {},
                bySource: {},
                peakHour: null,
                hourlyDistribution: {}
            };
        }

        const summary = data.dailySummary[dateKey];
        summary.totalDownloads++;
        summary.uniqueUsers.add(record.userId);
        summary.uniqueStores.add(record.storeId);

        // タイプ別
        if (!summary.byType[record.type]) {
            summary.byType[record.type] = 0;
        }
        summary.byType[record.type]++;

        // ソース別
        if (!summary.bySource[record.source]) {
            summary.bySource[record.source] = 0;
        }
        summary.bySource[record.source]++;

        // 時間別分析
        const hour = new Date(record.timestamp).getHours();
        if (!summary.hourlyDistribution[hour]) {
            summary.hourlyDistribution[hour] = 0;
        }
        summary.hourlyDistribution[hour]++;

        // Set → Array変換（保存用）
        summary.uniqueUsers = Array.from(summary.uniqueUsers);
        summary.uniqueStores = Array.from(summary.uniqueStores);
    }

    // 月別サマリー更新
    updateMonthlySummary(data, record) {
        const monthKey = record.month;
        
        if (!data.monthlySummary[monthKey]) {
            data.monthlySummary[monthKey] = {
                month: monthKey,
                totalDownloads: 0,
                uniqueUsers: new Set(),
                uniqueStores: new Set(),
                dailyAverage: 0,
                peakDay: null,
                peakDayDownloads: 0,
                weekdayDistribution: {
                    0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0
                }
            };
        }

        const summary = data.monthlySummary[monthKey];
        summary.totalDownloads++;
        summary.uniqueUsers.add(record.userId);
        summary.uniqueStores.add(record.storeId);

        // 曜日別分析
        const weekday = new Date(record.timestamp).getDay();
        summary.weekdayDistribution[weekday]++;

        // 日平均計算
        const daysInMonth = new Date(record.timestamp).getDate();
        summary.dailyAverage = summary.totalDownloads / daysInMonth;

        // Set → Array変換
        summary.uniqueUsers = Array.from(summary.uniqueUsers);
        summary.uniqueStores = Array.from(summary.uniqueStores);
    }

    // ユーザー統計更新
    updateUserStats(data, record) {
        const userId = record.userId;
        
        if (!data.userStats[userId]) {
            data.userStats[userId] = {
                userId: userId,
                userName: record.userName,
                totalDownloads: 0,
                firstDownload: record.timestamp,
                lastDownload: record.timestamp,
                activedays: new Set(),
                storesUsed: new Set(),
                favoriteType: null,
                downloadsByType: {},
                downloadsByStore: {},
                monthlyDownloads: {}
            };
        }

        const userStat = data.userStats[userId];
        userStat.totalDownloads++;
        userStat.lastDownload = record.timestamp;
        userStat.activedays.add(record.date);
        userStat.storesUsed.add(record.storeId);

        // タイプ別
        if (!userStat.downloadsByType[record.type]) {
            userStat.downloadsByType[record.type] = 0;
        }
        userStat.downloadsByType[record.type]++;

        // 店舗別
        if (!userStat.downloadsByStore[record.storeId]) {
            userStat.downloadsByStore[record.storeId] = 0;
        }
        userStat.downloadsByStore[record.storeId]++;

        // 月別
        if (!userStat.monthlyDownloads[record.month]) {
            userStat.monthlyDownloads[record.month] = 0;
        }
        userStat.monthlyDownloads[record.month]++;

        // お気に入りタイプ計算
        userStat.favoriteType = Object.keys(userStat.downloadsByType).reduce((a, b) => 
            userStat.downloadsByType[a] > userStat.downloadsByType[b] ? a : b
        );

        // Set → Array変換
        userStat.activedays = Array.from(userStat.activedays);
        userStat.storesUsed = Array.from(userStat.storesUsed);
    }

    // 店舗統計更新
    updateStoreStats(data, record) {
        const storeId = record.storeId;
        
        if (!data.storeStats[storeId]) {
            data.storeStats[storeId] = {
                storeId: storeId,
                storeName: record.storeName,
                totalDownloads: 0,
                uniqueUsers: new Set(),
                firstDownload: record.timestamp,
                lastDownload: record.timestamp,
                downloadsByType: {},
                userActivity: {},
                monthlyDownloads: {},
                peakUsageDay: null
            };
        }

        const storeStat = data.storeStats[storeId];
        storeStat.totalDownloads++;
        storeStat.lastDownload = record.timestamp;
        storeStat.uniqueUsers.add(record.userId);

        // タイプ別
        if (!storeStat.downloadsByType[record.type]) {
            storeStat.downloadsByType[record.type] = 0;
        }
        storeStat.downloadsByType[record.type]++;

        // ユーザー活動
        if (!storeStat.userActivity[record.userId]) {
            storeStat.userActivity[record.userId] = 0;
        }
        storeStat.userActivity[record.userId]++;

        // 月別
        if (!storeStat.monthlyDownloads[record.month]) {
            storeStat.monthlyDownloads[record.month] = 0;
        }
        storeStat.monthlyDownloads[record.month]++;

        // Set → Array変換
        storeStat.uniqueUsers = Array.from(storeStat.uniqueUsers);
    }

    // データ取得
    getData() {
        try {
            const data = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
            
            // Set型のフィールドを復元
            this.restoreSets(data);
            
            return data;
        } catch (error) {
            console.error('統計データ取得エラー:', error);
            this.ensureStorageStructure();
            return this.getData();
        }
    }

    // Set型フィールドの復元
    restoreSets(data) {
        // 日別サマリー
        Object.values(data.dailySummary || {}).forEach(summary => {
            if (Array.isArray(summary.uniqueUsers)) {
                summary.uniqueUsers = new Set(summary.uniqueUsers);
            }
            if (Array.isArray(summary.uniqueStores)) {
                summary.uniqueStores = new Set(summary.uniqueStores);
            }
        });

        // 月別サマリー
        Object.values(data.monthlySummary || {}).forEach(summary => {
            if (Array.isArray(summary.uniqueUsers)) {
                summary.uniqueUsers = new Set(summary.uniqueUsers);
            }
            if (Array.isArray(summary.uniqueStores)) {
                summary.uniqueStores = new Set(summary.uniqueStores);
            }
        });

        // ユーザー統計
        Object.values(data.userStats || {}).forEach(userStat => {
            if (Array.isArray(userStat.activedays)) {
                userStat.activedays = new Set(userStat.activedays);
            }
            if (Array.isArray(userStat.storesUsed)) {
                userStat.storesUsed = new Set(userStat.storesUsed);
            }
        });

        // 店舗統計
        Object.values(data.storeStats || {}).forEach(storeStat => {
            if (Array.isArray(storeStat.uniqueUsers)) {
                storeStat.uniqueUsers = new Set(storeStat.uniqueUsers);
            }
        });
    }

    // データ保存
    saveData(data) {
        try {
            // Set型を配列に変換してから保存
            const saveData = JSON.parse(JSON.stringify(data, (key, value) => {
                if (value instanceof Set) {
                    return Array.from(value);
                }
                return value;
            }));

            localStorage.setItem(this.storageKey, JSON.stringify(saveData));
        } catch (error) {
            console.error('統計データ保存エラー:', error);
        }
    }

    // 統計データ取得（管理者ダッシュボード用）
    getStatistics(options = {}) {
        const data = this.getData();
        const {
            startDate,
            endDate,
            userId,
            storeId,
            groupBy = 'day' // day, week, month
        } = options;

        return {
            summary: this.calculateSummary(data, options),
            downloads: this.getFilteredDownloads(data, options),
            trends: this.calculateTrends(data, options),
            topUsers: this.getTopUsers(data, options),
            topStores: this.getTopStores(data, options),
            timeline: this.getTimeline(data, options)
        };
    }

    // サマリー計算
    calculateSummary(data, options) {
        const downloads = this.getFilteredDownloads(data, options);
        const uniqueUsers = new Set(downloads.map(d => d.userId));
        const uniqueStores = new Set(downloads.map(d => d.storeId));

        return {
            totalDownloads: downloads.length,
            uniqueUsers: uniqueUsers.size,
            uniqueStores: uniqueStores.size,
            averagePerDay: this.calculateDailyAverage(downloads),
            averagePerUser: downloads.length / Math.max(uniqueUsers.size, 1),
            mostActiveDay: this.findMostActiveDay(downloads),
            peakHour: this.findPeakHour(downloads)
        };
    }

    // フィルターされたダウンロードデータ取得
    getFilteredDownloads(data, options) {
        let downloads = data.downloads || [];

        if (options.startDate) {
            downloads = downloads.filter(d => d.date >= options.startDate);
        }
        if (options.endDate) {
            downloads = downloads.filter(d => d.date <= options.endDate);
        }
        if (options.userId) {
            downloads = downloads.filter(d => d.userId === options.userId);
        }
        if (options.storeId) {
            downloads = downloads.filter(d => d.storeId === options.storeId);
        }

        return downloads;
    }

    // トレンド計算
    calculateTrends(data, options) {
        const downloads = this.getFilteredDownloads(data, options);
        const groupedData = this.groupByPeriod(downloads, options.groupBy);

        const values = Object.values(groupedData);
        if (values.length < 2) {
            return { trend: 0, direction: 'stable' };
        }

        const recent = values.slice(-3).reduce((sum, v) => sum + v, 0) / 3;
        const previous = values.slice(-6, -3).reduce((sum, v) => sum + v, 0) / 3;
        
        if (previous === 0) {
            return { trend: recent > 0 ? 100 : 0, direction: recent > 0 ? 'up' : 'stable' };
        }

        const trendPercentage = ((recent - previous) / previous) * 100;
        const direction = trendPercentage > 5 ? 'up' : trendPercentage < -5 ? 'down' : 'stable';

        return { trend: trendPercentage, direction };
    }

    // 期間別グループ化
    groupByPeriod(downloads, groupBy) {
        const grouped = {};

        downloads.forEach(download => {
            let key;
            const date = new Date(download.timestamp);

            switch (groupBy) {
                case 'hour':
                    key = download.timestamp.substring(0, 13); // YYYY-MM-DDTHH
                    break;
                case 'day':
                    key = download.date;
                    break;
                case 'week':
                    const weekStart = new Date(date);
                    weekStart.setDate(date.getDate() - date.getDay());
                    key = weekStart.toISOString().split('T')[0];
                    break;
                case 'month':
                    key = download.month;
                    break;
                default:
                    key = download.date;
            }

            grouped[key] = (grouped[key] || 0) + 1;
        });

        return grouped;
    }

    // トップユーザー取得
    getTopUsers(data, options, limit = 10) {
        const userStats = Object.values(data.userStats || {});
        
        return userStats
            .sort((a, b) => b.totalDownloads - a.totalDownloads)
            .slice(0, limit)
            .map(user => ({
                userId: user.userId,
                userName: user.userName,
                totalDownloads: user.totalDownloads,
                activeDays: user.activedays ? user.activedays.size : 0,
                storesUsed: user.storesUsed ? user.storesUsed.size : 0,
                favoriteType: user.favoriteType,
                efficiency: user.totalDownloads / Math.max(user.activeDays || 1, 1),
                lastActive: user.lastDownload
            }));
    }

    // トップ店舗取得
    getTopStores(data, options, limit = 10) {
        const storeStats = Object.values(data.storeStats || {});
        
        return storeStats
            .sort((a, b) => b.totalDownloads - a.totalDownloads)
            .slice(0, limit)
            .map(store => ({
                storeId: store.storeId,
                storeName: store.storeName,
                totalDownloads: store.totalDownloads,
                uniqueUsers: store.uniqueUsers ? store.uniqueUsers.size : 0,
                averagePerUser: store.totalDownloads / Math.max(store.uniqueUsers?.size || 1, 1),
                lastActive: store.lastDownload
            }));
    }

    // タイムライン取得
    getTimeline(data, options) {
        const downloads = this.getFilteredDownloads(data, options);
        const grouped = this.groupByPeriod(downloads, options.groupBy || 'day');
        
        return Object.keys(grouped)
            .sort()
            .map(key => ({
                period: key,
                count: grouped[key],
                date: new Date(key)
            }));
    }

    // ユーティリティメソッド
    generateId() {
        return `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    getUserName(userId) {
        if (window.authSystem?.currentUser?.id === userId) {
            return window.authSystem.currentUser.username;
        }
        // デモ用のユーザー名取得
        const userMap = {
            'admin-001': 'admin',
            'manager-001': 'manager',
            'user-001': 'user'
        };
        return userMap[userId] || 'Unknown User';
    }

    getStoreName(storeId) {
        // 現在選択中の店舗から取得を試行
        if (window.imageSystem?.currentStore?.id === storeId) {
            return window.imageSystem.currentStore.name;
        }
        // デモ用の店舗名取得
        const storeMap = {
            'store-fashion-001': 'Fashion Boutique',
            'store-lifestyle-001': 'Lifestyle Gallery',
            'store-electronics-001': 'Tech Hub'
        };
        return storeMap[storeId] || 'Unknown Store';
    }

    calculateDailyAverage(downloads) {
        if (downloads.length === 0) return 0;
        
        const dates = [...new Set(downloads.map(d => d.date))];
        return downloads.length / Math.max(dates.length, 1);
    }

    findMostActiveDay(downloads) {
        const dayCount = {};
        downloads.forEach(d => {
            dayCount[d.date] = (dayCount[d.date] || 0) + 1;
        });
        
        return Object.keys(dayCount).reduce((a, b) => 
            dayCount[a] > dayCount[b] ? a : b, null
        );
    }

    findPeakHour(downloads) {
        const hourCount = {};
        downloads.forEach(d => {
            const hour = new Date(d.timestamp).getHours();
            hourCount[hour] = (hourCount[hour] || 0) + 1;
        });
        
        return Object.keys(hourCount).reduce((a, b) => 
            hourCount[a] > hourCount[b] ? a : b, null
        );
    }

    // 古いレコードのクリーンアップ
    cleanOldRecords() {
        const data = this.getData();
        const now = new Date();
        const sixMonthsAgo = new Date(now.setMonth(now.getMonth() - 6));
        
        // 6ヶ月以上古いレコードを削除
        const originalLength = data.downloads?.length || 0;
        if (data.downloads) {
            data.downloads = data.downloads.filter(d => 
                new Date(d.timestamp) > sixMonthsAgo
            );
        }

        // クリーンアップされた場合は保存
        if (originalLength !== (data.downloads?.length || 0)) {
            data.lastCleanup = new Date().toISOString();
            this.saveData(data);
            console.log(`統計データクリーンアップ完了: ${originalLength - (data.downloads?.length || 0)} レコード削除`);
        }
    }

    // エクスポート用データ生成
    exportData(format = 'json', options = {}) {
        const data = this.getData();
        const statistics = this.getStatistics(options);

        const exportData = {
            metadata: {
                exportDate: new Date().toISOString(),
                totalRecords: data.downloads?.length || 0,
                dateRange: {
                    start: options.startDate || null,
                    end: options.endDate || null
                }
            },
            summary: statistics.summary,
            downloads: statistics.downloads,
            userStats: Object.values(data.userStats || {}),
            storeStats: Object.values(data.storeStats || {}),
            timeline: statistics.timeline
        };

        switch (format) {
            case 'csv':
                return this.convertToCSV(exportData.downloads);
            case 'json':
            default:
                return JSON.stringify(exportData, null, 2);
        }
    }

    convertToCSV(downloads) {
        if (!downloads || downloads.length === 0) {
            return 'No data available';
        }

        const headers = ['日時', 'ユーザー', '店舗', 'ファイル名', 'タイプ', 'ソース'];
        const rows = downloads.map(d => [
            d.timestamp,
            d.userName,
            d.storeName,
            d.filename,
            d.type,
            d.source
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(field => `"${field}"`).join(','))
        ].join('\n');

        return '\ufeff' + csvContent; // UTF-8 BOM
    }
}

// アクティビティトラッカークラス
class ActivityTracker {
    constructor() {
        this.sessionStart = Date.now();
        this.activeTime = 0;
        this.lastActivity = Date.now();
        this.isActive = true;
        this.activityThreshold = 30000; // 30秒

        this.initializeTracking();
    }

    // トラッキング初期化
    initializeTracking() {
        // マウス・キーボードアクティビティ監視
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, () => this.recordActivity(), { passive: true });
        });

        // 定期的にアクティビティをチェック
        setInterval(() => this.checkActivity(), 1000);

        // ページ離脱時に保存
        window.addEventListener('beforeunload', () => this.saveActivity());
    }

    // アクティビティ記録
    recordActivity() {
        this.lastActivity = Date.now();
        if (!this.isActive) {
            this.isActive = true;
        }
    }

    // アクティビティチェック
    checkActivity() {
        const now = Date.now();
        if (now - this.lastActivity > this.activityThreshold) {
            if (this.isActive) {
                this.isActive = false;
            }
        } else {
            if (this.isActive) {
                this.activeTime += 1000; // 1秒追加
            }
        }
    }

    // アクティビティ保存
    saveActivity() {
        const sessionData = {
            userId: window.authSystem?.currentUser?.id || 'unknown',
            sessionStart: this.sessionStart,
            sessionEnd: Date.now(),
            activeTime: this.activeTime,
            totalTime: Date.now() - this.sessionStart
        };

        // ローカルストレージに保存
        const existingData = JSON.parse(localStorage.getItem('userActivity') || '[]');
        existingData.push(sessionData);
        
        // 最新50セッションのみ保持
        if (existingData.length > 50) {
            existingData.splice(0, existingData.length - 50);
        }
        
        localStorage.setItem('userActivity', JSON.stringify(existingData));
    }

    // 今日の稼働時間取得
    getTodayActiveTime() {
        const today = new Date().toDateString();
        const activities = JSON.parse(localStorage.getItem('userActivity') || '[]');
        
        return activities
            .filter(a => new Date(a.sessionStart).toDateString() === today)
            .reduce((total, a) => total + a.activeTime, 0) + this.activeTime;
    }
}