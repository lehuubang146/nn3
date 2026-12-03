---
name: secure-coding-checklist
description: Checklist bảo mật bắt buộc khi viết, sửa, hoặc review code — đặc biệt là code do AI tạo ra. Dùng skill này TRƯỚC khi tạo endpoint mới, TRƯỚC khi commit, và TRƯỚC khi deploy. Bao gồm 7 lỗi bảo mật phổ biến nhất trong các app "vibe coded": lộ secret trong code, fake security (thiếu authorization ở server), IDOR/data leak, thiếu error tracking, backup chưa test restore, payment tin tưởng dữ liệu do client gửi lên, và AI sửa code ngầm không kiểm soát. Luôn tham khảo skill này khi người dùng nói "check bảo mật", "audit security", "app có an toàn không", "review code trước khi launch", hoặc bất cứ khi nào tạo route/endpoint mới liên quan đến auth, dữ liệu user, hoặc thanh toán.
---

# 🔒 Security Checklist cho AI Coding Agents

## Mục đích

File này là **luật bắt buộc**, không phải gợi ý. AI agent (Claude Code, Cursor, Copilot, v.v.) khi viết hoặc sửa code cho một sản phẩm thật (có user thật, dữ liệu thật, tiền thật) phải tự động áp dụng các nguyên tắc dưới đây — **không cần đợi người dùng nhắc**.

Nguyên tắc gốc: **AI không dùng UI, hacker cũng vậy.** Mọi thứ chỉ được chặn ở giao diện (ẩn nút, disable field, redirect trang) đều coi như **không có bảo mật**. Bảo mật thật luôn nằm ở server.

Trước khi merge/deploy bất kỳ tính năng nào chạm vào **auth, dữ liệu user, hoặc tiền**, agent phải tự chạy qua 7 mục bên dưới và mục "Master Checklist" ở cuối file.

---

## 1. Secret không được nằm trong code

### Vấn đề
API key, password, token bị hardcode trong source, bị commit lên git, hoặc bị đưa vào bundle frontend (nơi ai cũng đọc được bằng DevTools → Sources hoặc View Source).

### Vì sao nguy hiểm
- Bundle frontend là **public**. Bất kỳ ai cũng tải về và đọc được toàn bộ JS đã build.
- Git lưu lịch sử vĩnh viễn — xoá file ở commit sau **không xoá được** secret khỏi lịch sử.
- Một secret lộ ra ngoài (kể cả trong repo private trên GitHub) phải coi như đã bị đánh cắp.

### 🚩 Dấu hiệu đang dính lỗi
```bash
grep -rniE "(sk-|api[_-]?key|secret|password|token)\s*[:=]\s*['\"][A-Za-z0-9_\-]{16,}" \
  --include="*.{js,ts,jsx,tsx,py,json,env}" .
```
Nếu lệnh này ra kết quả trong code (không phải trong `.env`) → **đang leak**.

### Cách fix triệt để
1. **Tất cả secret → environment variables**, đọc qua `process.env.X` (Node) hay tương đương, không bao giờ hardcode.
2. `.env` phải nằm trong `.gitignore` **ngay từ commit đầu tiên**. Tạo `.env.example` chỉ chứa tên biến + giá trị giả để làm tài liệu.
3. **Frontend chỉ được chứa key public/publishable** (vd Stripe publishable key, Supabase anon key + RLS). Bất kỳ secret key nào (Stripe secret key, service role key, DB password) chỉ được dùng ở server, không bao giờ đưa vào biến có prefix expose-ra-browser (`NEXT_PUBLIC_*`, `VITE_*`, `REACT_APP_*`).
4. Production: dùng secret manager thật (Vercel/Netlify Environment Variables, AWS Secrets Manager, Google Secret Manager, Doppler, 1Password) — không copy-paste secret vào CI config dạng plaintext nếu tránh được.
5. **Nếu đã lỡ leak:**
   - Revoke/rotate key đó **ngay lập tức** ở dashboard của provider (xoá code không đủ — key cũ vẫn còn hiệu lực cho tới khi bị thu hồi).
   - Xoá secret khỏi lịch sử git bằng `git filter-repo` hoặc BFG Repo-Cleaner, sau đó force-push và yêu cầu mọi người clone lại repo.
