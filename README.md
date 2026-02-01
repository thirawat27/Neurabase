# 🧠 Neurabase: Prime Local Agentic AI Workspace

![Neurabase Banner](public/Neurabase.png)

**Neurabase** คือพื้นที่ทำงานอัจฉริยะแบบ **Local-First AI** ที่ทำงานบนเบราว์เซอร์ของคุณ 100% (Client-Side Only) โดยใช้ศักยภาพของฮาร์ดแวร์ในเครื่องคุณเอง (WebGPU) ผสานกับความสามารถแบบ **Agentic AI** ที่ไม่เพียงแค่ "คุย" แต่สามารถ "คิด วางแผน และนำเสนอ" ข้อมูลในรูปแบบ Graphic Interface ได้อย่างมืออาชีพ

> **"Your AI, Your Data, Your Rules."** — ปฏิวัติการใช้งาน AI โดยไม่ต้องกังวลเรื่องข้อมูลรั่วไหล ไม่ต้องเสียค่าสมาชิกรายเดือน และใช้งานได้แม้ไม่มีอินเทอร์เน็ต

---

## 🌟 ทำไมต้อง Neurabase? (Why Neurabase?)

ในยุคที่ AI อยู่บน Cloud แทบทั้งหมด Neurabase ถูกสร้างมาเพื่อแก้ปัญหา 3 ข้อหลัก:
1.  **ความเป็นส่วนตัว (Privacy)**: ข้อมูลของคุณไม่ควรถูกส่งไปเทรนหรือเก็บไว้ที่ Server ของใคร
2.  **ความเสถียร (Reliability)**: ใช้งานได้เสมอแม้ Internet ล่ม หรืออยู่ในที่อับสัญญาณ
3.  **ค่าใช้จ่าย (Cost)**: ใช้พลังประมวลผลของเครื่องที่คุณมีอยู่แล้ว ไม่ต้องจ่ายค่า API แพงๆ

---

## 🚀 เจาะลึกฟีเจอร์และการทำงาน (Deep Dive Features)

### 1. 🔒 **Local-First Infrastructure (WebLLM & WebGPU)**
Neurabase ใช้เทคโนโลยี **WebLLM** เพื่อรัน Large Language Models (LLMs) ระดับโลกอย่าง Llama 3, Mistral, หรือ Phi-3 ผ่าน **WebGPU** โดยตรงบน Chrome/Edge
*   **Zero Latency Network**: ตัดปัญหาความหน่วงจาก Internet เพราะทุกอย่างประมวลผลในเครื่อง (Text Generation เร็วเท่าที่ GPU คุณทำได้)
*   **Secure Sandboxing**: ทำงานภายใน Browser Sandbox ปลอดภัยจากมัลแวร์ภายนอก

### 2. 🤖 **Agentic UI Engine (สมองกลนักวางแผน)**
ระบบไม่ได้เป็นแค่ Text Chat ธรรมดา แต่มี Protocol พิเศษในการสื่อสารระหว่าง AI กับ Frontend:
*   **Structured Thinking**: AI ถูกเทรน (ผ่าน System Prompt) ให้คิดเป็นโครงสร้าง JSON
*   **Dynamic Rendering**: ระบบแปลง JSON เหล่านั้นเป็น React Component ทันที ทำให้เกิด Tools พิเศษ:
    *   **📝 Step Plan**: เปลี่ยนคำแนะนำยาวๆ เป็น Checklist ขั้นตอนปฏิบัติจริง พร้อมสถานะ (Pending/Done)
    *   **📊 Analysis Card**: สกัดตัวเลขสำคัญ (Key Metrics) จากบทสนทนามาโชว์เป็น Dashboard พร้อมลูกศร Trend
    *   **⚖️ Comparison Table**: สร้างตารางเปรียบเทียบสเปคหรือข้อดีข้อเสียแบบอัตโนมัติ
    *   **🗺️ Mermaid Diagram**: วาด Flowchart ระบบงาน หรือ Mindmap ได้ทันที

### 3. 🧠 **Long-term Memory (ความจำระยะยาว)**
เก็บข้อมูลประวัติการแชทและการตั้งค่าทั้งหมดลงใน **IndexedDB** ผ่าน Dexie.js
*   **Persistent**: ปิดคอมเปิดใหม่ ประวัติแชทยังอยู่ครบ
*   **Vector Ready**: รองรับการขยายไปทำ RAG (Retrieval Augmented Generation) ด้วย **Orama** เพื่อค้นหาข้อมูลในแชทเก่าๆ ได้อย่างแม่นยำ (Semantic Search)

---

## 💡 แนวทางการนำไปใช้ประโยชน์ (Use Cases)

Neurabase เหมาะกับสถานการณ์ที่หลากหลาย:

### 🏢 **1. องค์กรที่เน้นความลับข้อมูล (Confidential Business)**
*   **ทนายความ/กฎหมาย**: ให้ AI ช่วยสรุปคดีหรือร่างสัญญา โดยไม่ต้องกลัวข้อมูลลูกความรั่วไหล
*   **HR/การเงิน**: วิเคราะห์ข้อมูลเงินเดือนหรือประวัติพนักงานได้อย่างปลอดภัย
*   **R&D**: ปรึกษาไอเดียสินค้านวัตกรรมใหม่ๆ ที่ยังเป็นความลับทางการค้า

### ✈️ **2. การทำงานนอกสถานที่ (Remote & Offline)**
*   **นักเขียน/Content Creator**: นั่งเขียนงานบนเครื่องบิน หรือในป่าเขาที่ไม่มีเน็ต ก็ยังมี AI ช่วยเกลาภาษาและหาไอเดียได้
*   **Field Engineer**: วิศวะหน้างานที่ต้องดูคู่มือซ่อมบำรุงในไซท์งานที่กันดาร

### 🎓 **3. การศึกษาและวิจัย (Education & Research)**
*   **นักศึกษา**: ให้ AI ช่วยสรุป Paper วิจัย หรือติวหนังสือส่วนตัว
*   **อาจารย์**: ช่วยวางแผนการสอน (Step Plan) หรือทำสื่อการสอนตารางเปรียบเทียบ

### 💻 **4. ผู้ช่วยส่วนตัว (Personal Second Brain)**
*   ใช้เป็นไดอารี่อัจฉริยะ ที่สามารถคุยโต้ตอบและวิเคราะห์อารมณ์หรือสรุปชีวิตประจำวันของเราได้

---

## 🔮 แนวทางการพัฒนาต่อยอด (Future Roadmap)

ไอเดียสำหรับนักพัฒนาที่อยากนำ Neurabase ไปต่อยอด:

1.  **📂 RAG with Local Files (คุยกับไฟล์ในเครื่อง)**
    *   พัฒนาให้รองรับการลากไฟล์ PDF, Word, Excel ลงไป แล้วให้ AI ตอบคำถามจากไฟล์เหล่านั้น โดยใช้ Orama ทำ indexing ในเครื่อง

2.  **🗣️ Voice Interface (สั่งงานด้วยเสียง)**
    *   เชื่อมต่อกับ Web Speech API หรือใช้โมเดล Whisper (WASM) เพื่อทำ Local Speech-to-Text ให้คุยด้วยเสียงได้

3.  **🧩 Plugin System**
    *   สร้างระบบ Plugin ให้ AI สามารถเรียกใช้ Function ภายนอกได้ (Function Calling) เช่น สั่งเปิดโปรแกรมในเครื่อง, ดึงปฏิทิน Google, หรือส่ง Email

4.  **☁️ Optional Sync (Private Cloud)**
    *   เพิ่มระบบ Sync แบบ End-to-End Encryption (E2EE) เพื่อให้ใช้งานได้ข้ามอุปกรณ์ (มือถือ <-> คอม) โดยที่ Server กลางอ่านข้อมูลไม่ได้

5.  **🖼️ Multi-modal Capabilities**
    *   รองรับการส่งรูปภาพให้ AI วิเคราะห์ (Vision Models) โดยใช้โมเดลอย่าง LLaVA ที่รันบน WebGPU ได้แล้ว

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

โปรเจกต์นี้สร้างขึ้นด้วยเทคโนโลยีเว็บสมัยใหม่ล่าสุด:

- **Frontend**: [Next.js 16](https://nextjs.org/) (App Router), [React 19](https://react.dev/)
- **AI Runtime**: [WebLLM](https://webllm.mlc.ai/) (Running LLMs in Browser via WebGPU)
- **Database**: [Dexie.js](https://dexie.org/) (Wrapper for IndexedDB), [Orama](https://orama.com/) (Vector Search)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) v4, [Lucide React](https://lucide.dev/) (Icons)
- **Font**: [Prompt](https://fonts.google.com/specimen/Prompt) (Google Fonts)

---

## 🚀 การเริ่มต้นใช้งาน (Getting Started)

### ความต้องการระบบ (Prerequisites)
- **Browser**: Chrome, Edge version ล่าสุด (ที่รองรับ WebGPU)
- **Hardware**: แนะนำ GPU ที่มี VRAM 4GB+ (เช่น NVIDIA GTX 1050 ขึ้นไป หรือ Apple Silicon M1/M2/M3) เพื่อความลื่นไหล

### ขั้นตอนการติดตั้ง (Installation)

1. **Clone repository**
   ```bash
   git clone https://github.com/yourusername/neurabase.git
   cd neurabase
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Run development server**
   ```bash
   npm run dev
   ```
4. **เข้าใช้งาน**
   เปิดเบราว์เซอร์ไปที่ [http://localhost:3000](http://localhost:3000)

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ by Thirawat27
</p>
