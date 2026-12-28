<div align="center">

# Budget-TH · วางแผนงบประมาณ

**แอปวางแผนงบประมาณภาษาไทย บันทึกรายรับ-รายจ่าย ดูกราฟตามหมวดหมู่ ตั้งเป้าหมายการออม และนำเข้า/ส่งออก `.xlsx`**
*A Thai budget planner for income and expenses, category charts, savings goals, and XLSX import/export.*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-0284C7?style=for-the-badge&logo=googlechrome&logoColor=white)](https://likaraynah.github.io/Budget-TH/)
![React 19](https://img.shields.io/badge/React%2019-0F172A?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-0F172A?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-0F172A?style=for-the-badge&logo=vite&logoColor=white)

</div>

## 🔗 Live Demo

**[https://likaraynah.github.io/Budget-TH/](https://likaraynah.github.io/Budget-TH/)**

## ✨ ฟีเจอร์หลัก (Features)

- สรุปยอดคงเหลือ รายรับรวม และรายจ่ายรวม เลือกดูรายเดือนหรือทั้งหมดได้
- เพิ่ม แก้ไข และลบรายการรายรับ/รายจ่าย พร้อมหมวดหมู่ วันที่ และบันทึกเพิ่มเติม
- หมวดหมู่รายจ่าย: อาหาร, เดินทาง, ที่พักและบิล, ช้อปปิ้ง, สุขภาพ, บันเทิง, อื่นๆ
- หมวดหมู่รายรับ: เงินเดือน, รายได้เสริม, โบนัส, อื่นๆ
- กรองรายการตามประเภทและหมวดหมู่
- กราฟวงแหวนแสดงสัดส่วนรายจ่ายตามหมวดหมู่
- เป้าหมายการออม พร้อมสีประจำเป้าหมาย แถบความคืบหน้า และปุ่มออมเพิ่ม
- ส่งออกไฟล์ `.xlsx` ของช่วงเวลาที่เลือก มีชีตภาพรวม รายการธุรกรรม และเป้าหมายการออม
- นำเข้าไฟล์ `.xlsx` โดยเลือกรวมกับข้อมูลเดิมหรือแทนที่ข้อมูลเดิม
- โหมดสว่าง/มืด และเลย์เอาต์ที่ใช้งานบนมือถือได้
- เก็บข้อมูลใน `localStorage` โดยไม่ต้องมีบัญชีหรือเซิร์ฟเวอร์ ข้อมูลตัวอย่างจะถูกใส่เฉพาะครั้งแรกที่ยังไม่มีข้อมูล

## 🛠 เทคโนโลยีที่ใช้ (Tech Stack)

| ส่วน | รายละเอียด |
| --- | --- |
| UI | React 19, React DOM |
| ภาษา | TypeScript |
| Build tool | Vite, `@vitejs/plugin-react` |
| ไฟล์ `.xlsx` | อ่านและเขียนด้วยโค้ดในโปรเจกต์ (`src/xlsx.ts`, `src/xlsxRead.ts`) ไม่มีไลบรารีภายนอก |
| Lint | oxlint |
| ที่เก็บข้อมูล | `localStorage` |

## 💻 การใช้งานในเครื่อง (Local Development)

ต้องมี Node.js และ npm

```bash
git clone https://github.com/likaraynah/Budget-TH.git
cd Budget-TH
npm install
npm run dev
```

| คำสั่ง | การทำงาน |
| --- | --- |
| `npm run dev` | เปิดเซิร์ฟเวอร์สำหรับพัฒนา |
| `npm run build` | ตรวจชนิดข้อมูลด้วย `tsc -b` แล้วสร้างไฟล์ด้วย `vite build` |
| `npm run preview` | เปิดดูไฟล์ที่ build แล้ว |
| `npm run lint` | ตรวจโค้ดด้วย oxlint |

---

<div align="center">
  <sub>
    <a href="https://likaraynah.github.io/likaraynah/">Portfolio</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/likaraynah/Budget-TH">GitHub Repo</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/likaraynah">@likaraynah</a>
  </sub>
</div>
