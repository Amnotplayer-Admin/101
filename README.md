# Vulnerability Scanner

AI-powered vulnerability scanner for source code built with Next.js. Detect common security vulnerabilities in your codebase with a clean, modern interface.

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 16.14.0
- **npm** หรือ **yarn**

### Installation

1. ติดตั้ง dependencies:
```bash
npm install
```

### Development

รัน development server:
```bash
npm run dev
```

เปิดเบราว์เซอร์ไปที่ [http://localhost:3000](http://localhost:3000)

### Production Build

สร้าง production build:
```bash
npm run build
```

รัน production server:
```bash
npm start
```

## 📖 การใช้งาน

### Code Analysis Tab

1. **วางโค้ด**: วางโค้ดที่ต้องการวิเคราะห์ในช่อง textarea
2. **โหลดตัวอย่าง**: คลิก "Load Sample" เพื่อดูตัวอย่างโค้ดที่มีช่องโหว่
3. **วิเคราะห์**: คลิก "Analyze Code" เพื่อเริ่มการวิเคราะห์
4. **ดูผลลัพธ์**: ผลการวิเคราะห์จะแสดงด้านล่างพร้อมสถิติ

### File Analysis Tab

1. **เลือกไฟล์**: คลิกที่พื้นที่ drag & drop หรือลากไฟล์มาวาง
2. **รองรับไฟล์**: `.py`, `.js`, `.java`, `.c`, `.cpp`, `.h`, `.php`
3. **วิเคราะห์**: คลิก "Analyze File" เพื่อเริ่มการวิเคราะห์
4. **ดูผลลัพธ์**: ผลการวิเคราะห์จะแสดงพร้อมสถิติของไฟล์

### About Tab

ดูข้อมูลเกี่ยวกับโปรแกรม, features, และประเภทช่องโหว่ที่สามารถตรวจพบได้

## 🔍 ประเภทช่องโหว่ที่ตรวจพบ

- **SQL Injection**: การต่อ string โดยตรงในคำสั่ง SQL
- **Cross-Site Scripting (XSS)**: การใส่ user input ใน innerHTML หรือ document.write
- **Path Traversal**: การต่อ path โดยตรงจาก user input
- **Code Injection**: การใช้ eval() หรือ Function() กับ user input

## 📁 โครงสร้างโปรเจค

```
vulnerability-scanner-nodejs/
├── app/
│   ├── api/              # API Routes
│   │   ├── analyze/      # POST /api/analyze
│   │   ├── sample/       # GET /api/sample/[sampleType]
│   │   └── git/          # POST /api/git/connect
│   ├── globals.css       # Global styles
│   ├── layout.js         # Root layout
│   └── page.js           # Main page component
├── lib/
│   └── scanner.js         # Vulnerability scanner logic
├── public/
│   └── style.css         # Custom styles
├── package.json
└── README.md
```

## 🛠️ คำสั่งที่ใช้ได้

| คำสั่ง | คำอธิบาย |
|--------|----------|
| `npm run dev` | รัน development server (port 3000) |
| `npm run build` | สร้าง production build |
| `npm start` | รัน production server |
| `npm install` | ติดตั้ง dependencies |

## ⚙️ Configuration

### API Endpoints

- `POST /api/analyze` - วิเคราะห์โค้ด
  ```json
  {
    "code": "string",
    "model_type": "codebert",
    "confidence": 0.8
  }
  ```

- `GET /api/sample/[sampleType]` - โหลดตัวอย่างโค้ด
  - `sampleType`: `sql_injection`, `xss`, `path_traversal`, `safe`

- `POST /api/git/connect` - เชื่อมต่อ Git repository
  ```json
  {
    "git_url": "https://github.com/user/repo.git"
  }
  ```

## 🎨 Features

- ✅ Dark theme UI
- ✅ Multi-tab interface (Code/File/About)
- ✅ Drag & drop file upload
- ✅ Real-time code analysis
- ✅ Comprehensive vulnerability detection
- ✅ Statistics dashboard
- ✅ Sample code examples

## 📝 Notes

- โปรแกรมนี้เป็นเครื่องมือพื้นฐานสำหรับการสแกนช่องโหว่
- สำหรับการใช้งานจริง ควรใช้ร่วมกับการตรวจสอบความปลอดภัยโดยผู้เชี่ยวชาญ
- Confidence threshold สามารถปรับได้ใน settings (ค่าเริ่มต้น: 80%)

## 📄 License

MIT
