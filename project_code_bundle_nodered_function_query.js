// Node-RED Function node: chuẩn bị câu truy vấn lấy danh sách từ bảng students
msg.topic = "SELECT id, name, money FROM students ORDER BY id ASC;";
return msg;