6. Gắn pre-commit hook chặn secret trước khi commit: `gitleaks protect` hoặc `git-secrets` qua Husky.
7. Bật secret scanning trên CI/CD (GitHub Advanced Security, hoặc gitleaks action) để chặn ở pull request.

### Checklist
- [ ] `.env` trong `.gitignore`, có `.env.example` không chứa giá trị thật
- [ ] Không có secret nào trong code frontend (chỉ public key)
- [ ] Secret production nằm trong secret manager, không hardcode trong CI config
- [ ] Pre-commit hook + CI secret scanning đã bật
- [ ] Nếu từng leak: đã rotate key + clean git history

---

## 2. Fake Security — Authorization phải nằm ở server

### Vấn đề
Ẩn nút, disable field, redirect ở route guard phía client bị nhầm là "đã bảo mật". Thực chất đó chỉ là UX.

### Vì sao nguy hiểm
Hacker không click nút trên UI của bạn. Họ mở DevTools → Network, copy request, sửa lại bằng Postman/curl và gọi thẳng API. Nếu server không tự kiểm tra quyền, request đó vẫn chạy y như một user hợp lệ.

### 🚩 Cách tự kiểm tra
Với **mỗi** endpoint: gọi trực tiếp bằng curl/Postman, không qua UI, dùng token của một user thường, thử gọi các action đáng lẽ chỉ admin mới làm được. Nếu thành công → lỗi.

### Cách fix triệt để
1. **Authentication** (xác minh danh tính, "bạn là ai") tách biệt với **Authorization** (xác minh quyền, "bạn được làm gì") — cả hai đều bắt buộc trên server, cho **mọi** endpoint không phải public.
2. Role/quyền của user phải được **tra từ database** dựa trên identity đã xác thực (từ token đã verify chữ ký), **không bao giờ** lấy từ field do client gửi lên (`req.body.role`, `req.body.isAdmin`...).
3. Dùng middleware tập trung thay vì check quyền rải rác từng chỗ — giảm khả năng quên check ở route mới.
4. Nguyên tắc **deny-by-default**: mặc định từ chối, chỉ cho phép khi có rule tường minh.

```js
// Middleware xác thực — verify token, KHÔNG tin bất cứ gì client tự khai
function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = verifyJwt(token); // giải mã + verify chữ ký, lấy user id
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Middleware phân quyền — role lấy từ DB, KHÔNG lấy từ req.body
// Lưu ý: hàm factory KHÔNG được đánh dấu async — nếu đánh dấu async,
// requireRole('admin') sẽ trả về một Promise thay vì hàm middleware,
// khiến Express báo lỗi "callback function required" ngay khi đăng ký route.
function requireRole(role) {
  return async (req, res, next) => {
    const dbUser = await db.users.findById(req.user.id);
    if (dbUser.role !== role) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

app.delete('/api/users/:id', requireAuth, requireRole('admin'), deleteUserHandler);
```

5. Viết test tự động: với mỗi route được bảo vệ, test rằng user không đủ quyền nhận về 401/403, không lọt qua.

### Checklist
- [ ] Mọi endpoint không public đều có check auth + authorization ở server
- [ ] Role/quyền luôn lấy từ DB qua identity đã verify, không lấy từ payload client
- [ ] Đã thử gọi API trực tiếp (curl/Postman) bỏ qua UI để kiểm tra
- [ ] Có middleware tập trung, không check quyền rải rác copy-paste

---

## 3. Data leak / IDOR (Insecure Direct Object Reference)

### Vấn đề
User A xem được dữ liệu của User B chỉ bằng cách đổi ID trong URL/request (`/api/orders/123` → `/api/orders/124`).

### Vì sao nguy hiểm
Đây là lỗi **phổ biến nhất** nhưng **ít bị test nhất**, vì app vẫn "chạy đúng" với chính chủ — chỉ lộ khi có người cố tình đổi ID. Khai thác cực dễ: chỉ cần for-loop ID là vét được toàn bộ dữ liệu user khác.

