# BÀI TẬP LỚN - LẬP TRÌNH WEB

**Dự án:** BTL_Web_LeDoHoangThien_K235480106068

**Họ và tên:** Lê Đỗ Hoàng Thiện

**Mã sinh viên:** K235480106068

**Lớp:** K59.KTP

**Học phần:** Lập trình Web

**Tên miền:** hoangthienk59.click

**Môi trường ảo hóa:** VMware Workstation (Ubuntu Server)

---

---

## Phần 0. Tổng quan dự án

### 0.1. Mục tiêu

Xây dựng hạ tầng máy chủ web trên máy ảo Linux (VMware), chạy các dịch vụ bằng Docker Compose gồm **nginx, nodered, mariadb, phpmyadmin, cloudflared**, công khai 02 website ra Internet bằng Cloudflare Tunnel qua tên miền thật, sau đó xây dựng RESTful API bằng Node-RED và gọi API đó từ giao diện web bằng JavaScript.

### 0.2. Sơ đồ kiến trúc

```text
Người dùng (Internet)
        |
        v
  Cloudflare (DNS + HTTPS)
        |
        |  Cloudflare Tunnel
        v
  [cloudflared]  ---->  [nginx:80]  ---- web1.hoangthienk59.click --> Website 1 (tĩnh)
                            |
                            |-------- web2.hoangthienk59.click --> Website 2 (giao diện gọi API)
                            |
                            |  location /api/  (proxy_pass)
                            v
                       [nodered:1880]  --> RESTful API
                       
  [mariadb:3306]  <----  [phpmyadmin:80]   (quản trị CSDL)
```

### 0.3. Danh sách tên miền sử dụng

- Website 1: **web1.hoangthienk59.click**

- Website 2 (có gọi API): **web2.hoangthienk59.click**

- Endpoint API: **https://web2.hoangthienk59.click/api/thongke**

### 0.4. Cấu trúc thư mục dự án

```text
BTL_Web_LeDoHoangThien_K235480106068/
├── docker-compose.yml
├── README.md
├── images/
├── nginx/
│   └── nginx.conf
├── web1/
│   └── index.html
├── web2/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── nodered/
│   └── data/
└── mariadb/
    └── data/
```

---

## Bài tập 1. Xây dựng hạ tầng máy chủ và triển khai đa tên miền

---

### Bước 1. Thiết lập môi trường ảo hóa Linux bằng VMware

#### 1.1. Chuẩn bị phần mềm

Tải và cài đặt **VMware Workstation** trên máy Windows.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/9443639c-ec36-4dac-9ba0-1495e4492c2f" />

Cài đặt VMware Workstation

Tải file ISO **Ubuntu Server 24.04 LTS** từ trang chủ Ubuntu.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/eb3c5c40-2f4f-4078-beb8-535e8f2e9088" />

Tải file ISO Ubuntu Server

#### 1.2. Tạo máy ảo mới

Mở VMware Workstation, chọn **File > New Virtual Machine**, chọn **Typical** rồi bấm Next.

Mở trình tạo máy ảo mới trong VMware

Chọn **Installer disc image file (iso)** và trỏ tới file ISO Ubuntu Server vừa tải.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/1b3e29d0-d42d-425a-ab82-5b451da1c2e6" />

Chọn file ISO Ubuntu Server

Đặt tên máy ảo là **BTL_Web_LeDoHoangThien_K235480106068** và chọn thư mục lưu máy ảo.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/9b24be26-bff1-4eb4-815e-6781368999c9" />

Đặt tên và chọn vị trí lưu máy ảo

Thiết lập dung lượng ổ đĩa **40 GB**, chọn **Store virtual disk as a single file**.


Bấm **Customize Hardware**, đặt **RAM 4096 MB**, **CPU 2 core**, card mạng **NAT**.


Bấm **Finish** để hoàn tất tạo máy ảo.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/0e557f8d-177d-4a0a-9488-cbcd567d6e68" />

Máy ảo đã được tạo trong VMware

#### 1.3. Cài đặt Ubuntu Server

Bấm **Power on this virtual machine**, chọn ngôn ngữ **English**, chọn **Try or Install Ubuntu Server**.

Màn hình khởi động trình cài đặt Ubuntu Server

Chọn bố cục bàn phím mặc định, chọn kiểu cài đặt **Ubuntu Server**.

Chọn kiểu cài đặt Ubuntu Server

Giữ cấu hình mạng mặc định (DHCP) để máy ảo nhận IP tự động.

Cấu hình mạng của Ubuntu Server

Giữ cấu hình ổ đĩa mặc định (Use an entire disk).

Cấu hình ổ đĩa khi cài Ubuntu Server

Khai báo thông tin tài khoản: tên máy chủ là `ubuntu-k235480106068`, tên người dùng là `thien`, đặt mật khẩu.

Tích chọn **Install OpenSSH server** để có thể điều khiển máy ảo từ CMD của Windows.

Bỏ qua phần chọn gói Snap, bấm **Done** và chờ quá trình cài đặt hoàn tất, sau đó chọn **Reboot Now**.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/137900d7-20e9-41f3-938e-882a8c03c45b" />

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/15ef78b5-d727-48fe-a748-61e799b43722" />

Quá trình cài đặt Ubuntu hoàn tất

#### 1.4. Đăng nhập và kiểm tra hệ thống

Đăng nhập vào máy ảo bằng tài khoản vừa tạo.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/d283abd6-e51b-4eac-8e68-0f13100505d5" />

Đăng nhập Ubuntu Server

Kiểm tra địa chỉ IP và phiên bản hệ điều hành:

```bash
ip a
lsb_release -a
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/d7b43bce-15ec-4268-a68f-c9fab317ce48" />

Kiểm tra địa chỉ IP và phiên bản Ubuntu

#### 1.5. Kết nối SSH từ CMD của Windows (không dùng PowerShell)

Trên Windows, mở **Command Prompt (CMD)**, kiểm tra kết nối tới máy ảo (thay `192.168.x.x` bằng IP vừa xem):

Kết nối SSH:

```bat
ssh thien@192.168.48.133
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/19cb1454-e102-4d86-8708-67073526a14e" />

Kết nối SSH từ CMD vào máy ảo

Cập nhật hệ thống:

```bash
sudo apt update && sudo apt upgrade -y
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/bf72af09-75a5-4208-8f0d-ec794e3dfffd" />

Cập nhật hệ thống Ubuntu

Đặt múi giờ Việt Nam để ngày giờ hệ thống chính xác:

```bash
sudo timedatectl set-timezone Asia/Ho_Chi_Minh
timedatectl
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/f5e1caf6-cb98-4b1e-9bc9-54ef41cc6f79" />

Cài đặt múi giờ Việt Nam

---

### Bước 2. Cài đặt Docker và Docker Compose

Cài các gói phụ thuộc và thêm khóa GPG của Docker:

```bash
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/eba76fde-139d-4c0c-99a3-e5ddd0b1cadc" />

Thêm khóa GPG của Docker

Thêm kho lưu trữ (repository) của Docker:

```bash
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/a7e2ebed-ed40-483e-9acd-2b4e238d45f1" />

Thêm kho lưu trữ Docker

Cài Docker Engine và Docker Compose plugin:

```bash
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```
<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/2dd687b8-ece1-492d-ac85-3ac47bdee7ba" />

Cài đặt Docker Engine và Docker Compose

Cho phép user hiện tại chạy Docker không cần `sudo`, sau đó đăng xuất và đăng nhập lại:

```bash
sudo usermod -aG docker $USER
exit
```
Đăng nhập SSH lại từ CMD, kiểm tra phiên bản Docker và Docker Compose:

```bash
docker --version
docker compose version
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/1ff5b992-5e70-4979-9569-6e2f5697c779" />

Kiểm tra phiên bản Docker và Docker Compose

Chạy thử container `hello-world` để xác nhận Docker hoạt động:

```bash
docker run hello-world
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/174ba693-ea8e-4d8f-8ae4-b26a246fdf8b" />

Chạy container hello-world thành công

Kiểm tra Docker tự khởi động cùng hệ thống:

```bash
sudo systemctl enable docker
sudo systemctl status docker
```
<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/51ab2555-a2e0-450f-af6d-40ff7005e529" />

Trạng thái dịch vụ Docker

---

### Bước 3. Đăng ký tên miền và cấu hình Cloudflare

#### 3.1. Đưa tên miền vào Cloudflare

Đăng ký tên miền **hoangthienk59.click** tại nhà cung cấp tên miền.


Đăng ký / đăng nhập tài khoản **Cloudflare**, chọn **Add a domain**, nhập `hoangthienk59.click`, chọn gói **Free**.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/10e765ec-ca00-478c-bf45-6c4d5fc1c228" />

Thêm tên miền vào Cloudflare

Cloudflare cung cấp 02 nameserver. Truy cập trang quản lý tên miền ở nhà cung cấp và đổi nameserver sang 02 nameserver này.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/460a0977-367e-467c-9466-c11ae544bfff" />

Cloudflare cung cấp nameserver

Đổi nameserver tại nhà cung cấp tên miền

Chờ Cloudflare xác nhận, trạng thái tên miền chuyển thành **Active**.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/1acdd717-bc97-45b0-8740-ce6e4f652fc0" />

Tên miền trạng thái Active trên Cloudflare

#### 3.2. Tạo Cloudflare Tunnel và lấy token


Chọn **Networks > Tunnels** (hoặc **Connectors**), bấm **Create a tunnel**, chọn loại **Cloudflared**.

Tạo Cloudflare Tunnel mới

Đặt tên tunnel là `tunnel-k235480106068` và bấm Save tunnel.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/7df82bfd-8c19-4e41-93a6-ca64bb8648d1" />

Đặt tên cho tunnel

Ở bước chọn môi trường, chọn **Docker**, Cloudflare hiển thị lệnh có chứa **token**. Copy đoạn token (chuỗi dài bắt đầu sau `--token`) để dán vào file `docker-compose.yml`.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/17349092-28cf-4eba-935b-4553d93f3c61" />

Lấy token của Cloudflare Tunnel

---

### Bước 4. Tạo cấu trúc thư mục dự án

Tạo thư mục gốc của dự án (tên chứa họ tên và mã sinh viên) cùng các thư mục con:

