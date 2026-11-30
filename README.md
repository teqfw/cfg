# @teqfw/cfg

<img src="skills/teqfw-cfg/assets/teqfw.png" alt="TeqFW" width="64">

[![npm version](https://img.shields.io/npm/v/@teqfw/cfg)](https://www.npmjs.com/package/@teqfw/cfg)
[![License](https://img.shields.io/npm/l/@teqfw/cfg)](LICENSE)
[![Agent Skill](https://img.shields.io/badge/Agent%20Skill-included-blue)](skills/teqfw-cfg/SKILL.md)

> **Human-governed. Agent-built. Agent-ready.**

Explicit configuration sources give the host a stable snapshot while application packages own their settings.

## Why use it

Ordered sources give applications deterministic precedence across configuration inputs. A Reader returns detached raw namespace fragments so each package can convert and validate its own settings.

## Getting started

Requires Node.js 20 or newer. Initialize an npm project and install the packages:

```sh
npm init -y
npm install @teqfw/cfg @teqfw/di
```

Create `main.mjs` at the project root and run `node main.mjs`. The host discovers installed namespace metadata and constructs its Container:

```js
import fs from 'node:fs/promises';
import path from 'node:path';
import Container from '@teqfw/di';
import NamespaceRegistry from '@teqfw/di/node/registry/namespace';

const entries = await new NamespaceRegistry({fs, path, appRoot: process.cwd()}).build();
const container = new Container({
  namespaces: entries.map(({prefix, dirAbs, ext}) => ({prefix, target: dirAbs, defaultExt: ext})),
});
const source = await container.get('TeqFw_Cfg_Source_Object$');
const loader = await container.get('TeqFw_Cfg_Loader$');
await loader.load([source.create({TEQFW_WEB__PORT: 3000})]);
const reader = await container.get('TeqFw_Cfg_Reader$');
console.log(reader.get('TEQFW_WEB').PORT); // 3000
```

Application components should receive cfg services through declared `__deps__`.

## Agent Skill

The version-matched [teqfw-cfg skill](skills/teqfw-cfg/SKILL.md) covers integration and package contracts. The host controls discovery:

```sh
mkdir -p .agents/skills
ln -s ../../node_modules/@teqfw/cfg/skills/teqfw-cfg .agents/skills/teqfw-cfg
```

Installation does not activate the skill. A globally installed skill is also an option; the local mount tracks the installed package version.

## Scope and limitations

The host selects sources and loads them once; later sources replace earlier complete keys. The application owns conversion, validation, defaults and secret policy. The optional logging-policy bridge requires explicit invocation. Runtime services are DI-only.

## Part of Tequila Framework

Tequila Framework (TeqFW) is an open-source JavaScript platform for building and
evolving modular web applications with AI coding agents under human direction.
Alex Gusev created and governs the platform; Codex agents write and maintain its
code under his direction. Package Agent Skills give coding agents version-matched
guidance; deployed applications do not require an agent to run.

[TeqFW website](https://teqfw.com/) · [TeqFW packages](https://github.com/teqfw) ·
[ADSM](https://leanpub.com/adsm-en) ·
[Platform Agent Skill on npm](https://www.npmjs.com/package/@flancer32/skill-teqfw-platform) ·
[Alex Gusev](https://wiredgeese.com/) · [GitHub](https://github.com/flancer64)

## License

[Apache License 2.0](LICENSE).
