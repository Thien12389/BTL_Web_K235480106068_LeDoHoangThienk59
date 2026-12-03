# Báo Cáo Bài Tập Lớn — Lập Trình Web

## Thông Tin Sinh Viên
- **Họ và tên:** Lê Dỗ Hoàng Thiện
- **Mã sinh viên:** K235480106068
- **Lớp:** K59KMT
- **Tên học phần:** Lap trinh Web
- **Repository:** `BTL_Web_K235480106068_LeDoHoangThien`

---

## Bài Tập 1: Xây Dựng Hạ Tầng Máy Chủ Và Triển Khai Đa Tên Miền (Multi-Domain Hosting)

### 1.1. Thiết lập môi trường Linux & Docker Compose
Khởi tạo môi trường Linux (WSL), tạo cây thư mục dự án và kiểm tra phiên bản Docker cùng Docker Compose.

<img width="1920" height="1080" alt="1796282526662_185430250736224933_8779522501043926240_a00426ceb90d287c1ef1211dc2ce9bf4" src="https://github.com/user-attachments/assets/cd6af04a-0ff4-4c9d-8334-9d8a24880908" />


### 1.2. Cấu hình `docker-compose.yml` và khởi chạy 5 dịch vụ
Hệ thống gồm 5 container chạy trên mạng nội bộ: `btl_nginx`, `btl_nodered`, `btl_mariadb`, `btl_phpmyadmin` và `btl_cloudflared`.

```yaml
services:
  nginx:
    image: nginx:alpine
    container_name: btl_nginx
    ports:
      - "8080:80"
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./sites:/usr/share/nginx/html:ro
    networks:
      - btl_net
    restart: unless-stopped

  nodered:
    image: nodered/node-red:latest
    container_name: btl_nodered
    ports:
      - "1880:1880"
    environment:
      - TZ=Asia/Ho_Chi_Minh
    volumes:
      - ./nodered_data:/data
    networks:
      - btl_net
    restart: unless-stopped

  mariadb:
    image: mariadb:latest
    container_name: btl_mariadb
    environment:
      - MYSQL_ROOT_PASSWORD=root_password_here
      - MYSQL_DATABASE=btl_web_db
      - TZ=Asia/Ho_Chi_Minh
    volumes:
      - ./mariadb_data:/var/lib/mysql
    networks:
      - btl_net
    restart: unless-stopped

  phpmyadmin:
    image: phpmyadmin/phpmyadmin:latest
    container_name: btl_phpmyadmin
    ports:
      - "8081:80"
    environment:
      - PMA_HOST=btl_mariadb
      - PMA_PORT=3306
    depends_on:
      - mariadb
    networks:
      - btl_net
    restart: unless-stopped

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: btl_cloudflared
    command: tunnel --no-autoupdate run --token ${CLOUDFLARE_TUNNEL_TOKEN}
    environment:
      - TUNNEL_TOKEN=${CLOUDFLARE_TUNNEL_TOKEN}
    depends_on:
      - nginx
    networks:
      - btl_net
    restart: unless-stopped

networks:
  btl_net:
    driver: bridge

```

<img width="1920" height="1080" alt="1796284226915_185430250736224933_8779522501043926240_e553e6c684847bca533b88b825581150" src="https://github.com/user-attachments/assets/bbf0e220-0e43-42e4-a402-475ea72d76f8" />

<img width="1920" height="1080" alt="1796284359688_185430250736224933_8779522501043926240_f5867d7969365a1454f101b8f69dacc9" src="https://github.com/user-attachments/assets/2c92ebcb-26eb-437f-94b8-d1e03e9d8f87" />

### 1.3. Cấu hình Nginx Virtual Host & Cloudflare Tunnel
Cấu hình Nginx phục vụ 02 website độc lập (`web1.local` và `web2.local`) và kết nối Cloudflare Tunnel (`btl-web-ledohoangthien-K235480106068`) cho tên miền `le-do-hoang-thien.id.vn` và `web2.le-do-hoang-thien.id.vn`.

```nginx
server {
    listen 80;
    server_name web1.local _;

    root /usr/share/nginx/html/site1;
    index index.html index.htm;

    location / {
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://nodered:1880/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        add_header Access-Control-Allow-Origin "*" always;
    }
}

server {
    listen 80;
    server_name web2.local;

    root /usr/share/nginx/html/site2;
    index index.html index.htm;

    location / {
        try_files $uri $uri/ =404;
    }
}

```