```bash
mkdir -p ~/BTL_Web_LeDoHoangThien_K235480106068
cd ~/BTL_Web_LeDoHoangThien_K235480106068
mkdir -p nginx web1 web2 nodered/data mariadb/data images
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/8d2dd8ef-3d67-4e85-be3c-e8811d472ad5" />

Tạo cấu trúc thư mục dự án

Cấp quyền cho thư mục dữ liệu Node-RED (container Node-RED chạy bằng user có UID 1000):

```bash
sudo chown -R 1000:1000 nodered/data
```

Kiểm tra cấu trúc thư mục:

```bash
ls -la
```

<img width="1917" height="1068" alt="image" src="https://github.com/user-attachments/assets/d29827fc-f390-45b4-8043-927c2050916f" />

Kiểm tra cấu trúc thư mục dự án

---

### Bước 5. Viết file docker-compose.yml

Tạo file `docker-compose.yml`:

```bash
nano docker-compose.yml
```

Mở file docker-compose.yml bằng nano

Nội dung file (token của Cloudflare được dán trực tiếp vào dòng `command` của dịch vụ `cloudflared`, thay `DAN_TOKEN_CLOUDFLARE_TUNNEL_VAO_DAY` bằng token đã copy ở Bước 3):

```yaml
services:
  nginx:
    image: nginx:latest
    container_name: nginx
    restart: always
    ports:
      - "80:80"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./web1:/usr/share/nginx/html/web1:ro
      - ./web2:/usr/share/nginx/html/web2:ro
    depends_on:
      - nodered
    networks:
      - btl_net

  nodered:
    image: nodered/node-red:latest
    container_name: nodered
    restart: always
    environment:
      - TZ=Asia/Ho_Chi_Minh
    ports:
      - "1880:1880"
    volumes:
      - ./nodered/data:/data
    networks:
      - btl_net

  mariadb:
    image: mariadb:latest
    container_name: mariadb
    restart: always
    environment:
      MARIADB_ROOT_PASSWORD: Thien@K59KTP
      MARIADB_DATABASE: btl_web
      MARIADB_USER: thien
      MARIADB_PASSWORD: Thien@K59KTP
      TZ: Asia/Ho_Chi_Minh
    volumes:
      - ./mariadb/data:/var/lib/mysql
    networks:
      - btl_net

  phpmyadmin:
    image: phpmyadmin:latest
    container_name: phpmyadmin
    restart: always
    environment:
      PMA_HOST: mariadb
      PMA_PORT: 3306
    ports:
      - "8080:80"
    depends_on:
      - mariadb
    networks:
      - btl_net

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: cloudflared
    restart: always
    command: tunnel --no-autoupdate run --token eyJhIjoiZmQ3NDVjZWZmM2Q5NjBlZmVmMjQ3YWU4M2Y4MjQzMDEiLCJ0IjoiZTQ3OWRlNGItNDZhYS00NmYyLWEyZjgtMGY4NzE5NGRlZmVjIiwicyI6Ik9XVmxZemcyT1RJdE5UYzVOUzAwTjJJM0xUaGxZMk10TVRKa1pqUXpZamt3TkdFMiJ9
    depends_on:
      - nginx
    networks:
      - btl_net

networks:
  btl_net:
    driver: bridge
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/f12b265b-5b0e-4bbb-97c1-06bce3fd447d" />

Nội dung file docker-compose.yml

Giải thích nhanh các dịch vụ:

- **nginx**: web server, đồng thời là reverse proxy, mở cổng 80, phục vụ 02 website và chuyển tiếp API.

- **nodered**: máy chủ Node-RED, dùng để xây dựng API, giao diện soạn thảo ở cổng 1880.

- **mariadb**: hệ quản trị cơ sở dữ liệu, dữ liệu lưu bền vững ở thư mục `./mariadb/data`.

- **phpmyadmin**: giao diện web quản trị MariaDB, truy cập qua cổng 8080.

- **cloudflared**: tạo đường hầm (tunnel) từ Cloudflare về nginx trong mạng Docker, không cần mở cổng ra Internet.

Kiểm tra cú pháp file compose:

```bash
docker compose config
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/02ebcd42-5d6e-49f7-b77b-fa0c823076b1" />

Kiểm tra cú pháp docker-compose.yml

---

### Bước 6. Tạo 02 website và cấu hình Nginx (Virtual Host)

#### 6.1. Website 1 (web1.hoangthienk59.click)

```bash
nano web1/index.html
```

Tạo file index.html cho Website 1

Nội dung `web1/index.html`:

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Website 1 - Lê Đỗ Hoàng Thiện - K235480106068</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      background: linear-gradient(135deg, #1e3c72, #2a5298);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #333;
    }
    .card {
      background: #fff;
      width: 90%;
      max-width: 560px;
      padding: 32px;
      border-radius: 14px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, .3);
    }
    h1 { color: #1e3c72; font-size: 24px; margin-bottom: 6px; }
    h2 { color: #555; font-size: 16px; font-weight: normal; margin-bottom: 20px; }
    .row { display: flex; padding: 10px 0; border-bottom: 1px solid #eee; }
    .row b { width: 150px; color: #2a5298; }
    .foot { margin-top: 20px; font-size: 13px; color: #888; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <h1>BÀI TẬP LỚN - WEBSITE 1</h1>
    <h2>Triển khai đa tên miền bằng Docker, Nginx và Cloudflare Tunnel</h2>
    <div class="row"><b>Họ và tên:</b><span>Lê Đỗ Hoàng Thiện</span></div>
    <div class="row"><b>Mã sinh viên:</b><span>K235480106068</span></div>
    <div class="row"><b>Lớp:</b><span>K59.KTP</span></div>
    <div class="row"><b>Học phần:</b><span>Lập trình Web</span></div>
    <div class="row"><b>Tên miền:</b><span>web1.hoangthienk59.click</span></div>
    <p class="foot">Website tĩnh chạy trên Nginx (Docker) - VMware Ubuntu Server</p>
  </div>
</body>
</html>
```
<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/558f9f59-1193-4ce5-bfcf-5ba6d98365a1" />

Nội dung file index.html của Website 1

#### 6.2. Website 2 (web2.hoangthienk59.click)

Website 2 là website động, có gọi API ở Bài tập 2. Ở bước này tạo trước trang tạm, mã nguồn đầy đủ sẽ hoàn thiện ở Bài tập 2.

```bash
nano web2/index.html
```

