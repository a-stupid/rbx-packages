--!strict

--[[
	Signal
	Lightweight, fast Luau event signal with coroutine thread recycling.
]]

export type Connection = {
	Connected: boolean,
	Disconnect: (self: Connection) -> (),
}

export type Signal<T...> = {
	Connect: (self: Signal<T...>, fn: (T...) -> ()) -> Connection,
	Once: (self: Signal<T...>, fn: (T...) -> ()) -> Connection,
	Wait: (self: Signal<T...>) -> T...,
	Fire: (self: Signal<T...>, T...) -> (),
	DisconnectAll: (self: Signal<T...>) -> (),
	Destroy: (self: Signal<T...>) -> (),
}

type ConnectionInternal = {
	Connected: boolean,
	_signal: SignalInternal,
	_fn: (...any) -> (),
	_next: ConnectionInternal?,
	Disconnect: (self: ConnectionInternal) -> (),
}

type SignalInternal = {
	_handlerListHead: ConnectionInternal?,
	Connect: (self: SignalInternal, fn: (...any) -> ()) -> ConnectionInternal,
	Once: (self: SignalInternal, fn: (...any) -> ()) -> ConnectionInternal,
	Wait: (self: SignalInternal) -> ...any,
	Fire: (self: SignalInternal, ...any) -> (),
	DisconnectAll: (self: SignalInternal) -> (),
	Destroy: (self: SignalInternal) -> (),
}

-- Reusable runner thread to avoid spawning a new coroutine on every Fire()
local freeRunnerThread: thread? = nil

local function acquireRunnerThreadAndCallEventHandler(fn: (...any) -> (), ...: any)
	local acquiredRunnerThread = freeRunnerThread
	freeRunnerThread = nil
	fn(...)
	-- The handler finished without yielding, so recycle the thread
	freeRunnerThread = acquiredRunnerThread
end

local function runEventHandlerInFreeThread(...)
	acquireRunnerThreadAndCallEventHandler(...)
	while true do
		acquireRunnerThreadAndCallEventHandler(coroutine.yield())
	end
end

-- Connection class
local Connection = {}
Connection.__index = Connection

local function newConnection(signal: SignalInternal, fn: (...any) -> ()): ConnectionInternal
	return setmetatable({
		Connected = true,
		_signal = signal,
		_fn = fn,
		_next = nil,
	}, Connection) :: any
end

function Connection.Disconnect(self: ConnectionInternal)
	if not self.Connected then
		return
	end
	self.Connected = false

	local signal = self._signal
	if signal._handlerListHead == self then
		signal._handlerListHead = self._next
	else
		local prev = signal._handlerListHead
		while prev and prev._next ~= self do
			prev = prev._next
		end
		if prev then
			prev._next = self._next
		end
	end
	self._next = nil
end

-- Signal class
local Signal = {}
Signal.__index = Signal

function Signal.new<T...>(): Signal<T...>
	return setmetatable({
		_handlerListHead = nil,
	}, Signal) :: any
end

function Signal.Connect(self: SignalInternal, fn: (...any) -> ()): ConnectionInternal
	local connection = newConnection(self, fn)
	if self._handlerListHead then
		connection._next = self._handlerListHead
		self._handlerListHead = connection
	else
		self._handlerListHead = connection
	end
	return connection
end

function Signal.Once(self: SignalInternal, fn: (...any) -> ()): ConnectionInternal
	local connection: ConnectionInternal
	connection = self:Connect(function(...: any)
		if connection.Connected then
			connection:Disconnect()
		end
		fn(...)
	end)
	return connection
end

function Signal.Wait(self: SignalInternal): ...any
	local waitingCoroutine = coroutine.running()
	local connection: ConnectionInternal
	connection = self:Connect(function(...: any)
		connection:Disconnect()
		task.spawn(waitingCoroutine, ...)
	end)
	return coroutine.yield()
end

function Signal.Fire(self: SignalInternal, ...: any)
	local item = self._handlerListHead
	while item do
		local nextItem = item._next
		if item.Connected then
			if not freeRunnerThread then
				freeRunnerThread = coroutine.create(runEventHandlerInFreeThread)
			end
			task.spawn(freeRunnerThread :: thread, item._fn, ...)
		end
		item = nextItem
	end
end

function Signal.DisconnectAll(self: SignalInternal)
	local item = self._handlerListHead
	while item do
		local nextItem = item._next
		item.Connected = false
		item._next = nil
		item = nextItem
	end
	self._handlerListHead = nil
end

function Signal.Destroy(self: SignalInternal)
	self:DisconnectAll()
end

return Signal
