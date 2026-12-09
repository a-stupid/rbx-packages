import type { LibraryDoc } from '../../types/library';

export const signalLibrary: LibraryDoc = {
  id: 'signal',
  name: 'Signal',
  tagline: 'Pure Luau event signal ที่เบา เร็ว และรองรับ --!strict generic types',
  description:
    'Signal คือ ModuleScript แบบ Pure Luau สำหรับแทนที่ BindableEvent ใน Roblox ใช้โครงสร้าง Singly Linked List ร่วมกับ Coroutine Thread Recycling เพื่อให้ยิง Event ได้เร็วและไม่เกิดปัญหา Memory Leak เมื่อไม่ได้ Disconnect',
  version: '0.1.0',
  status: 'Stable',
  category: 'Core / Events',
  sourcePath: 'Signal/src/init.luau',
  features: [
    {
      title: 'Coroutine Thread Recycling',
      description:
        'นำ runner thread กลับมาใช้ซ้ำเมื่อ callback ไม่ yield ช่วยลด overhead จากการสร้าง coroutine ใหม่ทุกครั้งที่ Fire',
    },
    {
      title: 'Strict Generic Types',
      description:
        'รองรับ --!strict พร้อม export type Signal<T...> และ Connection ให้ Luau LSP ทำ autocomplete ได้แม่นยำ',
    },
    {
      title: 'Zero Memory Leaks',
      description:
        'ทำงานใน Pure Luau ทั้งหมดโดยไม่สร้าง Instance ของ BindableEvent จึงถูก Garbage Collect ได้ตามปกติ',
    },
    {
      title: 'Rojo Standalone Ready',
      description:
        'มีทั้ง default.project.json สำหรับ build เป็น .rbxm และ test.project.json สำหรับ live-sync เทสต์ใน Studio',
    },
  ],
  installSteps: [
    {
      label: 'Build เป็นไฟล์โมเดล .rbxm ด้วย Rojo',
      language: 'bash',
      code: 'cd Signal\nrojo build -o Signal.rbxm',
    },
    {
      label: 'Live-Sync เพื่อเทสต์ใน Roblox Studio',
      language: 'bash',
      code: 'cd Signal\nrojo build test.project.json -o SignalTest.rbxlx\nrojo serve test.project.json',
    },
    {
      label: 'เชื่อมเข้ากับโปรเจกต์ Rojo ที่มีอยู่แล้ว (default.project.json)',
      language: 'json',
      code: '{\n  "ReplicatedStorage": {\n    "Signal": {\n      "$path": "Signal/src"\n    }\n  }\n}',
    },
  ],
  quickStart: {
    description:
      'ตัวอย่างการสร้าง Signal แบบระบุ Generic Type, เชื่อมต่อ listener, ยิง event และตัดการเชื่อมต่อ',
    code: `--!strict
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Signal = require(ReplicatedStorage.Signal)

-- สร้าง Signal ที่ส่งค่า (playerName: string, damage: number)
local onDamaged: Signal.Signal<string, number> = Signal.new()

local conn = onDamaged:Connect(function(playerName, damage)
	print(\`{playerName} took {damage} damage!\`)
end)

onDamaged:Fire("Alex", 25)

-- รับค่าแค่ครั้งเดียวแล้วตัดการเชื่อมต่ออัตโนมัติ
onDamaged:Once(function(playerName, damage)
	print(\`First hit on {playerName}: {damage}\`)
end)

-- หยุดรับ event และเคลียร์ทรัพยากร
conn:Disconnect()
onDamaged:Destroy()`,
  },
  apiSections: [
    {
      title: 'Signal',
      description: 'เมธอดหลักสำหรับสร้าง จัดการ และยิง Event',
      methods: [
        {
          name: 'Signal.new',
          signature: 'Signal.new<T...>() -> Signal<T...>',
          summary: 'สร้างอินสแตนซ์ Signal ใหม่ พร้อมรองรับการกำหนด Generic Type ของพารามิเตอร์',
          returns: 'Signal<T...>',
          example: 'local changed: Signal.Signal<number> = Signal.new()',
        },
        {
          name: 'Signal:Connect',
          signature: 'signal:Connect(fn: (T...) -> ()) -> Connection',
          summary: 'เชื่อมต่อฟังก์ชัน callback เพื่อรับค่าทุกครั้งที่มีการเรียก Fire',
          params: [
            { name: 'fn', type: '(T...) -> ()', description: 'ฟังก์ชันที่จะถูกเรียกเมื่อ Signal ถูกยิง' },
          ],
          returns: 'Connection',
        },
        {
          name: 'Signal:Once',
          signature: 'signal:Once(fn: (T...) -> ()) -> Connection',
          summary: 'เชื่อมต่อ callback ที่จะทำงานเพียงครั้งเดียวและ Disconnect ตัวเองทันทีก่อนรัน fn',
          params: [
            { name: 'fn', type: '(T...) -> ()', description: 'ฟังก์ชันที่จะทำงานครั้งเดียว' },
          ],
          returns: 'Connection',
        },
        {
          name: 'Signal:Wait',
          signature: 'signal:Wait() -> T...',
          summary: 'หยุดรอ (yield) coroutine ปัจจุบันจนกว่าจะมีการเรียก Fire ครั้งถัดไป แล้วคืนค่าพารามิเตอร์ทั้งหมด',
          returns: 'T...',
          example: 'local playerName, damage = onDamaged:Wait()',
        },
        {
          name: 'Signal:Fire',
          signature: 'signal:Fire(...: T...) -> ()',
          summary: 'เรียก callback ของทุก Connection ที่กำลังเชื่อมต่ออยู่ด้วยพารามิเตอร์ที่ส่งเข้ามา',
          params: [
            { name: '...', type: 'T...', description: 'ค่าที่ต้องการส่งให้ทุก listener' },
          ],
        },
        {
          name: 'Signal:DisconnectAll',
          signature: 'signal:DisconnectAll() -> ()',
          summary: 'ตัดการเชื่อมต่อของทุก Connection ที่ผูกอยู่กับ Signal นี้และเคลียร์ linked list ทั้งหมด',
        },
        {
          name: 'Signal:Destroy',
          signature: 'signal:Destroy() -> ()',
          summary: 'ทำความสะอาด Signal โดยเรียก DisconnectAll() เหมาะสำหรับใช้งานร่วมกับระบบ Cleanup',
        },
      ],
    },
    {
      title: 'Connection',
      description: 'อ็อบเจกต์ที่คืนค่าจาก :Connect() และ :Once()',
      methods: [
        {
          name: 'Connection.Connected',
          signature: 'connection.Connected: boolean',
          summary: 'สถานะว่า Connection นี้ยังเชื่อมต่ออยู่ (true) หรือถูกตัดการเชื่อมต่อแล้ว (false)',
        },
        {
          name: 'Connection:Disconnect',
          signature: 'connection:Disconnect() -> ()',
          summary: 'ยกเลิกการเชื่อมต่อ listener นี้ออกจาก Signal อย่างปลอดภัย (เรียกซ้ำได้ไม่เกิด error)',
        },
      ],
    },
  ],
  comparison: {
    intro:
      'เปรียบเทียบโมดูล Signal ในโปรเจกต์นี้กับไลบรารียอดนิยมในคอมมูนิตี้ Roblox Luau เพื่อช่วยตัดสินใจเลือกใช้หรืออัปเกรดต่อยอด',
    rows: [
      {
        name: 'LemonSignal',
        url: 'https://data-oriented-house.github.io/LemonSignal/',
        highlight: 'เร็วมากในงาน async/yielding (เร็วขึ้นสูงสุด ~40%)',
        threadModel: 'Multi-thread pool',
        features: 'Connect, Once, Wait, Fire, Reconnect, Strict types',
        bestFor: 'เกมที่ยิง event ถี่และมี yielding callbacks บ่อย',
      },
      {
        name: 'Signal+',
        url: 'https://devforum.roblox.com/t/signal-super-fast-elegant-signals/3552231',
        highlight: 'เร็วและกินหน่วยความจำต่ำมาก',
        threadModel: 'Dynamic multi-thread pool',
        features: 'Connect, Once, Wait, Fire, DisconnectAll, Destroy, .Connected',
        bestFor: 'โปรเจกต์ที่เน้น benchmark ความเร็วและลด allocation สูงสุด',
      },
      {
        name: 'sleitnick/Signal',
        url: 'https://github.com/Sleitnick/RbxUtil',
        highlight: 'ผ่านการใช้งานจริงในเกมใหญ่จำนวนมาก',
        threadModel: 'Single-thread recycling',
        features: 'Connect, Once, Wait, Fire, FireDeferred, Wrap, Destroy',
        bestFor: 'งานโปรดักชันที่ใช้คู่กับ Trove และ RbxUtil',
      },
      {
        name: 'FastSignal',
        url: 'https://github.com/RBLXUtils/FastSignal',
        highlight: 'พฤติกรรมใกล้เคียง RBXScriptSignal มากที่สุด',
        threadModel: 'Thread recycling',
        features: 'Immediate & Deferred mode, .Connected, Destroy',
        bestFor: 'โปรเจกต์ที่ต้องสลับโหมด Immediate/Deferred',
      },
      {
        name: 'GoodSignal',
        url: 'https://github.com/stravant/goodsignal',
        highlight: 'ต้นแบบคลาสสิกของ Pure Luau Linked-List Signal',
        threadModel: 'Single freeRunnerThread',
        features: 'Connect, Once, Wait, Fire, DisconnectAll',
        bestFor: 'ศึกษาโครงสร้างพื้นฐานหรือโปรเจกต์ขนาดเล็ก',
      },
      {
        name: 'Signal (โปรเจกต์นี้)',
        highlight: 'ต่อยอดจาก GoodSignal พร้อม --!strict generic types และ .Connected',
        threadModel: 'Single freeRunnerThread',
        features: 'Connect, Once, Wait, Fire, DisconnectAll, Destroy, .Connected',
        bestFor: 'ฐานที่สะอาด อ่านง่าย และพร้อมอัปเกรดเป็น Multi-Thread Pool ต่อ',
      },
    ],
  },
};