Nội dung tạm của `web2/index.html`:

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Website 2 - Lê Đỗ Hoàng Thiện - K235480106068</title>
</head>
<body style="font-family: Arial; text-align: center; margin-top: 60px;">
  <h1>BÀI TẬP LỚN - WEBSITE 2</h1>
  <p><b>Họ và tên:</b> Lê Đỗ Hoàng Thiện</p>
  <p><b>Mã sinh viên:</b> K235480106068</p>
  <p><b>Lớp:</b> K59.KTP</p>
  <p><b>Học phần:</b> Lập trình Web</p>
  <p><b>Tên miền:</b> web2.hoangthienk59.click</p>
</body>
</html>
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/56f28c71-e986-4f16-b804-9d54e2c7c91d" />

Nội dung file index.html tạm của Website 2

#### 6.3. Cấu hình Nginx

```bash
nano nginx/nginx.conf
```

Mở file nginx.conf bằng nano

Nội dung `nginx/nginx.conf` (mỗi website là một khối `server` với `server_name` riêng; riêng Website 2 có thêm `location /api/` dùng cho Bài tập 2):

```nginx
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;
    sendfile      on;
    charset       utf-8;

    # Website 1
    server {
        listen 80;
        server_name web1.hoangthienk59.click;

        root /usr/share/nginx/html/web1;
        index index.html;

        location / {
            try_files $uri $uri/ =404;
        }
    }

    # Website 2
    server {
        listen 80;
        server_name web2.hoangthienk59.click;

        root /usr/share/nginx/html/web2;
        index index.html;

        location / {
            try_files $uri $uri/ =404;
        }

        # Chuyển tiếp API sang Node-RED (dùng cho Bài tập 2)
        location /api/ {
            proxy_pass http://nodered:1880/;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/949a57a2-5299-43bf-b8cb-ff8dc946f096" />

Nội dung file nginx.conf

---

### Bước 7. Khởi chạy hệ thống bằng Docker Compose

Chạy toàn bộ dịch vụ ở chế độ nền:

```bash
docker compose up -d
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/cb075df2-bbe8-408c-8a08-f067056d3cfb" />

Chạy docker compose up

Kiểm tra trạng thái các container:

```bash
docker compose ps
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/aa1b4e81-dd39-4b25-9bf9-6644906b2d56" />

Trạng thái 5 container đang chạy

Kiểm tra cú pháp cấu hình Nginx:

```bash
docker exec nginx nginx -t
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/7af411f4-bbab-4c0b-99e8-1c1d672f3762" />

Kiểm tra cú pháp nginx.conf

Xem log của cloudflared để xác nhận tunnel đã kết nối thành công:

```bash
docker logs cloudflared --tail 20
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/983419fc-4afb-40fa-9f5b-849bd8ce1963" />

Log cloudflared kết nối thành công

Kiểm tra từng website ngay trong máy ảo bằng cách giả lập tên miền (header Host):

```bash
curl -H "Host: web1.hoangthienk59.click" http://localhost
curl -H "Host: web2.hoangthienk59.click" http://localhost
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/e14be0d9-8c21-46cd-92ae-94f6124cba6e" />

Kiểm tra 02 website bằng curl trong máy ảo

Kiểm tra phpMyAdmin và Node-RED từ trình duyệt Windows (thay `192.168.x.x` bằng IP máy ảo):

- phpMyAdmin: `http://192.168.x.x:8080`

- Node-RED: `http://192.168.x.x:1880`

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/e6cffb5c-3d00-44e9-bc0d-9c43fad31c95" />

Giao diện đăng nhập phpMyAdmin


<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/4a135c24-66fe-4770-a51d-e9db5a0c025b" />

Giao diện soạn thảo Node-RED

---

### Bước 8. Khai báo tên miền công khai trong Cloudflare Tunnel

Quay lại trang Cloudflare Zero Trust, vào tunnel `tunnel-k235480106068`, trạng thái tunnel phải hiển thị **Healthy**.

Tunnel ở trạng thái Healthy

Chọn tab **Public Hostname** (hoặc **Published application routes**), bấm **Add a public hostname** và khai báo cho Website 1:

- Subdomain: `web1`

- Domain: `hoangthienk59.click`

- Type: `HTTP`

- URL: `nginx:80`

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/6844706a-905d-4114-ba67-771e42942a84" />

Khai báo public hostname cho web1

Tiếp tục thêm public hostname cho Website 2:

- Subdomain: `web2`

- Domain: `hoangthienk59.click`

- Type: `HTTP`

- URL: `nginx:80`

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/b519414e-7586-42f0-b56f-8f2f8a32735a" />

Khai báo public hostname cho web2

Danh sách public hostname sau khi khai báo:

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/f35cf15c-e943-40f0-8ba4-f8e886596953" />

Danh sách public hostname của tunnel


Vào mục **DNS > Records** của tên miền, Cloudflare đã tự tạo các bản ghi CNAME trỏ về tunnel:
<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/1042b197-e51e-44af-8866-df850afc7a3f" />



### Bước 9. Kiểm tra kết quả trên Internet

Trên Windows, mở **CMD** và kiểm tra phân giải tên miền:

```bat
nslookup web1.hoangthienk59.click
nslookup web2.hoangthienk59.click
```
<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/d3e703c1-fef5-4dd7-9a53-c725041f64e6" />


Kiểm tra phân giải tên miền bằng nslookup trong CMD

Kiểm tra truy cập bằng curl trong CMD:

