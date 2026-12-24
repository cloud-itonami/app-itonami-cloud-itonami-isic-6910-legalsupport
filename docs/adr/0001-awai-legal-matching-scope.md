# ADR 0001: Awai の法律相談・弁護士マッチング（bot profile と Awai app）の範囲と規制の境界

- 状態: **Proposed**。D1–D8 は catalog と governor がすでに強制している安全側の制約だけ。owner は O1（2026-11-18、D9）と、
  O3・O7・O8 の技術部分・O9（2026-11-22）、公開範囲と無料モデル（2026-12-03）を決めた（D10）。
  O11（発信者情報開示の範囲）には 2026-11-22 に回答した（D11）。申立書の文面を作る形だけが残っている。
  O4・O5・O6 と O8 の法的な部分、O10 の外部弁護士レビューは owner の決定待ち。
- 日付: 2026-11-18（O1 の決定を 2026-11-18 に、O3・O7・O8 技術部分・O9 と 2026-12-03 の決定、O11 の回答を 2026-12-25 に追記）
- 追跡: Linear AWAI-3232（親 AWAI-3230）
- 後続: AWAI-3233（弁護士マッチング・書類支援の bot profile）、AWAI-3235（法律事務所業務の bot profile）、
  AWAI-3236（Tauri v3 Awai app）、AWAI-3238（Awai Android OS での受け入れ）

この文書は法的助言ではない。ここで「採る」と書くものは、この repo の法域カタログ
（`src/legalsupport/facts.cljk`）と governor がすでに実装している判定を、Awai の bot profile と
app にそのまま適用するという設計上の選択に限る。カタログにない法的判断はこの ADR では決めない。

## 背景

AWAI-3230 は、Itonami の bot profile が法律事務所の業務と、利用者と弁護士とのマッチングを行い、
利用者と弁護士が対応する Awai app（Tauri v3）を Awai Android OS 上で使うことを目標にしている。

この repo はその業務ロジックの土台になる。LegalSupportAdvisor ⊣ LegalSupportGovernor は、
法域カタログの判定を毎回の実行で hard check にし、紹介料を全法域で拒否し、
弁護士の精査を要する出力では「その法域の資格を持ち、自ら精査・修正した弁護士」の記録を要求する。

日本（JPN）についてカタログが今言っていること（2026-07-26 取得の一次資料に基づく）:

| 項目 | 判定 | 根拠（rule id） |
|---|---|---|
| `:mode/template-selection` | admissible（条件つき） | jpn.moj-ai-contract-guideline-2023 §3(1)イ |
| `:mode/document-assembly` | admissible（条件つき） | 同上 |
| `:mode/legal-analysis` | conditional | 同 §3、jpn.bengoshi-ho-72 |
| `:mode/lawyer-reviewed` | admissible | 同 §4(1)（弁護士が自ら精査・修正） |
| `:mode/inhouse-reviewed` | admissible | 同 §4(2) |
| `:mode/lawyer-directory` | **unsettled**（未検証） | なし。日弁連の業務広告規程と 72 条「周旋」を原典で未検証 |
| `:mode/referral-placement` | **prohibited** | jpn.bengoshi-ho-72（周旋を業とすること） |
| `:revenue/law-firm-saas-license` | admissible | ガイドライン §4(1) |
| `:revenue/none` | admissible（誘導・連動がない場合） | ガイドライン §1(1) |
| `:revenue/consumer-document-fee` | conditional | ガイドライン、jpn.gyoseishoshi-ho |
| `:revenue/consumer-subscription` | conditional | ガイドライン §1(2)ウ |
| `:revenue/directory-listing-flat` | unsettled | なし |
| `:revenue/per-referral-fee`・`:revenue/success-fee-share` | prohibited | 72 条、ガイドライン §1(2)イ |

**つまり、日本で「弁護士とのマッチング」として想像されやすい形（個別の相談を特定の弁護士へ取り次ぐ）は、
カタログ上すでに prohibited であり、弁護士の一覧を見せる形も unsettled である。**
この ADR はその判定を変えない。

## 決めること（設計上の選択。カタログの判定をそのまま使う）

### D1. bot がする範囲

- bot profile と app は、カタログが admissible とする service mode の中でだけ動く。
  JPN では template-selection・document-assembly、および弁護士が自ら精査・修正する
  lawyer-reviewed / inhouse-reviewed に限る。
- 個別事案に対する法的リスクの表示や修正案の提示（legal-analysis）は、JPN では lawyer-reviewed に
  載せない限り出さない。governor の `:admissibility` hold をそのまま使い、bot 側で緩めない。
- `:effect` は常に `:propose`。bot と app は提出・送達・支払いをしない（既存の hard check）。
- 紛争が生じている案件（事件性）は、どの mode でも資格確認済みの弁護士の精査なしに扱わない（既存の hard check）。

