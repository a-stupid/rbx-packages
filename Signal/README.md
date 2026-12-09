# Signal

Standalone Rojo library project for a Luau `Signal` ModuleScript.

## Commands

Build the library as a `.rbxm` model file:

```bash
rojo build -o Signal.rbxm
```

Build and open the test place in Roblox Studio:

```bash
rojo build test.project.json -o SignalTest.rbxlx
```

Sync live with Roblox Studio (while `SignalTest.rbxlx` is open):

```bash
rojo serve test.project.json
```

Generate `sourcemap.json` for Luau LSP autocomplete:

```bash
rojo sourcemap test.project.json -o sourcemap.json
```