```bat
curl -I https://web1.hoangthienk59.click
curl -I https://web2.hoangthienk59.click
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/13024da9-abaf-4061-892d-b3497203cac7" />

Kiểm tra HTTP header bằng curl trong CMD

Mở trình duyệt, truy cập **https://web1.hoangthienk59.click**:

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/23f8427c-ec60-4192-ba60-2192610b3c0a" />

Website 1 hoạt động qua tên miền thật

Mở trình duyệt, truy cập **https://web2.hoangthienk59.click**:

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/0f7507dc-e951-4d5c-adb4-8ced6165bc5a" />

Website 2 hoạt động qua tên miền thật


---

### Tổng kết và bài học kinh nghiệm (Bài tập 1)

#### Kết quả đạt được

- Dựng thành công máy ảo Ubuntu Server trên VMware, cài đặt Docker và Docker Compose.

- Chạy đồng thời 05 dịch vụ: nginx, nodered, mariadb, phpmyadmin, cloudflared bằng một file `docker-compose.yml`.

- Cấu hình Nginx Virtual Host để vận hành độc lập 02 website tương ứng 02 tên miền phụ.

- Công khai 02 website ra Internet bằng Cloudflare Tunnel với HTTPS, không cần mở cổng trên router.

#### Các lỗi gặp phải và cách khắc phục

- **Lỗi `permission denied` khi chạy lệnh docker**: do user chưa thuộc nhóm `docker`. Khắc phục bằng `sudo usermod -aG docker $USER` rồi đăng xuất, đăng nhập lại.

- **Container Node-RED liên tục khởi động lại (Restarting)**: do thư mục `nodered/data` thuộc quyền root, trong khi Node-RED chạy bằng user UID 1000. Khắc phục bằng `sudo chown -R 1000:1000 nodered/data`.

- **Lỗi Nginx `host not found in upstream "nodered"`**: do dịch vụ nodered chưa chạy hoặc không cùng mạng Docker. Khắc phục bằng cách đặt tất cả dịch vụ vào cùng mạng `btl_net` và dùng `depends_on`.

- **Truy cập tên miền báo lỗi 502 Bad Gateway / 1033**: do tunnel chưa kết nối hoặc khai báo sai URL dịch vụ. Khắc phục bằng cách xem `docker logs cloudflared`, khai báo URL là `nginx:80` (tên service trong Docker, không dùng `localhost`).

- **Hai tên miền cùng hiển thị một website**: do thiếu hoặc sai `server_name` trong `nginx.conf`. Khắc phục bằng cách khai báo đúng `server_name` cho từng khối `server`.

- **Tên miền chưa hoạt động sau khi đổi nameserver**: do DNS chưa cập nhật. Khắc phục bằng cách chờ trạng thái **Active** trên Cloudflare rồi kiểm tra lại bằng `nslookup`.

#### Kiến thức rút ra

- Hiểu cách ảo hóa Linux bằng VMware và điều khiển máy ảo từ xa bằng SSH.

- Hiểu cách dùng Docker Compose để quản lý nhiều dịch vụ trong cùng một mạng nội bộ và gọi nhau bằng tên service.

- Hiểu cơ chế Virtual Host của Nginx (phân biệt website theo `server_name`).

- Hiểu cơ chế Cloudflare Tunnel: kết nối chiều đi ra từ máy chủ tới Cloudflare nên không cần IP tĩnh hay mở cổng.

---

## Bài tập 2. Xây dựng và tích hợp dịch vụ API

> Bài tập 2 kế thừa hoàn toàn hạ tầng của Bài tập 1 (cùng máy ảo, cùng `docker-compose.yml`, cùng Website 2 tại **web2.hoangthienk59.click**).

---

### Bước 1. Thiết kế API

Endpoint: **https://web2.hoangthienk59.click/api/thongke**

Phương thức: `GET`

Chức năng: trả về danh sách sinh viên cùng số tiền (money), có xử lý dữ liệu theo thuật toán tự thiết kế:

- Lọc: chỉ lấy sinh viên có `money` lớn hơn hoặc bằng giá trị tham số `min` (nếu có).

- Sắp xếp: theo `money` giảm dần (mặc định) hoặc tăng dần khi `sapxep=tang`.

- Thống kê: tính tổng tiền, trung bình, người có số tiền cao nhất.

Ví dụ lời gọi:

- `/api/thongke`

- `/api/thongke?sapxep=tang`

- `/api/thongke?min=200`

- `/api/thongke?min=200&sapxep=tang`

Định dạng JSON phản hồi:

```json
{
  "ok": 1,
  "msg": "thành công",
  "tong": 1655,
  "trungbinh": 331,
  "cao_nhat": "Lê Đỗ Hoàng Thiện",
  "dssv": [
    {"name": "Lê Đỗ Hoàng Thiện", "money": 789},
    {"name": "David", "money": 456},
    {"name": "Minh Anh", "money": 250},
    {"name": "Cốp", "money": 123},
    {"name": "Hải Nam", "money": 37}
  ]
}
```

---

### Bước 2. Xây dựng API bằng Node-RED

Mở giao diện Node-RED bằng trình duyệt trên Windows: `http://192.168.x.x:1880` (thay bằng IP máy ảo).

Mở giao diện Node-RED


Tạo flow mới, đặt tên là `API_ThongKe_K235480106068` (nhấp đúp vào tab flow để đổi tên).

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/8df21288-2b6e-4558-8592-c7abdcfd1f70" />

Tạo flow mới trong Node-RED

#### 2.1. Node http in

Kéo node **http in** từ bảng bên trái vào vùng làm việc, nhấp đúp để cấu hình:

- Method: `GET`

- URL: `/thongke`

- Name: `GET /thongke`

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/0c18af76-bb20-446f-9e6f-afe0802471fd" />