### D2. 紹介料

- `:revenue/per-referral-fee` と `:revenue/success-fee-share` は全法域で拒否する（既存の
  `forbidden-revenue-modes`）。Awai の経済圏（saifu・x402 など）に接続する場合も、
  弁護士への送客や受任に連動する支払いの経路は作らない。
- 収益 mode は store の operator 設定であり、advisor（LLM）や bot は選べない（既存の設計）。

### D3. 「マッチング」の扱い

- JPN では `:mode/referral-placement` を実装しない（カタログで prohibited）。
- JPN の `:mode/lawyer-directory` は、カタログで admissible になるまで実装しない（unsettled）。
- それまでの間、app が JPN で提供できるのは、**利用者が自分で選んだ弁護士へ、利用者自身の操作で
  相談資料を渡す**ことだけとする。owner はこの形の提供を 2026-11-18 に許可した（O1、D9 に条件）。
  この形が 72 条の「周旋」に当たらないかはカタログ上は未検証のままであり、D9 の条件はその判断を
  カタログに入れるものではない。
- 弁護士への紹介は、どの法域でも人の sign-off を必須にする（既存の ESCALATE）。

### D4. 法律事務所側の業務

- 日本で最も確実な経路は、弁護士・弁護士法人が自ら精査・修正する方法で使うツールとしての提供
  （`:revenue/law-firm-saas-license`、ガイドライン §4(1)）である。AWAI-3235 の法律事務所業務の
  bot profile は、この前提で事務所内のツールとして設計する。
- 案件・顧客・利益相反確認の業務ロジックは、事務所自身の案件管理を扱う
  `cloud-itonami-isco-2611` との分担を AWAI-3235 で決める。旧 `lawfirm-admin` / `lawyer` の
  Cloudflare Worker と外部 MCP router への転送は移さない。

### D5. 弁護士の資格確認

- 精査する弁護士は、`cloud-itonami-licensed-operator` の検査
  （`:req/licence-verified`・`:req/same-jurisdiction`・`:req/personally-decided`）を通す（既存）。
- 資格を Awai の credential として持つ形は AWAI-344（資格者モデル）に合わせる。
- 何をもって「資格確認済み」とするか（登録番号の照合元、確認の頻度、懲戒・登録抹消の反映）は
  **Owner 決定待ち（O4）**。照合元として使える公式の API があるかは未確認（unknown）。

### D6. データの分類と保存先

| データ分類 | 例 | 保存先 |
|---|---|---|
| `legal.consultation` | 相談内容、事情の経緯、相手方の情報 | 利用者の端末（ブラウザ・app）だけ |
| `legal.document` | 生成した書類、弁護士の修正版 | 利用者または事務所の端末だけ |
| `legal.matter` / `legal.client` | 事務所の案件・顧客、利益相反確認の記録 | 事務所の端末だけ |
| `person.contact` | 利用者・弁護士の連絡先 | 端末だけ |
| `legal.audit` | governor の判定と引用、精査の記録 | 端末（共有するかは別の同意） |
| `credential.lawyer` | 弁護士の登録番号・所属会・確認結果 | 端末（形式は AWAI-344） |

- app origin は静的配布だけを行い、これらのデータを受け取らない（共有アーキテクチャ契約）。
- 保存期間と削除は D10 の O8（技術部分）のとおり。守秘義務の範囲と事務所間の受け渡しは **Owner 決定待ち（O8 の法的な部分）**。

### D7. 外部操作の一覧

すべて `kotoba.app.client-runtime.v1` の `each-operation` 同意を要し、承認 1 回で 1 操作だけを許す。
endpoint origin が「未定」の操作は、決まるまで descriptor に宣言しない（fail closed）。

| # | 操作 | service | endpoint origin | data categories | 状態 |
|---|---|---|---|---|---|
| X1 | 利用者が選んだ弁護士へ相談資料を送る | 未定（メール、Awai の通信など） | 未定 | `legal.consultation`、`legal.document`、`person.contact` | O1 は許可済み（D9）。service と endpoint origin が決まるまで宣言しない |
| X2 | 弁護士の資格を照合する | 未定 | 未定 | `credential.lawyer` | **O4 が決まるまで宣言しない** |
| X3 | 弁護士が修正版を利用者へ返す | X1 と同じ経路 | 未定 | `legal.document` | X1 と同じ |
| X4 | 推論（下書きの生成） | 端末内推論が既定 | なし（端末内） | `legal.consultation` | 端末内は外部操作ではない |
| X5 | リモート推論 | 利用者が選んだ推論 service | 利用者が選ぶ | `legal.consultation` | 別の新しい同意が要る。モデルの取得の同意で代えない |
| X6 | 法令・判例の参照 | 法令 app（AWAI-3132）のデータ | 法令 app の宣言に従う | なし（公開データ） | 法令 app 側で扱う |