### 🚩 Cách tự kiểm tra (bắt buộc trước khi launch)
1. Tạo 2 account test: A và B.
2. Lấy một resource ID (order, profile, file...) thuộc về A.
3. Đăng nhập bằng B, gọi API lấy resource đó bằng ID của A.
4. Nếu lấy được dữ liệu → **toang**, phải fix ngay.

Làm việc này cho **mọi** loại resource: order, message, file upload, invoice, cả resource lồng nhau (`/api/orders/123/items`).

### Cách fix triệt để
1. Mọi query lấy resource theo ID **phải kèm điều kiện owner** trong cùng câu query:

```js
// SAI — chỉ check ID, không check chủ sở hữu
const order = await db.orders.findById(req.params.id);

// ĐÚNG — filter theo cả ID và user hiện tại
const order = await db.orders.findOne({
  id: req.params.id,
  userId: req.user.id,
});
if (!order) return res.status(404).json({ error: 'Not found' }); // không tiết lộ resource có tồn tại hay không
```

2. Nếu dùng **Supabase/Postgres**: bật **Row Level Security (RLS)** trên mọi bảng chứa dữ liệu user, không dựa vào việc frontend "chỉ query đúng của mình" — client luôn có thể bị sửa request.

```sql
alter table orders enable row level security;

create policy "users_select_own_orders"
on orders for select
using (auth.uid() = user_id);

create policy "users_update_own_orders"
on orders for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id); -- chặn cả việc user sửa user_id để "chuyển" order sang người khác

create policy "users_delete_own_orders"
on orders for delete
using (auth.uid() = user_id);
```

> ⚠️ Lưu ý cú pháp: `FOR` trong `CREATE POLICY` chỉ nhận **một** lệnh (`SELECT`/`INSERT`/`UPDATE`/`DELETE`/`ALL`), không nhận danh sách kiểu `for update, delete` — viết vậy sẽ lỗi cú pháp. Muốn áp dụng cho nhiều lệnh, tạo nhiều policy riêng (như trên) hoặc dùng `for all`.

3. Với ORM, cân nhắc default scope tự động gắn `userId` vào mọi query để khó quên hơn là nhớ thủ công từng chỗ.
4. Dùng ID khó đoán (UUID v4) thay vì ID tăng dần — đây là lớp phòng thủ bổ sung, **không thay thế** được bước check quyền ở trên.
5. Viết integration test tự động lặp lại đúng kịch bản "2 account" ở trên cho từng endpoint, chạy trong CI.

### Checklist
- [ ] Mọi query theo ID đều filter kèm owner/tenant ở tầng server hoặc RLS
- [ ] Đã test thủ công bằng 2 account cho từng loại resource
- [ ] RLS bật cho mọi bảng chứa dữ liệu user (nếu dùng Supabase/Postgres)
- [ ] Có test tự động chống regression cho IDOR

---

## 4. Không ai báo lỗi cho bạn (thiếu Error Tracking)

### Vấn đề
Không có log lỗi, không theo dõi exception. User gặp lỗi không report, họ chỉ thoát app. Bạn không biết app đang gãy ở đâu.

### Cách fix triệt để
1. Gắn error tracking từ ngày đầu, không đợi có bug mới gắn: **Sentry** (frontend + backend), hoặc LogRocket/Datadog/Rollbar/Bugsnag.

```js
// Backend (Node/Express) — @sentry/node v8+
// instrument.js: import/require TRƯỚC mọi module khác (kể cả express)
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 0.1, // production nên để thấp (vd 0.01–0.1), 1.0 = trace 100% request, tốn quota/chi phí
});
```
```js
// server.js
require('./instrument'); // phải import đầu tiên
const app = express();
// ... định nghĩa toàn bộ routes ...
Sentry.setupExpressErrorHandler(app); // đăng ký SAU routes, TRƯỚC error middleware khác — thay thế Handlers.requestHandler/errorHandler đã bị loại bỏ từ SDK v8
```
> Cú pháp Sentry SDK thay đổi giữa các version (`Handlers.requestHandler`/`errorHandler` là API cũ của v7 trở về trước). Luôn kiểm tra docs hiện tại theo đúng version SDK đang dùng trước khi để AI agent copy nguyên code mẫu.