Cấu hình node http in

> Vì Nginx dùng `proxy_pass http://nodered:1880/;` có dấu `/` ở cuối nên đường dẫn `/api/thongke` từ Client sẽ được chuyển thành `/thongke` khi tới Node-RED.

#### 2.2. Node function

Kéo node **function** vào, nhấp đúp để cấu hình, Name: `Xử lý dữ liệu`, dán đoạn mã vào tab **On Message**:

```javascript
// Dữ liệu gốc
let dssv = [
    { name: "Lê Đỗ Hoàng Thiện", money: 789 },
    { name: "David", money: 456 },
    { name: "Minh Anh", money: 250 },
    { name: "Cốp", money: 123 },
    { name: "Hải Nam", money: 37 }
];

// Lấy tham số từ query string
let q = msg.req.query || {};

// 1. Lọc theo số tiền tối thiểu
let min = parseInt(q.min);
if (!isNaN(min)) {
    dssv = dssv.filter(sv => sv.money >= min);
}

// 2. Sắp xếp (mặc định giảm dần)
let tang = (q.sapxep === "tang");
dssv.sort((a, b) => tang ? a.money - b.money : b.money - a.money);

// 3. Thống kê
let tong = dssv.reduce((s, sv) => s + sv.money, 0);
let trungbinh = dssv.length > 0 ? Math.round(tong / dssv.length) : 0;
let caoNhat = dssv.reduce((m, sv) => (m === null || sv.money > m.money) ? sv : m, null);

// 4. Tạo phản hồi
msg.payload = {
    ok: 1,
    msg: "thành công",
    tong: tong,
    trungbinh: trungbinh,
    cao_nhat: caoNhat ? caoNhat.name : null,
    dssv: dssv
};

msg.headers = { "Content-Type": "application/json; charset=utf-8" };
msg.statusCode = 200;

return msg;
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/cd28d7c7-81c5-455a-a411-b0c2d182640d" />

Cấu hình node function và mã xử lý

#### 2.3. Node http response

Kéo node **http response** vào, nhấp đúp để cấu hình:

- Status code: để trống (dùng `msg.statusCode`)

- Name: `Trả JSON`

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/b8bc6af2-fac0-498e-8f69-962502668832" />

Cấu hình node http response

#### 2.4. Nối các node và triển khai

Nối theo thứ tự: **http in → function → http response**.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/f3f3e73f-98d8-49c2-943f-77312d5f391c" />

Flow hoàn chỉnh trong Node-RED

Bấm nút **Deploy** ở góc trên bên phải để triển khai.

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/b3a795e7-edc1-4964-9619-329f37e3c4d8" />

Deploy flow thành công

#### 2.5. Kiểm tra API ngay trong máy ảo

Truy cập trực tiếp Node-RED (chưa qua Nginx):

```bash
curl http://localhost:1880/thongke
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/f9da85c0-b023-4002-980e-11b69bd149bd" />

Kiểm tra API trực tiếp trên Node-RED

---

### Bước 3. Cấu hình Nginx định tuyến API (Reverse Proxy)

Mở lại file `nginx/nginx.conf`:

```bash
nano nginx/nginx.conf
```

Khối `location /api/` đã được thêm vào server của Website 2 ở Bài tập 1. Đoạn cấu hình liên quan:

```nginx
location /api/ {
    proxy_pass http://nodered:1880/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Giải thích:

- `location /api/`: bắt mọi yêu cầu có đường dẫn bắt đầu bằng `/api/`.

- `proxy_pass http://nodered:1880/;`: chuyển yêu cầu tới container Node-RED, dấu `/` cuối cùng giúp cắt tiền tố `/api/` (ví dụ `/api/thongke` thành `/thongke`).

- `proxy_set_header`: giữ lại thông tin gốc của Client để Node-RED nhận đúng.

Cách xử lý CORS và Mixed Content:

- **CORS**: trang web (`web2.hoangthienk59.click`) và API (`web2.hoangthienk59.click/api/...`) cùng một tên miền, cùng giao thức, cùng cổng (cùng origin) nên trình duyệt không chặn.

- **Mixed Content**: trang chạy HTTPS (do Cloudflare) và JavaScript gọi API bằng đường dẫn tương đối `/api/thongke` nên cũng đi qua HTTPS, không bị chặn.

Kiểm tra cú pháp và nạp lại cấu hình Nginx:

```bash
docker exec nginx nginx -t
docker exec nginx nginx -s reload
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/fe07a964-af64-45b7-8ce5-c128663499ce" />

Kiểm tra và nạp lại cấu hình Nginx

Kiểm tra API qua Nginx (giả lập tên miền):

```bash
curl -H "Host: web2.hoangthienk59.click" http://localhost/api/thongke
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/47680bae-8438-4d78-bda3-397f6a50fffd" />

Kiểm tra API qua Nginx reverse proxy

---

### Bước 4. Kiểm tra API qua tên miền thật

Trên Windows mở **CMD** và gọi API:

```bat
curl https://web2.hoangthienk59.click/api/thongke
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/1bab9efc-9811-4086-ad5f-34d9eda5f07d" />

Gọi API bằng curl trong CMD qua tên miền thật

Gọi API có tham số:

```bat
curl "https://web2.hoangthienk59.click/api/thongke?min=200&sapxep=tang"
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/dfaaeaf7-c496-4610-8d41-4ccb7ad6729a" />

Gọi API có tham số lọc và sắp xếp trong CMD

Mở trình duyệt và truy cập trực tiếp **https://web2.hoangthienk59.click/api/thongke**:

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/59932ad8-842a-4e21-8b15-6427ccacfa19" />