### D8. 最初の法域

- カタログ上、法律事務所向けの製品は JPN、利用者が直接使う製品は GBR（England & Wales）が最も広い。
- 最初の法域は **JPN のみ**（O7、2026-11-22。D10）。GBR は後にする。

### D9. 利用者が選んだ弁護士への送付（O1 の決定、2026-11-18）

owner（Jun）は 2026-11-18 に、JPN で「利用者が自分で選んだ弁護士へ、利用者自身の操作で相談資料を
渡す」形を提供すると決めた。これは owner の決定であり、カタログの判定（一次資料に基づく verdict）
ではない。カタログには対応する service mode を追加しない。送付は bot の service mode ではなく、
利用者が app で行う外部操作（X1・X3）として扱う。

提供は次の条件の中に限る。どれかを外す変更は、周旋（`:mode/referral-placement`、JPN で prohibited）や
弁護士一覧（`:mode/lawyer-directory`、unsettled、O9）に近づくため、この決定の範囲外とする。

1. 送付先の弁護士は利用者が自分で指定する（連絡先を利用者が入力する、または利用者がすでに持っている）。
   app と bot は、送付先の候補を挙げる・順位をつける・推薦する・一覧から選ばせることをしない。
2. 送付は利用者自身の操作で、1 件ごとに `each-operation` 同意を取る。bot は送付しない（`:effect :propose` のまま）。
3. 送付にも受任にも連動する支払いを、誰からも受けない（D2）。弁護士から掲載料・利用料を受ける経路も作らない
   （O2 が決まるまで）。
4. 送る資料は、利用者が送付前に確認した `legal.consultation`・`legal.document`・`person.contact` に限る。
5. 返送（X3）は、送付を受けた弁護士から利用者へ、同じ経路で戻るものに限る。

X1・X3 の service と endpoint origin は、この決定では決めない。AWAI-3236 で決めて ADR の D7 に書き、
それまで descriptor に宣言しない（fail closed）。公開の前に外部の弁護士のレビューを受けるかは O10 のまま。

### D10. 2026-11-22 と 2026-12-03 の決定

owner の決定を、AWAI-3232 のコメントからここへ写した。カタログの判定（一次資料に基づく verdict）は変えない。

**O7 最初の法域（2026-11-22）**: JPN のみ。カタログと O5・O6・O9 がすべて日本法のため。

**O8 の技術部分（2026-11-22）**: 相談メモと証拠ファイルは利用者の端末の中だけに暗号化して保存する。
保存期間は利用者が決める（既定は「利用者が消すまで」）。端末からの一括削除をつける。同期とサーバー保存はしない。

**O3 operator（2026-11-22）**: いまは運用しない。開発と非公開の検証だけにし、料金、外部の利用者、実在の第三者の事案を扱わない。
公開するときは法律事務所が operator になり、Kotoba Labs は定額 SaaS の提供者になる。
Kotoba Labs が operator になり提携弁護士が責任を負う形はとらない。

**O9 弁護士一覧（2026-11-22）**: 事務所をまたぐ一覧は作らない。1 つの事務所テナントの中の所属弁護士の一覧だけを認める
（D9 の条件 1 の唯一の例外）。

- 出す項目: 氏名、所属弁護士会、登録番号（O4 で確認済みのもの）、事務所の名前と所在地、取扱分野、事実で確かめられる経歴。
- 並べ方: 五十音順などに固定する。
- 出さないもの: 勝訴率、件数、比較、順位、口コミ、評価、「専門」の表示。
- 項目と文言は、O10 のレビューで業務広告規程の原文に照らして確認する。

**公開範囲（2026-12-03）**: Soudan と Bengoshi は、自己整理メモと公的な検索案内だけで公開する。
実在の弁護士の登録、個別の法的判断、書類の作成は、外部弁護士のレビューの後にする。

**無料モデル（2026-12-03、O2 のうち公開分）**: 利用者にも弁護士にも無料。紹介料、広告、有料 SaaS への結び付けを設けない。

**推論（2026-12-03）**: 端末内を既定にする。murakumo.cloud へ送るときは毎回同意を取り、匿名化の注意と、
実際の処理国・保持条件を送信前に示す。

**表示する運営者（2026-12-03）**: Awai Network LLC と国内の問い合わせ窓口。

### D11. 発信者情報開示の範囲（O11 の回答、2026-11-22）

投稿者を調べるための発信者情報開示（情報流通プラットフォーム対処法）を、app と bot でどこまで扱うか。
owner の回答を AWAI-3505 のコメントからそのまま写す。カタログの判定は変えない。

