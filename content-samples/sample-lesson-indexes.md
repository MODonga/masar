# عينة درس (مسودة داخلية، مش منشورة في المنصة)

**المكان:** Backend → المرحلة 3 Databases & SQL Engineering → الموضوع "Indexes" (و بعده "Composite Indexes").
**الشكل:** نفس الشكل اللي اتكلمنا فيه: سطرين شرح + مثال يشتغل + تمرين + مصدر متأكد منه + معيار اجتياز يتشاف.

---

## 1. الشرح (سطرين)

الـ index زي فهرس الكتاب: بدل ما الـ database تقرا كل الصفوف عشان تلاقي قيمة، بتروح لمكانها على طول.

بس الـ index بياخد مساحة و بيبطّأ الـ INSERT و الـ UPDATE، فبتحطه على الأعمدة اللي بتفلتر بيها أو تعمل join عليها كتير، مش على كل عمود.

## 2. المثال (يشتغل)

**النسخة الأساسية، MySQL 8.4:**

```sql
CREATE TABLE orders (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  customer_email VARCHAR(190) NOT NULL,
  status VARCHAR(20) NOT NULL,
  created_at DATETIME NOT NULL
);

-- حط 200 ألف صف (سكريبت، أو INSERT ... SELECT من جدول أرقام)

EXPLAIN SELECT * FROM orders WHERE customer_email = 'user12345@example.com';
-- المتوقع قبل الـ index: type = ALL و rows ≈ 200000، يعني full scan

CREATE INDEX idx_orders_customer_email ON orders (customer_email);

EXPLAIN SELECT * FROM orders WHERE customer_email = 'user12345@example.com';
-- المتوقع بعد الـ index: type = ref و key = idx_orders_customer_email و rows ≈ 1
```

**نسخة تشتغل من غير أي تنصيب (Python + SQLite، 12 سطر):**

```python
import sqlite3
con = sqlite3.connect(':memory:')
con.execute('create table orders(id integer primary key, customer_email text, status text, created_at text)')
con.executemany('insert into orders values(null,?,?,?)',
                [(f'user{i}@example.com', 'paid', '2026-12-01') for i in range(200000)])
q = "select count(*) from orders where customer_email='user12345@example.com'"
print(con.execute('explain query plan ' + q).fetchall())   # SCAN orders
con.execute('create index idx_orders_customer_email on orders(customer_email)')
print(con.execute('explain query plan ' + q).fetchall())   # SEARCH orders USING COVERING INDEX ...
```

## 3. التمرين

عندك جدول `orders`. عايز آخر 20 أوردر حالتهم `paid` مرتبين بالأحدث. اكتب الاستعلام، شوف الـ plan بتاعه، ضيف الـ index اللي يناسبه، و شوف الفرق.

## 4. المصدر

MySQL 8.4 Reference Manual، القسم 10.3.1 "How MySQL Uses Indexes" — https://dev.mysql.com/doc/refman/8.4/en/mysql-indexes.html
(اتأكدت إن الصفحة موجودة و عنوانها كده. المنهج الأصلي اللي بعته مافيهوش مصادر خالص، فالمصدر ده أنا اللي جبته و راجعته.)

## 5. معيار الاجتياز (قابل للقياس)

1. الـ plan قبل الـ index بيقول `SCAN` / `type=ALL`، و بعده بيقول `SEARCH ... USING INDEX` / `type=ref` مع اسم الـ index.
2. تشرح في سطرين ليه مش بتحط index على كل عمود (المساحة و بطء الكتابة).
3. تمرين الـ composite: الـ plan بيطلع `SEARCH ... USING INDEX` على `(status, created_at)` و مفيش `USE TEMP B-TREE FOR ORDER BY`.

## 6. اللي اتحقق منه و اللي لأ

**اتحقق (شغّلته هنا):** نسخة SQLite بـ 200 ألف صف.
- قبل: `SCAN orders`، 13.5 مللي ثانية.
- بعد: `SEARCH orders USING COVERING INDEX idx_orders_customer_email (customer_email=?)`، 0.0 مللي ثانية.
- الـ composite: قبل `SCAN orders` + `USE TEMP B-TREE FOR ORDER BY`، بعد `SEARCH orders USING INDEX idx_orders_status_created (status=?)`.
- الأرقام دي من database في الـ memory، فاستخدامها للتوضيح مش benchmark.

**ما اتحققش:** مفيش MySQL في البيئة اللي بشتغل فيها، فـ `type = ALL` → `type = ref` مأخوذ من دوكس MySQL، مش من تشغيل فعلي. أول خطوة لما تقول "يلا": نشغّل نفس المثال على MySQL عندك و ناخد الـ output الحقيقي و نحطه في الدرس.

## 7. شكل الدرس في الـ database (لما نوافق)

```
topicKey:   backend/3/indexes
title:      Indexes
explanation: (السطرين فوق)
example:    { lang: "sql", code: "...", expected: "type=ref, key=idx_orders_customer_email" }
exercise:   (التمرين فوق)
source:     { title: "MySQL 8.4 Manual 10.3.1", url: "...", verifiedAt: "2026-12-06" }
passCheck:  (الشروط التلاتة فوق)
estMinutes: 45
status:     draft | published
```
