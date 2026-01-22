// 料金設定（税別・交通費・手数料込み）
const PRICING = {
    trial: {
        // お試しコース：1時間あたり2,000円（税別・交通費・手数料込み）
        hourlyRate: 2000,
        minHours: 2
    },
    regular: {
        // 定期コース：1時間あたり2,000円（税別・交通費・手数料込み）、12ヶ月定期・月1回
        hourlyRate: 2000,
        minHours: 2
    },
    spot: {
        // スポットコース：1時間あたり2,500円（税別・手数料・交通費込み）
        hourlyRate: 2500,
        minHours: 2
    }
};

// DOM要素の取得
const courseInputs = document.querySelectorAll('input[name="course"]');
const hoursInputs = document.querySelectorAll('input[name="hours"]');
const totalPriceEl = document.getElementById('totalPrice');
const estimateForm = document.getElementById('estimateForm');
const photoInput = document.getElementById('photos');
const photoPreview = document.getElementById('photoPreview');

// 選択された写真を保存
let selectedPhotos = [];

// コース選択時の処理
courseInputs.forEach(input => {
    input.addEventListener('change', () => {
        updateEstimate();
    });
});

// 時間選択時の処理
hoursInputs.forEach(input => {
    input.addEventListener('change', () => {
        validateHours();
        updateEstimate();
    });
});


// 時間のバリデーション
function validateHours() {
    const selectedCourse = document.querySelector('input[name="course"]:checked');
    const selectedHours = parseInt(document.querySelector('input[name="hours"]:checked')?.value || 0);
    
    if (!selectedCourse || !selectedHours) return;
    
    const course = selectedCourse.value;
    let minHours = 0;
    
    if (course === 'trial') {
        minHours = PRICING.trial.minHours;
    } else if (course === 'regular') {
        minHours = PRICING.regular.minHours;
    } else if (course === 'spot') {
        minHours = PRICING.spot.minHours;
    }
    
    // 最小時間未満の場合は警告を表示
    if (selectedHours < minHours) {
        alert(`${getCourseName(course)}は最低${minHours}時間からご利用いただけます。`);
        // 最小時間に設定
        document.querySelector(`input[name="hours"][value="${minHours}"]`).checked = true;
    }
}

// コース名を取得
function getCourseName(course) {
    const names = {
        trial: 'お試しコース',
        regular: '定期コース',
        spot: 'スポットコース'
    };
    return names[course] || '';
}

// 見積り金額を計算・更新
function updateEstimate() {
    const selectedCourse = document.querySelector('input[name="course"]:checked');
    const selectedHours = parseInt(document.querySelector('input[name="hours"]:checked')?.value || 0);
    
    if (!selectedCourse || !selectedHours) {
        totalPriceEl.textContent = '¥0';
        return;
    }
    
    const course = selectedCourse.value;
    let total = 0;
    
    if (course === 'trial') {
        // お試しコース：1時間あたり2,000円（税別・交通費・手数料込み）
        total = PRICING.trial.hourlyRate * selectedHours;
    } else if (course === 'regular') {
        // 定期コース：1時間あたり2,000円（税別・交通費・手数料込み）
        total = PRICING.regular.hourlyRate * selectedHours;
    } else if (course === 'spot') {
        // スポットコース：1時間あたり2,500円（税別・手数料・交通費込み）
        total = PRICING.spot.hourlyRate * selectedHours;
    }
    
    // 金額をフォーマットして表示
    totalPriceEl.textContent = formatPrice(total);
}

// 金額をフォーマット
function formatPrice(price) {
    return '¥' + price.toLocaleString('ja-JP');
}

// Google Apps ScriptのWebアプリURL（ここにあなたのGASのURLを設定してください）
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbykzfvwhOGuOBYSN7zP_lsGXkJNhOiO18BPG2svx-J5TBVn7kdrRGHJnbzzgeDd2Rb6/exec';

