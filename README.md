<p align="center">
  <a href="https://likaraynah.github.io/Budget-TH/"><img src="public/favicon.svg" width="96" alt="Budget-TH logo"></a>
</p>

<h1 align="center">Budget-TH</h1>

<p align="center">
  <em>เงินเข้า เงินออก เหลือเท่าไร ดูได้ในหน้าเดียว</em>
</p>

<p align="center">
  <a href="https://likaraynah.github.io/Budget-TH/"><img src="https://img.shields.io/badge/Live%20Demo-Budget-TH-111111?style=flat-square" alt="Live Demo"></a>
  <img src="https://img.shields.io/badge/React-19-React%2019-111111?style=flat-square" alt="React-19">
  <img src="https://img.shields.io/badge/TypeScript-TypeScript-111111?style=flat-square" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-Vite-111111?style=flat-square" alt="Vite">
</p>

<p align="center">
  <a href="https://likaraynah.github.io/Budget-TH/"><img src="assets/screenshot.png" width="880" alt="หน้า Budget-TH ภาพรวม: ยอดคงเหลือ รายรับ รายจ่าย กราฟวงแหวนรายจ่ายตามหมวดหมู่ และเป้าหมายการออม"></a>
</p>

<p align="center">
  <strong>รายรับ · รายจ่าย · กราฟตามหมวดหมู่ · เป้าหมายการออม · นำเข้าและส่งออก <code>.xlsx</code></strong>
</p>

---

## คืออะไร

Budget-TH คือแอปวางแผนงบประมาณภาษาไทย บันทึกรายรับรายจ่าย ดูสัดส่วนรายจ่ายตามหมวดหมู่ ตั้งเป้าหมายการออม และนำเข้าหรือส่งออกไฟล์ Excel

A Thai budget planner with category charts, savings goals, and `.xlsx` import/export.

## ฟีเจอร์

- สรุปยอดคงเหลือ รายรับรวม และรายจ่ายรวม เลือกดูรายเดือนหรือทั้งหมด
- เพิ่ม แก้ไข และลบรายการรายรับ/รายจ่าย พร้อมหมวดหมู่ วันที่ และบันทึก
- หมวดหมู่รายจ่าย: อาหาร, เดินทาง, ที่พักและบิล, ช้อปปิ้ง, สุขภาพ, บันเทิง, อื่นๆ
- หมวดหมู่รายรับ: เงินเดือน, รายได้เสริม, โบนัส, อื่นๆ
- กรองรายการตามประเภทและหมวดหมู่
- กราฟวงแหวนแสดงสัดส่วนรายจ่ายตามหมวดหมู่
- เป้าหมายการออม พร้อมสี แถบความคืบหน้า และปุ่มออมเพิ่ม
- ส่งออก `.xlsx` ของช่วงที่เลือก มี 3 ชีต: ภาพรวม, รายการธุรกรรม, เป้าหมายการออม
- นำเข้า `.xlsx` เลือกได้ว่าจะรวมกับข้อมูลเดิม (ข้ามรายการซ้ำ) หรือแทนที่ข้อมูลเดิม
- สลับโหมดสว่าง/มืด และใช้ได้บนมือถือ

## เริ่มใช้งาน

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

## ทำงานอย่างไร

React 19 + TypeScript + Vite

ไฟล์ `.xlsx` อ่านและเขียนด้วยโค้ดในโปรเจกต์เอง (`src/xlsx.ts`, `src/xlsxRead.ts`) ไม่ได้ใช้ไลบรารีสเปรดชีตภายนอก ตัวนำเข้าอ่านชื่อเดือนภาษาไทยได้ทั้งแบบเต็มและแบบย่อ และตัดสัญลักษณ์ `฿` กับคำว่า "บาท" ออกจากจำนวนเงิน

ข้อมูลเก็บใน `localStorage` ที่คีย์ `thai-budget-planner` ข้อมูลตัวอย่างจะถูกใส่เฉพาะครั้งแรกที่ยังไม่มีข้อมูล

ทุกครั้งที่ push ขึ้น `main` GitHub Actions จะ build และ deploy ไปที่ GitHub Pages

## FAQ

**ต้องต่ออินเทอร์เน็ตหรือมีบัญชีไหม**
ไม่ต้องทั้งสองอย่าง หลังเปิดหน้าแล้ว ข้อมูลอยู่ในเบราว์เซอร์ของคุณ

**นำเข้าไฟล์เดิมซ้ำ รายการจะซ้ำไหม**
ถ้าเลือก **รวมกับข้อมูลเดิม** รายการซ้ำจะถูกข้าม ถ้าเลือก **แทนที่ข้อมูลเดิม** ข้อมูลเดิมจะถูกแทนที่ทั้งหมด

**ส่งออกแล้วเปิดใน Excel ได้ไหม**
ได้ ไฟล์เป็น `.xlsx` ปกติ และเปิดใน Google Sheets ได้เช่นกัน

**ไฟล์ส่งออกชื่ออะไร**
`budget-planner-all.xlsx` เมื่อดูทั้งหมด หรือ `budget-planner-ปี-เดือน.xlsx` เมื่อดูรายเดือน

---

<p align="center">
  <sub>
    <a href="https://likaraynah.github.io/likaraynah/">Portfolio</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/likaraynah/Budget-TH">GitHub Repo</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/likaraynah">@likaraynah</a>
  </sub>
</p>