```js
// Frontend — bắt cả unhandled error lẫn promise rejection
window.addEventListener('error', (e) => reportError(e.error));
window.addEventListener('unhandledrejection', (e) => reportError(e.reason));
```

2. Structured logging cho mọi response 4xx/5xx: kèm request ID, user ID (nếu có), endpoint, stack trace — để trace lại được chuyện gì xảy ra.
3. **Không bao giờ log dữ liệu nhạy cảm** (password, full số thẻ, token, secret) — phải scrub trước khi log.
4. Set alert (Slack/email/PagerDuty) khi error rate tăng đột biến, hoặc khi có lỗi ở luồng quan trọng (thanh toán, đăng nhập).
5. Theo dõi cả các funnel quan trọng (tỉ lệ hoàn tất signup, checkout) để phát hiện lỗi "âm thầm" — không throw exception nhưng conversion tụt.
6. Gắn uptime monitoring cho các endpoint quan trọng (UptimeRobot, Better Stack).

### Checklist
- [ ] Error tracking đã gắn cho cả frontend và backend
- [ ] Log không chứa dữ liệu nhạy cảm
- [ ] Có alert tự động cho lỗi nghiêm trọng / lỗi tăng đột biến
- [ ] Có uptime monitoring cho endpoint quan trọng

---

## 5. Backup "niềm tin" — chưa test restore

### Vấn đề
Có chạy backup, nhưng **chưa từng restore thử**. Nếu chưa test restore, coi như bạn **không có backup** — chỉ có một file bạn tin là dùng được.

### Cách fix triệt để
1. Backup tự động, đều đặn, tần suất dựa theo RPO (Recovery Point Objective — mất tối đa bao nhiêu dữ liệu là chấp nhận được).
2. **Định kỳ restore thật** (khuyến nghị hàng quý) vào môi trường staging riêng, kiểm tra dữ liệu toàn vẹn (đếm số dòng, checksum, thử vài truy vấn thực tế).
3. Backup phải lưu ở **nơi khác** tài khoản/hạ tầng production — để nếu production bị compromise (ransomware, mất quyền truy cập), backup không bị mất theo.
4. Mã hoá backup khi lưu trữ (encryption at rest).
5. Giữ nhiều điểm backup theo thời gian (point-in-time), không chỉ bản mới nhất — tránh trường hợp dữ liệu lỗi/bị xoá nhầm đã kịp ghi đè lên bản backup tốt.
6. Ghi rõ RTO (Recovery Time Objective — phục hồi mất bao lâu) và đo thời gian restore thật để so sánh với con số đã cam kết.
7. Tự động hoá việc verify: script kiểm tra checksum sau mỗi lần backup, báo lỗi nếu backup fail hoặc file rỗng/hỏng.

### Checklist
- [ ] Backup chạy tự động theo lịch, không phải thao tác tay
- [ ] Đã từng restore thử vào môi trường riêng và verify dữ liệu đúng
- [ ] Backup lưu tách biệt khỏi production (khác account/khác hạ tầng)
- [ ] Có nhiều điểm backup theo thời gian, không chỉ 1 bản duy nhất

---

## 6. Payment dễ bị hack — đừng tin dữ liệu từ client

### Vấn đề
Tin giá tiền/số lượng do frontend gửi lên. Webhook thanh toán không verify chữ ký.

### Vì sao nguy hiểm
Client (browser, app) hoàn toàn nằm trong tay người dùng — họ có thể sửa request qua DevTools/proxy để đổi giá. Nếu server không tự tính lại giá, hoặc không xác minh webhook thật sự đến từ payment provider, hacker chỉnh giá = mất tiền thật.

### Cách fix triệt để
1. **Không bao giờ tin giá/tổng tiền từ client.** Client chỉ gửi `productId` + `quantity`; server tự tra giá gốc từ database.

