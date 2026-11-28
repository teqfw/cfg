import {test} from 'node:test';
import assert from 'node:assert/strict';
import Container from '@teqfw/di';
import NamespaceRegistry from '@teqfw/di/node/registry/namespace';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const sourceRoot = fileURLToPath(new URL('../../src', import.meta.url));

function createContainer() {
    return new Container({
        namespaces: [{
            prefix: 'TeqFw_Cfg_',
            target: sourceRoot,
            defaultExt: '.mjs',
        }],
    });
}

test('documented cfg CDC tokens resolve through a real TeqFW container', async () => {
    const container = createContainer();
    for (const token of [
        'TeqFw_Cfg_Loader$',
        'TeqFw_Cfg_Reader$',
        'TeqFw_Cfg_Store$',
        'TeqFw_Cfg_Source_Object$',
        'TeqFw_Cfg_Source_ProcessEnv$',
        'TeqFw_Cfg_Source_DotenvFile$',
    ]) assert.ok(await container.get(token), token);
});

test('package namespace metadata is discovered by the DI registry', async () => {
    const packageJson = JSON.parse(await fs.readFile(new URL('../../package.json', import.meta.url), 'utf8'));
    const appRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'teqfw-cfg-namespace-'));
    try {
        await fs.mkdir(path.join(appRoot, 'src'));
        await fs.writeFile(path.join(appRoot, 'package.json'), JSON.stringify({
            name: packageJson.name,
            teqfw: packageJson.teqfw,
        }));
        const registry = new NamespaceRegistry({fs, path, appRoot});
        const entry = (await registry.build()).find(({prefix}) => prefix === 'TeqFw_Cfg_');
        assert.deepEqual(entry, {
            prefix: 'TeqFw_Cfg_',
            dirAbs: path.join(appRoot, 'src'),
            ext: '.mjs',
        });
    } finally {
        await fs.rm(appRoot, {recursive: true, force: true});
    }
});

test('Loader receives dependencies and shares Store with Reader', async () => {
    const container = createContainer();
    const loader = await container.get('TeqFw_Cfg_Loader$');
    const reader = await container.get('TeqFw_Cfg_Reader$');
    const store = await container.get('TeqFw_Cfg_Store$');
    const object = await container.get('TeqFw_Cfg_Source_Object$');
    await loader.load([object.create({TEQFW_WEB__PORT: 8080})]);
    assert.deepEqual(reader.get('TEQFW_WEB'), {PORT: 8080});
    assert.deepEqual(store.getSnapshot(), {TEQFW_WEB__PORT: 8080});
});

test('Error receives the Enum default export through DI', async () => {
    const container = createContainer();
    const error = await container.get('TeqFw_Cfg_Error$');
    const failure = error.create(error.codes.INVALID_NAMESPACE);
    assert.equal(failure.code, 'CFG_INVALID_NAMESPACE');
    assert.equal(failure.message, 'Configuration namespace is invalid.');
});

test('component instances are singleton and Source descriptors are transient', async () => {
    const container = createContainer();
    const firstLoader = await container.get('TeqFw_Cfg_Loader$');
    const secondLoader = await container.get('TeqFw_Cfg_Loader$');
    const factory = await container.get('TeqFw_Cfg_Source_Object$');
    assert.strictEqual(firstLoader, secondLoader);
    assert.notStrictEqual(factory.create({}), factory.create({}));
});