// フォーム送信時の処理
estimateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // バリデーション
    const selectedCourse = document.querySelector('input[name="course"]:checked');
    const selectedHours = parseInt(document.querySelector('input[name="hours"]:checked')?.value || 0);
    
    if (!selectedCourse) {
        alert('コースを選択してください。');
        return;
    }
    
    if (!selectedHours) {
        alert('利用時間を選択してください。');
        return;
    }
    
    // 時間のバリデーション
    validateHours();
    
    // フォームデータを取得
    const formData = {
        course: getCourseName(selectedCourse.value),
        hours: selectedHours,
        date1: document.getElementById('date1').value,
        time1: document.getElementById('time1').value,
        date2: document.getElementById('date2').value,
        time2: document.getElementById('time2').value,
        date3: document.getElementById('date3').value,
        time3: document.getElementById('time3').value,
        request: document.getElementById('request').value,
        name: document.getElementById('name').value,
        phone: document.getElementById('phone').value,
        totalPrice: totalPriceEl.textContent,
        timestamp: new Date().toLocaleString('ja-JP'),
        photos: selectedPhotos // 写真データを追加
    };
    
    // 見積り内容を表示
    const photoInfo = selectedPhotos.length > 0 
        ? `\n【添付写真】${selectedPhotos.length}枚\n` 
        : '';
    
    const estimateText = `
お見積り内容

【コース】${formData.course}
【利用時間】${formData.hours}時間
【ご希望日・時間】
  第1希望：${formData.date1} ${formData.time1}
  第2希望：${formData.date2} ${formData.time2}
  第3希望：${formData.date3} ${formData.time3}
【ご希望内容】${formData.request}
【お名前】${formData.name}
【電話番号】${formData.phone}
${photoInfo}
【お見積り金額】
合計（税別・交通費・手数料込み）：${formData.totalPrice}

※ 上記金額は税別表示です
※ 手数料・交通費込みの料金です
    `;
    
    // 確認ダイアログ
    if (!confirm('以下の内容でお見積りを送信しますか？\n\n' + estimateText)) {
        return;
    }
    
    // 送信ボタンを無効化
    const submitBtn = document.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = '送信中...';
    
    // GAS URLが設定されているか確認
    if (!GAS_WEB_APP_URL || GAS_WEB_APP_URL === 'YOUR_GAS_WEB_APP_URL_HERE') {
        alert('エラー：Google Apps ScriptのURLが設定されていません。\n\n設定方法：\n1. Google Apps Scriptでコードをデプロイ\n2. script.jsのGAS_WEB_APP_URLにデプロイURLを設定\n\n詳細は「GAS設定手順.md」を参照してください。');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        return;
    }
    
    try {
        console.log('=== 送信開始 ===');
        console.log('GAS URL:', GAS_WEB_APP_URL);
        console.log('送信データ:', {
            course: formData.course,
            hours: formData.hours,
            name: formData.name,
            phone: formData.phone,
            photos: formData.photos ? formData.photos.length + '枚' : '0枚'
        });
        
        // Google Apps Scriptに送信
        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
            redirect: 'follow'
        });
        
        console.log('=== 送信リクエスト完了 ===');
        console.log('注意：no-corsモードのため、レスポンスは確認できません');
        console.log('GASの実行ログで送信状況を確認してください');
        
        // 少し待ってから成功メッセージを表示（GASの処理時間を考慮）
        setTimeout(() => {
            alert('お見積りを送信しました。\n\n送信先：nozomidesign030829@gmail.com\n\n※ メールが届かない場合：\n1. スパムフォルダを確認\n2. Google Apps Scriptの実行ログを確認\n3. GAS設定手順.mdを参照\n\n担当者よりご連絡いたします。');
            estimateForm.reset();
            selectedPhotos = [];
            updatePhotoPreview();
            updateEstimate();
        }, 1000);
        
    } catch (error) {
        console.error('=== 送信エラー ===');
        console.error('エラー詳細:', error);
        console.error('エラーメッセージ:', error.message);
        console.error('エラースタック:', error.stack);
        
        alert('送信に失敗しました。\n\nエラー内容：' + error.message + '\n\n【確認事項】\n1. Google Apps ScriptのURLが正しく設定されているか\n2. URLの末尾に /exec が付いているか\n3. インターネット接続が正常か\n4. ブラウザのコンソール（F12）でエラーを確認\n\n【デバッグ方法】\n1. ブラウザのコンソール（F12）を開く\n2. 「送信開始」のログを確認\n3. Google Apps Scriptの実行ログを確認\n\n詳細は「GAS設定手順.md」を参照してください。');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

// 写真アップロードの処理
photoInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    
    // ファイルサイズチェック（5MB制限）
    const maxSize = 5 * 1024 * 1024; // 5MB
    const validFiles = files.filter(file => {
        if (file.size > maxSize) {
            alert(`${file.name} は5MBを超えています。別の写真を選択してください。`);
            return false;
        }
        return true;
    });
    
    // 選択されたファイルを追加
    validFiles.forEach(file => {
        if (!selectedPhotos.find(p => p.name === file.name && p.size === file.size)) {
            const reader = new FileReader();
            reader.onload = (event) => {
                selectedPhotos.push({
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    data: event.target.result // Base64データ
                });
                updatePhotoPreview();
            };
            reader.readAsDataURL(file);
        }
    });
});

// 写真プレビューの更新
function updatePhotoPreview() {
    photoPreview.innerHTML = '';
    
    selectedPhotos.forEach((photo, index) => {
        const photoItem = document.createElement('div');
        photoItem.className = 'photo-item';
        
        const img = document.createElement('img');
        img.src = photo.data;
        img.alt = photo.name;
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'photo-remove';
        removeBtn.textContent = '×';
        removeBtn.type = 'button';
        removeBtn.onclick = () => {
            selectedPhotos.splice(index, 1);
            updatePhotoPreview();
            updatePhotoInput();
        };
        
        const photoName = document.createElement('div');
        photoName.className = 'photo-name';
        photoName.textContent = photo.name.length > 20 ? photo.name.substring(0, 20) + '...' : photo.name;
        
        photoItem.appendChild(img);
        photoItem.appendChild(removeBtn);
        photoItem.appendChild(photoName);
        photoPreview.appendChild(photoItem);
    });
}

// 写真入力フィールドの更新
function updatePhotoInput() {
    // データ転送オブジェクトを作成してファイルリストを更新
    const dt = new DataTransfer();
    // 実際のファイルオブジェクトは保持できないため、選択状態をリセット
    photoInput.value = '';
}

// 写真をBase64からBlobに変換（GAS送信用）
function base64ToBlob(base64, mimeType) {
    const byteCharacters = atob(base64.split(',')[1]);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
}

// 初期化
updateEstimate();