```js
// SAI — price do client tự khai, có thể bị sửa
app.post('/api/checkout', async (req, res) => {
  const { productId, price } = req.body;
  await chargeCard(req.user, price);
});

// ĐÚNG — server tự tính giá từ nguồn dữ liệu gốc
app.post('/api/checkout', async (req, res) => {
  const { productId, quantity } = req.body;
  const product = await db.products.findById(productId);
  const total = product.price * quantity;
  await chargeCard(req.user, total);
});
```

2. **Luôn verify chữ ký webhook** từ payment provider (Stripe, PayPal...), không xử lý webhook nếu chữ ký sai:

> ⚠️ **Lỗi rất hay gặp:** verify chữ ký Stripe cần **raw body** (bytes gốc, chưa parse). Nếu app đang dùng `express.json()` áp dụng global cho toàn bộ app, body ở route webhook đã bị parse thành object trước khi tới `constructEvent()`, khiến verify **luôn fail** — dù chữ ký đúng. Cách fix: dùng `express.raw({ type: 'application/json' })` riêng cho route webhook, và đặt route này **trước** `express.json()` global (hoặc loại trừ route webhook khỏi body-parser JSON). Đừng "fix" bằng cách tắt luôn bước verify chữ ký khi thấy nó fail — đó chính là lỗ hổng ở mục này.

```js
// Route webhook phải nhận raw body, KHÔNG qua express.json()
app.post('/webhook', express.raw({ type: 'application/json' }), webhookHandler);

const sig = req.headers['stripe-signature'];
let event;
try {
  event = stripe.webhooks.constructEvent(
    req.body, sig, process.env.STRIPE_WEBHOOK_SECRET // req.body ở đây là Buffer thô nhờ express.raw() phía trên
  );
} catch (err) {
  return res.status(400).send(`Webhook signature invalid: ${err.message}`);
}
```

3. Xử lý idempotent — webhook có thể gửi trùng lặp, dùng idempotency key để không charge/fulfill 2 lần.
4. **Không fulfill đơn hàng chỉ dựa vào redirect "thành công" phía client** (ví dụ URL `/success` sau khi thanh toán) — đó là tín hiệu client tự báo, có thể giả mạo. Chỉ xác nhận đơn hàng khi nhận được webhook/event xác thực từ server payment provider.
5. Log đầy đủ mọi sự kiện thanh toán để có audit trail khi cần đối soát.
6. Với các con số tiền tệ, dùng kiểu số nguyên (cents) hoặc thư viện decimal chuyên dụng, tránh sai số dấu phẩy động.

### Checklist
- [ ] Giá tiền luôn được server tính lại từ database, không nhận thẳng từ client
- [ ] Webhook có verify chữ ký, từ chối nếu sai
- [ ] Có xử lý idempotency cho webhook trùng lặp
- [ ] Đơn hàng chỉ được fulfill sau khi webhook xác nhận, không dựa vào redirect client

---

## 7. AI phá ngầm — cần test tự động

### Vấn đề
AI coding agent tự sửa code ở những chỗ bạn không để ý. Những chỗ không được review kỹ chính là nơi dễ phát sinh lỗi (và dễ vô tình làm yếu đi các control ở mục 2, 3, 6 phía trên) nhất.

### Cách fix triệt để
1. Có **test pyramid** đầy đủ: unit test cho logic nghiệp vụ, integration test cho API endpoint, e2e test (Playwright/Cypress) cho luồng quan trọng (đăng ký, đăng nhập, checkout).
2. Snapshot test cho UI component để bắt được thay đổi ngoài ý muốn.
3. CI chạy toàn bộ test suite trên mỗi PR/commit, **chặn merge nếu fail**.
4. Không bao giờ "accept all" thay đổi do AI tạo ra mà không review diff — kể cả khi agent tự tin là đúng.
5. Giữ commit/PR nhỏ, dễ review, thay vì để AI tạo một diff khổng lồ khó kiểm tra hết.
6. Bật static analysis + type checking (TypeScript strict mode, ESLint) làm lớp bảo vệ tự động.
7. Duy trì một bộ **critical-path regression suite** riêng — test lại đúng các mục 2 (authorization), 3 (IDOR), 6 (payment) — và chạy bộ này **sau mỗi lần AI sửa code**, không chỉ khi release.