> - 発信者情報開示の申立書の文面は作る。ただし作る形（O6 の線引き: Kotoba Labs が運営する段階で bot が裁判所に出す書類を書き上げると司法書士法 73 条・弁護士法 72 条に当たるおそれ）はオーナーに確認中。返事が来るまで、文面の生成は実装しても公開配布はしない。
> - そのほかは進めてよい: 相談メモの拡張（「弁護士に見せるための一覧」、bot は侵害や 5 条 1 項の判断をしない）、期限は「目安・各社による」と出典・取得日つきで書く（残り日数の計算はしない）、証拠ファイルは端末内だけ（取得日時・URL・hash を記録、加工・外部共有なし）、Government Request Portal は利用者の画面に出さない（#9110 と各都道府県警の窓口、各社の請求フォーム、裁判所の開示命令、法務局、違法・有害情報相談センターを示す）、一次資料は lawId・最終改正・取得日つきでカタログに入れる。

残っていること:

- 申立書の文面を作る形。O6 と一緒に owner が決める。決まるまで文面を作る機能は公開しない。
- D10 の公開範囲（2026-12-03）でも、書類の作成は外部弁護士のレビュー（O10）の後になる。

2026-12-25 の時点で、文面を作る機能は実装していない。`apps/soudan` は文面を作らず、東京地方裁判所の公式書式のページを案内する。
回答のうち先に進めてよい部分は、カタログ（この repo の PR #6）と相談メモ（`network-awai/awai-os` の PR #424）に入っている。
PR #424 は画像そのものを保存せず、名前・大きさ・取得日時・SHA-256 だけを記録する。

## Owner 決定待ち

ここに挙げた項目は、この ADR では決めない。決まるまで後続の issue は該当する機能を実装しない
（または宣言しない）。法的な判断を要する項目は、弁護士への確認を前提にする。

| # | 決めること | 決まるまで止まるもの |
|---|---|---|
| ~~O1~~ | **決定済み（2026-11-18、D9）**: JPN で利用者が自分で選んだ弁護士へ、利用者の操作で資料を渡す形を提供する | — |
| O2 | 公開分は **無料で決定（2026-12-03、D10）**。残り: 法律事務所向け定額 SaaS と Awai の経済圏との接続 | 課金に関わるすべて |
| ~~O3~~ | **決定済み（2026-11-22、D10）** | 公開配布は O10 まで止める（AWAI-3238） |
| O4 | 弁護士の資格確認の照合元・頻度・失効の反映 | X2、lawyer-reviewed の実運用 |
| O5 | 弁護士法 27 条（非弁提携）の原文と射程（カタログの known-gaps） | 事務所との提携の形 |
| O6 | 行政書士法・司法書士法の独占業務と、官公署・登記・裁判所提出書類の扱い | 該当する書類の生成 |
| ~~O7~~ | **決定済み（2026-11-22、D10）**: JPN のみ | — |
| O8 | 技術部分は**決定済み（2026-11-22、D10）**。残り: 守秘義務の範囲と事務所間の受け渡し | データの共有・同期 |
| ~~O9~~ | **決定済み（2026-11-22、D10）**: 事務所の中の一覧だけ | 項目と文言の確認は O10 |
| O10 | 外部の弁護士のレビュー（依頼先、費用、契約名義） | D10 の公開範囲を超える機能 |
| O11 | 回答済み（2026-11-22、D11）。残り: 発信者情報開示の申立書の文面を作る形（O6 と一緒に決める） | 申立書の文面を作る機能の公開 |

## 結果

- 後続の issue は、この ADR の D1〜D8 を前提に作り、O1〜O11 に当たる機能は決定まで実装しない。
- AWAI-3233 の負の対照には、法的判断を求める入力、紹介料を含む収益 mode、JPN での referral-placement を含める。
- カタログが変わったとき（再検証、法域の追加）は、この ADR の表を更新する。

## 調査中に見つけた食い違い（報告のみ、この PR では直さない）

- `src/legalsupport/facts.cljk` の JPN `:jurisdiction/known-gaps` は
  「行政書士法1条の2/19条、司法書士法3条の原文が未取得」としているが、同じファイルの
  `jpn.gyoseishoshi-ho` と `jpn.shihoshoshi-ho-3` は `:rule/verification :primary-source-read`
  （2026-07-26 取得）になっている。README も 2026-07-26 に取得したと書いている。known-gaps の記述が古い可能性がある。
- 最新 commit（5cfff93）の題は「CLAUDE.md を AGENTS.md へ統合」だが、この repo には
  AGENTS.md も CLAUDE.md もない（その commit の変更は `src/legalsupport/actor.cljk` と `store.cljk` だけ）。