Kết quả JSON của API trên trình duyệt

Truy cập với tham số **https://web2.hoangthienk59.click/api/thongke?min=200&sapxep=tang**:


<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/c2f0bd29-7f12-4a36-bde2-6b53cccc07c4" />

Kết quả JSON của API khi có tham số

---

### Bước 5. Tích hợp Frontend gọi API bằng JavaScript

Thay thế các file của Website 2 bằng bản hoàn chỉnh gồm 03 file: `index.html`, `style.css`, `script.js`.

#### 5.1. Tệp index.html

```bash
nano web2/index.html
```

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Website 2 - Lê Đỗ Hoàng Thiện - K235480106068</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">

    <div class="info">
      <h1>BÀI TẬP LỚN - WEBSITE 2 (GỌI API)</h1>
      <p><b>Họ và tên:</b> Lê Đỗ Hoàng Thiện</p>
      <p><b>Mã sinh viên:</b> K235480106068</p>
      <p><b>Lớp:</b> K59.KTP</p>
      <p><b>Học phần:</b> Lập trình Web</p>
      <p><b>Tên miền:</b> web2.hoangthienk59.click</p>
    </div>

    <div class="panel">
      <h2>Danh sách sinh viên và số tiền</h2>

      <div class="controls">
        <label>Số tiền tối thiểu:
          <input type="number" id="min" placeholder="Ví dụ: 200">
        </label>

        <label>Sắp xếp:
          <select id="sapxep">
            <option value="giam">Giảm dần</option>
            <option value="tang">Tăng dần</option>
          </select>
        </label>

        <button id="btnLoad">Tải dữ liệu từ API</button>
      </div>

      <p id="status" class="status"></p>

      <div class="summary" id="summary"></div>

      <table id="tbl">
        <thead>
          <tr><th>STT</th><th>Họ tên</th><th>Số tiền</th></tr>
        </thead>
        <tbody id="tbody"></tbody>
      </table>
    </div>

  </div>

  <script src="script.js"></script>
</body>
</html>
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/f1845f6a-fda1-4a66-9ee3-19a348d7be0a" />

Nội dung file index.html hoàn chỉnh của Website 2

#### 5.2. Tệp style.css

```bash
nano web2/style.css
```

```css
* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: Arial, Helvetica, sans-serif;
  background: #f0f4f8;
  color: #333;
  padding: 24px;
}

.container { max-width: 800px; margin: 0 auto; }

.info {
  background: linear-gradient(135deg, #1e3c72, #2a5298);
  color: #fff;
  padding: 24px;
  border-radius: 12px;
  margin-bottom: 20px;
}
.info h1 { font-size: 22px; margin-bottom: 12px; }
.info p { margin: 4px 0; }

.panel {
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, .1);
}
.panel h2 { color: #1e3c72; margin-bottom: 16px; }

.controls { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; margin-bottom: 12px; }
.controls input, .controls select { padding: 8px; border: 1px solid #ccc; border-radius: 6px; }
.controls button {
  padding: 9px 16px;
  background: #2a5298;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.controls button:hover { background: #1e3c72; }

.status { margin: 10px 0; font-weight: bold; }
.status.ok { color: #1a7f37; }
.status.err { color: #c62828; }

.summary { margin: 10px 0; line-height: 1.7; }

table { width: 100%; border-collapse: collapse; margin-top: 10px; }
th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
th { background: #2a5298; color: #fff; }
tr:nth-child(even) { background: #f6f8fb; }
td.money { text-align: right; }
```


#### 5.3. Tệp script.js (dùng fetch API)

```bash
nano web2/script.js
```

```javascript
const btnLoad = document.getElementById("btnLoad");
const statusEl = document.getElementById("status");
const summaryEl = document.getElementById("summary");
const tbody = document.getElementById("tbody");

function formatMoney(n) {
  return Number(n).toLocaleString("vi-VN");
}

async function loadData() {
  const min = document.getElementById("min").value.trim();
  const sapxep = document.getElementById("sapxep").value;

  // Dùng đường dẫn tương đối để cùng origin và cùng HTTPS
  let url = "/api/thongke?sapxep=" + encodeURIComponent(sapxep);
  if (min !== "") {
    url += "&min=" + encodeURIComponent(min);
  }

  statusEl.className = "status";
  statusEl.textContent = "Đang tải dữ liệu...";
  tbody.innerHTML = "";
  summaryEl.innerHTML = "";

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }

    const data = await res.json();

    if (data.ok !== 1) {
      throw new Error("API trả về lỗi: " + data.msg);
    }

    statusEl.className = "status ok";
    statusEl.textContent = "Kết quả: " + data.msg;

    summaryEl.innerHTML =
      "<b>Tổng tiền:</b> " + formatMoney(data.tong) + "<br>" +
      "<b>Trung bình:</b> " + formatMoney(data.trungbinh) + "<br>" +
      "<b>Người cao nhất:</b> " + (data.cao_nhat ?? "Không có");

    data.dssv.forEach((sv, i) => {
      const tr = document.createElement("tr");

      const tdStt = document.createElement("td");
      tdStt.textContent = i + 1;

      const tdName = document.createElement("td");
      tdName.textContent = sv.name;

      const tdMoney = document.createElement("td");
      tdMoney.className = "money";
      tdMoney.textContent = formatMoney(sv.money);

      tr.append(tdStt, tdName, tdMoney);
      tbody.appendChild(tr);
    });

    if (data.dssv.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3">Không có sinh viên phù hợp</td></tr>';
    }
  } catch (err) {
    statusEl.className = "status err";
    statusEl.textContent = "Lỗi khi gọi API: " + err.message;
  }
}

btnLoad.addEventListener("click", loadData);

// Tự động tải dữ liệu khi mở trang
loadData();
```

