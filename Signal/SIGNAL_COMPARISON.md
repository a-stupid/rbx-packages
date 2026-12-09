# เปรียบเทียบ Roblox Luau Signal Libraries และแนวทางการพัฒนา Signal Module

## 1. บทสรุป: มี Signal ตัวไหน "ดีที่สุด" ไหม?

ในระบบนิเวศของ Roblox Luau ไม่มี Signal เพียงตัวเดียวที่เป็นตัวเลือก "ดีที่สุด" ครอบคลุมทุกสถาปัตยกรรม แต่จะมีตัวที่เหมาะสมอย่างเด่นชัดตามเป้าหมายของงานแต่ละรูปแบบ ไลบรารีกลุ่ม Pure Luau Signal รุ่นใหม่ทั้งหมดมีจุดร่วมที่เหนือกว่าอดีตอย่างมาก โดยเร็วกว่าการใช้ `BindableEvent` ดั้งเดิมของ Roblox หลายเท่าตัว และไม่ก่อให้เกิดปัญหา memory leak เมื่อลืมตัดการเชื่อมต่อ (disconnect)

สรุปตัวเลือกที่โดดเด่นในแต่ละด้าน:

- **เร็วที่สุดและทันสมัยที่สุด (Performance + Modern Luau):** [LemonSignal](https://github.com/Data-Oriented-House/LemonSignal) และ [Signal+](https://devforum.roblox.com/t/signal-super-fast-elegant-signals/3552231)
- **เสถียร ครบเครื่อง ใช้จริงในเกมใหญ่แพร่หลายที่สุด (Production-Proven):** [sleitnick/Signal (RbxUtil)](https://github.com/Sleitnick/RbxUtil)
- **พฤติกรรมเหมือน RBXScriptSignal มากที่สุด (API & Deferred Parity):** [FastSignal](https://github.com/RBLXUtils/FastSignal)
- **ต้นแบบคลาสสิก เรียบง่าย (Classic Reference):** [GoodSignal](https://github.com/stravant/goodsignal)

## 2. ตารางเปรียบเทียบ Community Signal Libraries กับโมดูลของเรา

| Library | จุดเด่นหลัก | Thread Recycling | ฟีเจอร์สำคัญ | เหมาะกับงานแบบไหน |
| :--- | :--- | :--- | :--- | :--- |
| [LemonSignal](https://data-oriented-house.github.io/LemonSignal/) | เร็วมากในงานที่มี async/yielding callbacks (เร็วขึ้นสูงสุด ~40%), เขียนแบบ data-oriented | Multi-thread pool (เก็บหลาย thread นำกลับมาใช้ซ้ำ) | `Connect`, `Once`, `Wait`, `Fire`, `Reconnect`, Strict Luau types, มีบน [Wally](https://wally.run/package/data-oriented-house/lemonsignal) (`data-oriented-house/lemonsignal@2.0.0`) | เกมที่ยิง event ถี่มาก มี callback ที่ yield บ่อย และต้องการ performance สูงสุด |
| [Signal+](https://devforum.roblox.com/t/signal-super-fast-elegant-signals/3552231) | เร็วและกินหน่วยความจำต่ำมาก (Singly linked list + dynamic pool) | Dynamic multi-thread pool (ปรับขนาดตามการใช้งาน) | `Connect`, `Once`, `Wait`, `Fire`, `DisconnectAll`, `Destroy`, `.Connected`, Strict types | โปรเจกต์ที่เน้น benchmark ความเร็วและลด memory allocation สูงสุด |
| [sleitnick/Signal](https://github.com/Sleitnick/RbxUtil) | ผ่านการใช้งานจริงในเกมใหญ่จำนวนมาก ใช้งานคู่กับ Trove ได้ลื่น | Single-thread recycling (ต่อยอดจาก GoodSignal) | `Connect`, `Once`, `Wait`, `Fire`, `FireDeferred`, `Wrap` (ครอบ `RBXScriptSignal`), `Destroy`, มีบน Wally (`sleitnick/signal@2.0.3`) | งานโปรดักชันที่ต้องการความเสถียร ฟีเจอร์ครบ และ ecosystem ของ RbxUtil |
| [FastSignal](https://github.com/RBLXUtils/FastSignal) | พฤติกรรมใกล้เคียง `RBXScriptSignal` มากที่สุด เข้ากับ Maid/Janitor ได้ดี | Thread recycling | รองรับทั้ง Immediate และ Deferred mode, `.Connected`, `Destroy`, API parity | โปรเจกต์ที่ต้องสลับโหมด Immediate/Deferred หรือต้องการพฤติกรรมเหมือน Roblox Event แท้ |
| [GoodSignal](https://github.com/stravant/goodsignal) | ต้นแบบ Pure Luau Signal แบบ Linked List ไม่เกิด memory leak | Single `freeRunnerThread` | `Connect`, `Once`, `Wait`, `Fire`, `DisconnectAll` (ไม่มี `.Connected`, ไม่มี `Destroy`, ไม่มี Deferred) | ใช้ศึกษาโครงสร้างพื้นฐาน หรือโปรเจกต์ขนาดเล็กที่ไม่ต้องการฟีเจอร์เสริม |
| Signal ของเรา (`packages/Signal/src/init.luau`) | ต่อยอดจากแนวคิด GoodSignal พร้อมเพิ่ม `--!strict` generic types และ `.Connected`/`Destroy` | Single `freeRunnerThread` | `Connect`, `Once`, `Wait`, `Fire`, `DisconnectAll`, `Destroy`, `.Connected`, Generic Types `Signal<T...>` | เป็นฐานที่สะอาดและอ่านง่ายสำหรับต่อยอดเป็นไลบรารีส่วนตัว |

## 3. เจาะลึก: อะไรที่ทำให้ Signal รุ่นใหม่ดีกว่า?

กลไกเชิงลึก 4 ประการที่ยกระดับขีดความสามารถของ Signal ยุคใหม่ให้มีประสิทธิภาพและความเสถียรเหนือกว่าการเขียน Signal ทั่วไป:

### 1. Multi-Thread Pool แทน Single-Thread Recycling
โมเดลแบบ GoodSignal (รวมถึงสถาปัตยกรรมปัจจุบันของ `Signal/src/init.luau`) พึ่งพาตัวแปร `freeRunnerThread` เพียงตัวเดียว หาก listener มี callback ที่เกิดการ yield (เช่น เรียก `task.wait()` หรือ API ภายนอกที่ต้องรอผลลัพธ์) Runner thread จะถูกผูกติดไว้ ส่งผลให้ callback ถัดไปต้องสร้าง coroutine ใหม่ขึ้นมาทันที ในทางตรงกันข้าม [LemonSignal](https://data-oriented-house.github.io/LemonSignal/) และ [Signal+](https://devforum.roblox.com/t/signal-super-fast-elegant-signals/3552231) จัดเก็บคลังของ thread ไว้หลายตัวในรูปแบบ Array Pool (`table.remove` / `table.insert`) ช่วยลดภาระและ overhead จากการสร้าง coroutine ใหม่ได้อย่างมีนัยสำคัญเมื่อระบบมี async listeners ทำงานพร้อมกันจำนวนมาก

### 2. Singly Linked List ที่เคลียร์ Reference หมดจด
การเก็บรายการ listener ด้วยโครงสร้างข้อมูลแบบ Singly Linked List ช่วยให้การ `:Connect()` ทำงานได้ในเวลา $O(1)$ และวนลูป `:Fire()` ได้อย่างรวดเร็วโดยไม่ต้องจัดสรรตารางชั่วคราว (array allocation) จุดสำคัญคือการเคลียร์ reference ของ `_next` และฟังก์ชัน callback ในขั้นตอน `:Disconnect()` หรือ `:DisconnectAll()` ให้หมดจด ซึ่ง [FastSignal](https://github.com/RBLXUtils/FastSignal) และ [Signal+](https://devforum.roblox.com/t/signal-super-fast-elegant-signals/3552231) จัดการจุดนี้อย่างรัดกุมเพื่อป้องกัน reference ค้างใน Garbage Collector

### 3. การรองรับ Deferred Execution (`:FireDeferred`)
`SignalBehavior` ของ Roblox ยุคปัจจุบันตั้งค่าเป็น Deferred เป็นค่าเริ่มต้น การเพิ่มเมธอด `:FireDeferred()` (ตามโครงสร้างของ [sleitnick/Signal](https://github.com/Sleitnick/RbxUtil)) หรือการมีโหมด Deferred ภายในตัว (เช่นใน [FastSignal](https://github.com/RBLXUtils/FastSignal)) ช่วยให้จังหวะการกระจาย event สอดคล้องกับ engine lifecycle และตัดปัญหา re-entrancy bug ที่เกิดจาก listener ยิง event ย้อนกลับเข้ามาซ้อนกันในเฟรมเดียวกัน

### 4. ฟีเจอร์อำนวยความสะดวกและ Luau Strict Types
การออกแบบสมัยใหม่ให้ความสำคัญกับ Developer Experience (DX) เช่น เมธอด `:Reconnect()` ใน [LemonSignal](https://data-oriented-house.github.io/LemonSignal/) ที่ให้เปิด/ปิด listener เดิมซ้ำได้โดยไม่ต้องสร้าง Connection object ใหม่, เมธอด `Signal.Wrap(rbxScriptSignal)` เพื่อห่อหุ้ม native event ของ Roblox ให้ใช้ interface เดียวกัน, และการประกาศ Generic Type `Signal<T...>` ภายใต้ `--!strict` เพื่อให้ Luau Language Server ทำ type inference และ code completion ได้สมบูรณ์

## 4. แนวทางเลือกใช้สำหรับโปรเจกต์ของคุณ

### ทางเลือก A — ใช้ไลบรารีคอมมูนิตี้สำเร็จรูป (ประหยัดเวลา ไม่ต้องดูแลเอง)
- **เน้นประสิทธิภาพสูงสุดและสไตล์ Luau ยุคใหม่:** เลือกใช้ [LemonSignal](https://github.com/Data-Oriented-House/LemonSignal) ติดตั้งผ่าน Wally ด้วย `data-oriented-house/lemonsignal@2.0.0`
- **เน้นเสถียรภาพระดับโปรดักชันและใช้งานคู่กับ Trove/RbxUtil:** เลือกใช้ [sleitnick/Signal](https://github.com/Sleitnick/RbxUtil) ติดตั้งผ่าน Wally ด้วย `sleitnick/signal@2.0.3`

### ทางเลือก B — พัฒนา `packages/Signal` ของตัวเองต่อ (เรียนรู้ลึกและปรับแต่งได้ 100%)
ขั้นตอนการอัปเกรด `Signal/src/init.luau` เดิมให้เทียบชั้นมาตรฐานคอมมูนิตี้:

1. **เปลี่ยน Single Runner เป็น Multi-Thread Pool:** ปรับ `freeRunnerThread` เป็น `freeThreads: { thread }` เพื่อดึง coroutine ออกมาใช้งานและคืนกลับเมื่อ callback ทำงานเสร็จ รองรับ yielding callbacks ได้เร็วเทียบชั้น LemonSignal / Signal+
2. **รองรับ Deferred Event:** เพิ่มเมธอด `:FireDeferred(...)` โดยใช้ `task.defer` เพื่อหน่วงเวลา execution ไปประมวลผลในรอบถัดไปของ engine cycle
3. **เพิ่มเมธอด `:Reconnect()`:** เก็บ reference ของ callback เดิมไว้ใน Connection object เพื่อรองรับการ pause/resume การรับสัญญาณโดยไม่ต้องสร้างตารางใหม่
4. **เพิ่มเมธอด `Signal.Wrap` และ Guard Logic:** เพิ่ม `Signal.Wrap(rbxScriptSignal)` และป้องกันการ `:Connect()` หลังจากเรียก `:Destroy()` แล้ว เพื่อให้ทำงานร่วมกับ Janitor หรือ Trove ได้สมบูรณ์