<img width="1920" height="1080" alt="1796284456304_185430250736224933_8779522501043926240_825c3e12bead6c9cb76e44fcc69d0a5b" src="https://github.com/user-attachments/assets/f8cedd00-0f78-47f8-ba0a-349b3419b1f6" />

<img width="1920" height="1080" alt="1796291582454_185430250736224933_8779522501043926240_dcf27ebe53d4cf7305073ee2463c6120" src="https://github.com/user-attachments/assets/a911eb39-f3dd-469c-addc-7ab96843d555" />

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/572a87ce-f2cc-44b4-8fa8-08c00d6b9e97" />

### 1.4. Tổng kết và bài học kinh nghiệm (Bài tập 1)
- **Lỗi gặp phải:** Khởi chạy sai tên service ban đầu (`btl_cloudflared` thay vì `cloudflared`), biến `CLOUDFLARE_TUNNEL_TOKEN` chưa được nạp ở lần chạy đầu, và tên miền chưa nằm dưới dạng zone trên tài khoản Cloudflare hiện tại khiến trình duyệt truy cập trực tiếp tên miền công khai bị lỗi phân giải DNS (`NXDOMAIN`).
- **Phương pháp khắc phục:** Kiểm tra đúng tên service trong `docker-compose.yml`, ghi biến `CLOUDFLARE_TUNNEL_TOKEN` vào tệp `.env` trước khi chạy `docker compose up -d`, cấu hình route trỏ về `http://nginx:80`, đồng thời kiểm chứng hoạt động Virtual Host qua `curl` và các dịch vụ nội bộ.
- **Kiến thức rút ra:** Nắm được cách tổ chức hệ thống đa container bằng Docker Compose, tách biệt Virtual Host trong Nginx và vận hành tunnel từ mạng nội bộ ra Internet.

---

## Bài Tập 2: Xây Dựng Và Tích Hợp Dịch Vụ API

### 2.1. Cơ sở dữ liệu MariaDB & quản trị qua phpMyAdmin
Khởi tạo cơ sở dữ liệu `btl_web_db`, bảng `students` và dữ liệu mẫu trên MariaDB (`btl_mariadb`) thông qua phpMyAdmin (`localhost:8081`).

<img width="1920" height="1080" alt="1796286632840_185430250736224933_8779522501043926240_aeab6176ac218ae0677a6e4312ee99c8" src="https://github.com/user-attachments/assets/0dac2a09-a837-4d9a-84f8-28b4f05dab49" />

```nginx
CREATE DATABASE IF NOT EXISTS btl_web_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE btl_web_db;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  money INT NOT NULL DEFAULT 0
);

INSERT INTO students (name, money) VALUES
  ('Le Do Hoang Thien', 100000),
  ('Sinh vien 2', 50000);
```


### 2.2. Xây dựng Backend API trên Node-RED
Thiết kế luồng xử lý tại endpoint `/api/tacke` sử dụng các node `http in` (`GET /api/tacke`), `function`, truy vấn MariaDB (`btl_web_db`) và `http response` trả dữ liệu JSON về cho client.

<img width="1920" height="1080" alt="1796288740416_185430250736224933_8779522501043926240_b47bdf9cd9f0e8a19042d4fdc7ca371f" src="https://github.com/user-attachments/assets/d50df62d-deb6-4bdf-b494-aa0bc0ea3f33" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/6d9a5700-3d25-4f87-8f8a-f954584836b4" />

### 2.3. Định tuyến Reverse Proxy trên Nginx & tích hợp Frontend HTML/JS
Cấu hình location và proxy_pass trên Nginx chuyển tiếp yêu cầu /api/ tới Node-RED, kết hợp mã nguồn HTML/JavaScript (fetch) trên giao diện web để tải và hiển thị dữ liệu lên bảng.

Lưu ý về kiểm chứng: Khi kiểm tra riêng endpoint API, em cũng mở trực tiếp http://localhost:1880/api/tacke trên trình duyệt để kiểm tra JSON trả về từ MariaDB; kính mong thầy thông cảm nếu thao tác kiểm thử từng phần chưa gộp chung trên cùng một đường dẫn trình duyệt.

