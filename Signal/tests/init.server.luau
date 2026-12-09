--!strict

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Signal = require(ReplicatedStorage:WaitForChild("Signal"))

local passed = 0
local failed = 0

local function test(name: string, fn: () -> ())
	local ok, err = pcall(fn)
	if ok then
		passed += 1
		print(`[PASS] {name}`)
	else
		failed += 1
		warn(`[FAIL] {name}: {err}`)
	end
end

test("Connect and Fire with multiple arguments", function()
	local sig = Signal.new()
	local receivedA, receivedB
	sig:Connect(function(a: number, b: string)
		receivedA = a
		receivedB = b
	end)
	sig:Fire(42, "hello")
	assert(receivedA == 42 and receivedB == "hello", "Did not receive expected arguments")
	sig:Destroy()
end)

test("Disconnect stops receiving events", function()
	local sig = Signal.new()
	local count = 0
	local conn = sig:Connect(function()
		count += 1
	end)
	sig:Fire()
	conn:Disconnect()
	sig:Fire()
	assert(count == 1, `Expected count 1, got {count}`)
	assert(conn.Connected == false, "Expected Connected to be false")
	sig:Destroy()
end)

test("Once fires only one time", function()
	local sig = Signal.new()
	local count = 0
	sig:Once(function()
		count += 1
	end)
	sig:Fire()
	sig:Fire()
	assert(count == 1, `Expected count 1, got {count}`)
	sig:Destroy()
end)

test("Wait yields until Fire and returns arguments", function()
	local sig = Signal.new()
	task.delay(0.05, function()
		sig:Fire("ok", 99)
	end)
	local a, b = sig:Wait()
	assert(a == "ok" and b == 99, "Wait did not return expected arguments")
	sig:Destroy()
end)

test("DisconnectAll clears all listeners", function()
	local sig = Signal.new()
	local count = 0
	sig:Connect(function() count += 1 end)
	sig:Connect(function() count += 1 end)
	sig:DisconnectAll()
	sig:Fire()
	assert(count == 0, `Expected count 0, got {count}`)
	sig:Destroy()
end)

print(`Signal tests complete: {passed} passed, {failed} failed`)