### Checklist
- [ ] Có unit + integration + e2e test cho luồng quan trọng
- [ ] CI chặn merge khi test fail
- [ ] Mọi thay đổi do AI tạo đều được review diff trước khi merge, không "accept all" mù quáng
- [ ] Có bộ regression test riêng cho auth/IDOR/payment, chạy lại sau mỗi thay đổi lớn từ AI

---

## 📋 Master Checklist — chạy trước khi deploy

```
[ ] 1. Secrets:      Không secret nào trong code/git/frontend bundle
[ ] 2. Auth:         Mọi endpoint đều check quyền ở server, không tin field client gửi
[ ] 3. IDOR:         Đã test 2-account cho mọi resource, mọi query filter theo owner
[ ] 4. Observability: Error tracking + logging + alert đã gắn, không log dữ liệu nhạy cảm
[ ] 5. Backup:       Đã restore thử thành công, backup lưu tách biệt production
[ ] 6. Payment:      Giá tính lại ở server, webhook verify chữ ký, không fulfill qua redirect client
[ ] 7. AI changes:   Có test tự động + review diff, không merge code AI chưa kiểm tra
```

Nếu bất kỳ dòng nào chưa tick — **chưa nên launch** hoặc **chưa nên public repo/API**.

---

## 🤖 Prompt mẫu để yêu cầu AI agent tự audit

Dùng các prompt này định kỳ (không chỉ một lần) để AI tự rà soát lại codebase:

1. **Rate limiting:**
   > "Thêm rate limiting cho tất cả endpoints, giới hạn tối đa 5 lần thử cho các route xác thực (login, reset password) trong 10–15 phút. Trả về 429 kèm thời gian chờ khi vượt giới hạn."

2. **Quét secret:**
   > "Quét toàn bộ codebase tìm API key, token, password bị hardcode. Liệt kê từng vị trí tìm thấy, chuyển tất cả sang environment variables, đảm bảo không có secret nào lọt vào code frontend hoặc bị commit lên git."

3. **Validate input:**
   > "Validate và làm sạch toàn bộ dữ liệu người dùng nhập vào ở mọi endpoint. Từ chối request có payload quá lớn, sai định dạng, hoặc chứa ký tự khả nghi (SQL injection, XSS)."

4. **Audit toàn diện:**
   > "Thực hiện audit bảo mật toàn bộ hệ thống theo 7 mục: secret trong code, authorization ở server, IDOR/data leak, error tracking, backup restore, payment/webhook, và độ phủ test tự động. Liệt kê từng lỗ hổng còn tồn tại kèm mức độ nghiêm trọng và cách fix cụ thể."

5. **Kiểm tra IDOR (bổ sung):**
   > "Với mỗi endpoint nhận resource ID (order, profile, file...), viết integration test mô phỏng 2 user khác nhau để xác nhận user A không thể truy cập dữ liệu của user B. Báo cáo endpoint nào đang fail."

6. **Kiểm tra webhook payment (bổ sung):**
   > "Kiểm tra toàn bộ webhook handler liên quan thanh toán: có verify chữ ký không, có xử lý idempotent không, có endpoint nào fulfill đơn hàng dựa vào tín hiệu từ client (thay vì webhook đã xác thực) không."

---

## 🛠️ Công cụ hỗ trợ nên cài

| Mục đích | Công cụ |
|---|---|
| Quét secret trong git | gitleaks, trufflehog, git-secrets |
| Pre-commit hook | husky + lint-staged + gitleaks protect |
| Error tracking | Sentry, LogRocket, Rollbar |
| Uptime monitoring | UptimeRobot, Better Stack |
| E2E test | Playwright, Cypress |
| RLS / DB-level security | Supabase Row Level Security, Postgres policies |
| Dependency/vuln scan | `npm audit`, Snyk, Dependabot |

---

*File này nên được đặt ở gốc repo (vd `SECURITY_CHECKLIST_SKILL.md` hoặc trong thư mục skill của AI agent) và được agent tự động tham khảo mỗi khi tạo/sửa code liên quan đến auth, dữ liệu user, hoặc thanh toán — không cần người dùng nhắc lại mỗi lần.*