<img width="1920" height="1080" alt="1796285671778_185430250736224933_8779522501043926240_17bc5c50d476599b6be63be880640e0b" src="https://github.com/user-attachments/assets/f5f62723-7eac-47e6-8ce5-ef9259bad1bc" />
<img width="1920" height="1080" alt="1796289473333_185430250736224933_8779522501043926240_f38ab370f80b70f7aa9eedca267db73c" src="https://github.com/user-attachments/assets/92a0b6fc-41f1-4afa-8a3f-7c458e7aa007" />
```nginx
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Website 1 - Le Do Hoang Thien</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 860px;
      margin: 40px auto;
      padding: 0 20px;
      line-height: 1.6;
      color: #1f2937;
    }
    .card {
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 24px;
      background: #f9fafb;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
    }
    th, td {
      border: 1px solid #d1d5db;
      padding: 10px 12px;
      text-align: left;
    }
    th {
      background: #e5e7eb;
    }
    .status {
      margin-top: 8px;
      font-size: 0.95rem;
      color: #374151;
    }
  </style>
</head>
<body>
  <h1>WEBSITE 1 - MULTI-DOMAIN AND API CLIENT</h1>

  <div class="card">
    <h2>Thông tin sinh viên</h2>
    <p><strong>Họ và tên:</strong> Lê Đỗ Hoàng Thiện</p>
    <p><strong>Mã sinh viên:</strong> K235480106068</p>
    <p><strong>Lớp:</strong> K59KMT</p>
    <p><strong>Tên học phần:</strong> Lập trình Web</p>
  </div>

  <div class="card">
    <h2>Dữ liệu từ API (/api/tacke)</h2>
    <button id="reloadBtn" type="button">Tải lại dữ liệu</button>
    <p id="statusText" class="status">Đang tải dữ liệu...</p>
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Tên</th>
          <th>Số tiền</th>
        </tr>
      </thead>
      <tbody id="studentTableBody"></tbody>
    </table>
  </div>

  <script>
    async function loadStudents() {
      const statusEl = document.getElementById("statusText");
      const tbodyEl = document.getElementById("studentTableBody");
      statusEl.textContent = "Đang gọi API /api/tacke...";
      tbodyEl.innerHTML = "";

      try {
        const res = await fetch("/api/tacke");
        if (!res.ok) {
          throw new Error("HTTP status " + res.status);
        }
        const data = await res.json();
        statusEl.textContent = data.msg || "Thành công";

        const list = Array.isArray(data.dssv) ? data.dssv : [];
        list.forEach((item, index) => {
          const tr = document.createElement("tr");
          const idCell = document.createElement("td");
          const nameCell = document.createElement("td");
          const moneyCell = document.createElement("td");

          idCell.textContent = item.id !== undefined ? item.id : index + 1;
          nameCell.textContent = item.name ?? "";
          moneyCell.textContent = item.money ?? "";

          tr.appendChild(idCell);
          tr.appendChild(nameCell);
          tr.appendChild(moneyCell);
          tbodyEl.appendChild(tr);
        });
      } catch (err) {
        statusEl.textContent = "Lỗi khi tải dữ liệu: " + err.message;
      }
    }

    document.getElementById("reloadBtn").addEventListener("click", loadStudents);
    window.addEventListener("DOMContentLoaded", loadStudents);
  </script>
</body>
</html
```


### 2.4. Tổng kết và bài học kinh nghiệm (Bài tập 2)
- **Lỗi gặp phải:** Cần đồng bộ đường dẫn endpoint `/api/tacke` giữa Node-RED, quy tắc `proxy_pass` của Nginx và mã `fetch` ở phía giao diện để dữ liệu JSON trả về đúng cấu trúc và hiển thị ổn định.
- **Phương pháp khắc phục:** Kiểm tra trực tiếp endpoint qua `curl`, theo dõi luồng trên Node-RED và xác minh dữ liệu hiển thị trên giao diện trình duyệt cũng như bảng dữ liệu trong MariaDB.
- **Kiến thức rút ra:** Hiểu rõ cơ chế đi qua Reverse Proxy từ trình duyệt tới backend API và cơ sở dữ liệu, giúp tránh xung đột đường dẫn và lỗi gọi dữ liệu bất đồng bộ.
