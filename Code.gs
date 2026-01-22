/**
 * カジパス料金見積もりツール - Google Apps Script
 * 
 * セットアップ手順：
 * 1. [Google Apps Script](https://script.google.com)にアクセス
 * 2. 新しいプロジェクトを作成
 * 3. このコードを貼り付ける
 * 4. デプロイ > 新しいデプロイ > 種類：ウェブアプリを選択
 * 5. 実行ユーザー：「自分」、アクセスできるユーザー：「全員」に設定
 * 6. デプロイしてURLを取得
 * 7. script.jsのGAS_WEB_APP_URLにそのURLを設定
 */

// メール送信先
const RECIPIENT_EMAIL = 'nozomidesign030829@gmail.com';

// メール件名
const EMAIL_SUBJECT = '【カジパス】お見積り依頼';

/**
 * POSTリクエストを受け取る関数
 */
function doPost(e) {
  try {
    Logger.log('=== リクエスト受信開始 ===');
    Logger.log('受信時刻: ' + new Date().toLocaleString('ja-JP'));
    
    // eがundefinedの場合の処理
    if (e === undefined || e === null) {
      Logger.log('警告: リクエストオブジェクトeがundefinedまたはnullです');
      Logger.log('これはテスト実行の場合に発生します。実際のウェブアプリからのリクエストではデータが含まれます。');
      // テスト実行の場合は、エラーを返さずにメッセージを返す
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'テスト実行のため、リクエストデータがありません。実際のウェブアプリからのリクエストで動作します。',
        timestamp: new Date().toLocaleString('ja-JP')
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    Logger.log('リクエストオブジェクトの型: ' + typeof e);
    try {
      Logger.log('リクエストオブジェクト: ' + JSON.stringify(e));
    } catch (stringifyError) {
      Logger.log('リクエストオブジェクトのJSON化に失敗: ' + stringifyError.toString());
    }
    
    // リクエストデータを取得（複数の形式に対応）
    let data = null;
    
    if (e && e.postData && e.postData.contents) {
      // 通常のPOSTリクエスト
      Logger.log('POSTデータを検出');
      Logger.log('postData.contentsの型: ' + typeof e.postData.contents);
      Logger.log('postData.contentsの内容（最初の200文字）: ' + String(e.postData.contents).substring(0, 200));
      
      try {
        // JSON文字列をパース
        if (typeof e.postData.contents === 'string') {
          data = JSON.parse(e.postData.contents);
        } else {
          // 既にオブジェクトの場合
          data = e.postData.contents;
        }
      } catch (parseError) {
        Logger.log('JSONパースエラー: ' + parseError.toString());
        Logger.log('パースしようとした内容: ' + String(e.postData.contents));
        throw new Error('JSONのパースに失敗しました: ' + parseError.toString());
      }
    } else if (e && e.parameter) {
      // URLパラメータ形式
      Logger.log('パラメータ形式を検出');
      data = e.parameter;
    } else if (e && typeof e === 'object') {
      // 直接オブジェクト形式
      Logger.log('直接オブジェクト形式を検出');
      data = e;
    } else {
      Logger.log('リクエストデータが見つかりません');
      Logger.log('eの型: ' + typeof e);
      Logger.log('eの内容: ' + JSON.stringify(e));
      throw new Error('リクエストデータがありません');
    }
    
    Logger.log('受信データ取得成功');
    Logger.log('データの型: ' + typeof data);
    Logger.log('データの内容: ' + JSON.stringify(data));
    Logger.log('コース: ' + (data.course || 'なし'));
    Logger.log('お名前: ' + (data.name || 'なし'));
    Logger.log('電話番号: ' + (data.phone || 'なし'));
    
    // データの検証
    if (!data) {
      Logger.log('エラー: データがnullまたはundefinedです');
      throw new Error('データがnullまたはundefinedです');
    }
    
    if (!data.course && !data.name) {
      Logger.log('警告: データが不完全です（コースと名前が両方ありません）');
      Logger.log('データ内容: ' + JSON.stringify(data));
      // 警告のみで続行（メール送信は実行）
    }
    
    // メール本文を作成
    const emailBody = createEmailBody(data);
    Logger.log('メール本文作成完了');
    
    // 写真の添付ファイルを準備
    const attachments = [];
    if (data.photos && data.photos.length > 0) {
      Logger.log('写真の数: ' + data.photos.length);
      data.photos.forEach((photo, index) => {
        try {
          // Base64データをBlobに変換
          const base64Data = photo.data.split(',')[1]; // data:image/jpeg;base64, の部分を除去
          const blob = Utilities.newBlob(Utilities.base64Decode(base64Data), photo.type, photo.name);
          attachments.push(blob);
          Logger.log('写真追加成功: ' + photo.name + ' (' + (blob.getBytes().length / 1024).toFixed(2) + 'KB)');
        } catch (error) {
          Logger.log('写真の処理エラー: ' + photo.name + ' - ' + error.toString());
        }
      });
    } else {
      Logger.log('写真なし');
    }
    
    // メール送信先を確認
    Logger.log('=== メール送信開始 ===');
    Logger.log('送信先メールアドレス: ' + RECIPIENT_EMAIL);
    Logger.log('メール件名: ' + EMAIL_SUBJECT);
    
    // メールを送信（写真を添付）
    const emailOptions = {
      to: RECIPIENT_EMAIL,
      subject: EMAIL_SUBJECT,
      body: emailBody
    };
    
    if (attachments.length > 0) {
      emailOptions.attachments = attachments;
      Logger.log('添付ファイル数: ' + attachments.length);
    }
    
    // メール送信実行
    MailApp.sendEmail(emailOptions);
    
    Logger.log('=== メール送信成功 ===');
    Logger.log('送信完了時刻: ' + new Date().toLocaleString('ja-JP'));
    
    // 成功レスポンス（no-corsモードでは返されないが、エラーハンドリング用）
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: 'メールが正常に送信されました',
      recipient: RECIPIENT_EMAIL,
      timestamp: new Date().toLocaleString('ja-JP')
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    // エラーをログに記録
    Logger.log('=== エラー発生 ===');
    Logger.log('エラーメッセージ: ' + error.toString());
    Logger.log('エラースタック: ' + error.stack);
    Logger.log('エラー発生時刻: ' + new Date().toLocaleString('ja-JP'));
    
    // エラーレスポンス
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString(),
      stack: error.stack,
      timestamp: new Date().toLocaleString('ja-JP')
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * GETリクエスト用（テスト用）
 */
function doGet(e) {
  return ContentService.createTextOutput('カジパス料金見積もりツール - Google Apps Script が正常に動作しています。');
}

/**
 * メール本文を作成
 */
function createEmailBody(data) {
  const timestamp = data.timestamp || new Date().toLocaleString('ja-JP');
  const course = data.course || '';
  const hours = data.hours || '';
  const date1 = data.date1 || '';
  const time1 = data.time1 || '';
  const date2 = data.date2 || '';
  const time2 = data.time2 || '';
  const date3 = data.date3 || '';
  const time3 = data.time3 || '';
  const request = data.request || '';
  const name = data.name || '';
  const phone = data.phone || '';
  const totalPrice = data.totalPrice || '';
  
  const body = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
【カジパス】お見積り依頼
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

送信日時：${timestamp}

【お客様情報】
お名前：${name}
電話番号：${phone}

【お見積り内容】
コース：${course}
利用時間：${hours}時間
見積り金額：${totalPrice}

【ご希望日・時間】
第1希望：${date1} ${time1}
第2希望：${date2} ${time2}
第3希望：${date3} ${time3}

【ご希望内容】
${request}

${data.photos && data.photos.length > 0 ? `\n【添付写真】\n${data.photos.length}枚の写真が添付されています。\n` : ''}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
※ 上記金額は税別表示です
※ 手数料・交通費込みの料金です
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `.trim();
  
  return body;
}

/**
 * テスト用関数
 */
function test() {
  const testData = {
    timestamp: new Date().toLocaleString('ja-JP'),
    course: 'お試しコース',
    hours: 2,
    date1: '2024-01-01',
    date2: '2024-01-02',
    date3: '2024-01-03',
    request: 'テスト用のご希望内容',
    name: 'テスト太郎',
    phone: '090-1234-5678',
    totalPrice: '¥4,000'
  };
  
  const mockEvent = {
    postData: {
      contents: JSON.stringify(testData)
    }
  };
  
  const result = doPost(mockEvent);
  Logger.log(result.getContent());
}