<img width="1916" height="1078" alt="image" src="https://github.com/user-attachments/assets/633c6d4b-a2ac-4c49-8108-6469684e5831" />

Nội dung file script.js

Kiểm tra cấu trúc thư mục `web2`:

```bash
ls -la web2
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/8fa92d8b-0ad9-4c17-a025-317d9fc3d972" />

Kiểm tra các file của Website 2

> Do thư mục `web2` được mount vào container Nginx nên không cần khởi động lại, chỉ cần tải lại trang (Ctrl + F5).

---

### Bước 6. Kiểm tra kết quả hoạt động

Mở trình duyệt, truy cập **https://web2.hoangthienk59.click** để xem giao diện và dữ liệu được tải tự động từ API:

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/0358e350-2d66-48cf-807d-555da4cfabc9" />

Website 2 hiển thị dữ liệu từ API qua tên miền thật

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/eeffd2a2-9e4c-429c-b8d8-cf01bd997c61" />

Chọn sắp xếp **Tăng dần**, bấm **Tải dữ liệu từ API**:

Website 2 hiển thị dữ liệu sắp xếp tăng dần

Nhập số tiền tối thiểu `200`, bấm **Tải dữ liệu từ API**:

<img width="1912" height="1078" alt="image" src="https://github.com/user-attachments/assets/405dcc2e-ca2f-42b0-beae-8e95dd31ff16" />

Website 2 hiển thị dữ liệu sau khi lọc theo số tiền tối thiểu

Mở **DevTools (F12) > tab Network** để xem yêu cầu gọi API thành công (mã 200), không có lỗi CORS hoặc Mixed Content:

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/e6e5d61f-8180-49a7-80db-aeadb72a6f60" />

DevTools tab Console không có lỗi CORS hoặc Mixed Content

Kiểm tra lại toàn bộ container vẫn hoạt động ổn định:

```bash
docker compose ps
```

<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/ce16d58a-a119-4813-90a6-7f8830a0f622" />

Trạng thái các container sau khi hoàn thành Bài tập 2

---

### Tổng kết và bài học kinh nghiệm (Bài tập 2)

#### Kết quả đạt được

- Xây dựng thành công RESTful API bằng Node-RED với 03 node: `http in`, `function`, `http response`.

- Thiết kế thuật toán xử lý dữ liệu: lọc theo `min`, sắp xếp theo `sapxep`, thống kê tổng, trung bình, người cao nhất.

- Cấu hình Nginx `location /api/` và `proxy_pass` để định tuyến yêu cầu từ Client tới Node-RED.

- Giao diện Website 2 dùng `fetch` gọi API và hiển thị dữ liệu trực quan, chạy ổn định qua tên miền thật bằng HTTPS.

#### Các lỗi gặp phải và cách khắc phục

- **API trả về 404 Not Found qua Nginx**: do viết `proxy_pass http://nodered:1880;` (thiếu dấu `/` cuối) nên đường dẫn `/api/thongke` được giữ nguyên khi gửi tới Node-RED. Khắc phục bằng cách viết `proxy_pass http://nodered:1880/;` để cắt tiền tố `/api/`.

- **Lỗi Mixed Content**: xảy ra khi trang chạy HTTPS nhưng JavaScript gọi API bằng `http://...`. Khắc phục bằng cách dùng đường dẫn tương đối `/api/thongke` để luôn cùng giao thức với trang.

- **Lỗi CORS**: xảy ra khi gọi API sang tên miền hoặc cổng khác (ví dụ `:1880`). Khắc phục bằng cách đặt API cùng tên miền thông qua reverse proxy của Nginx.

- **Dữ liệu JSON bị lỗi font tiếng Việt**: do thiếu charset. Khắc phục bằng cách đặt `msg.headers` có `charset=utf-8` trong node function và `charset utf-8;` trong Nginx.

- **Sửa flow nhưng API vẫn trả kết quả cũ**: do chưa bấm **Deploy**. Khắc phục bằng cách luôn Deploy sau khi chỉnh sửa.

- **Trang web không cập nhật sau khi sửa file**: do trình duyệt lưu cache. Khắc phục bằng cách tải lại bằng `Ctrl + F5`.

#### Kiến thức rút ra

- Hiểu cấu trúc của một RESTful API (phương thức, endpoint, tham số truy vấn, định dạng JSON phản hồi).

- Hiểu cách Node-RED xử lý một yêu cầu HTTP qua các node `http in`, `function`, `http response`.

- Hiểu vai trò của Reverse Proxy trong việc gom Website và API về cùng một origin, qua đó tránh lỗi CORS và Mixed Content.

- Biết cách dùng `fetch` kết hợp `async/await` để gọi API, xử lý lỗi và hiển thị dữ liệu lên giao diện.

---

## Tổng kết chung

Toàn bộ hệ thống được triển khai trên một máy ảo Ubuntu Server chạy trên VMware, quản lý bằng Docker Compose, công khai ra Internet bằng Cloudflare Tunnel với tên miền thật.

Sản phẩm cuối cùng gồm:

- Website 1: **https://web1.hoangthienk59.click**

- Website 2: **https://web2.hoangthienk59.click**

- API: **https://web2.hoangthienk59.click/api/thongke**

Thông qua bài tập lớn, em nắm được quy trình hoàn chỉnh từ dựng hạ tầng máy chủ, đóng gói dịch vụ bằng container, cấu hình web server và reverse proxy, cho tới phát triển API và tích hợp vào giao diện web.

---
