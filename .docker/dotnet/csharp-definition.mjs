import { spawn, spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const api = resolve('api');
const lspTimeout = 60_000;
const maxFrameBytes = 1024 * 1024;

// SymbolKind.Method in the Language Server Protocol.
function methodNames(symbols) {
  return symbols.flatMap(symbol => symbol.kind === 6 ? [symbol.name] : methodNames(symbol.children ?? []));
}

async function lookup() {
  const [file, row, column, mode, ...extra] = process.argv.slice(2);
  if (!file?.endsWith('.cs') || !/^[1-9]\d*$/.test(row) || !/^[1-9]\d*$/.test(column)
      || (mode !== undefined && mode !== 'metody') || extra.length) {
    throw new Error('Użycie: csharp-definition PLIK.cs WIERSZ KOLUMNA [metody] (od 1).');
  }
  const path = resolve(file);
  const text = await readFile(path, 'utf8');
  const line = Number(row) - 1;
  const character = Number(column) - 1;
  if (character >= (text.split(/\r?\n/)[line]?.length ?? 0)) {
    throw new Error('Wskazana pozycja nie znajduje się w pliku.');
  }
  const uri = pathToFileURL(path).href;
  const workspace = pathToFileURL(api).href;
  const restore = spawnSync('dotnet', ['restore', 'Rezerwo.sln'], {
    cwd: api, stdio: ['ignore', 2, 2], timeout: lspTimeout,
  });
  if (restore.error) throw restore.error;
  if (restore.status !== 0) throw new Error('Nie udało się przywrócić zależności rozwiązania.');
  const child = spawn('csharp-ls', ['--solution', 'Rezerwo.sln', '--features', 'metadata-uris'], {
    cwd: api, stdio: ['pipe', 'pipe', 'ignore'],
  });
  const pending = new Map();
  let nextId = 0;
  let buffer = Buffer.alloc(0);
  let fail;
  const failure = new Promise((_, reject) => { fail = reject; });
  const closed = new Promise((resolve) => child.once('close', resolve));
  child.on('error', (error) => fail(new Error(error.code === 'ENOENT'
    ? 'Nie znaleziono programu csharp-ls.'
    : 'Nie udało się uruchomić serwera C#.')));
  child.stdin.on('error', () => fail(new Error('Utracono połączenie z serwerem C#.')));
  const timer = setTimeout(() => fail(new Error('Serwer C# nie odpowiedział na czas.')), lspTimeout);

  function send(message) {
    const body = JSON.stringify({ jsonrpc: '2.0', ...message });
    child.stdin.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`);
  }

  function request(method, params) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      send({ id, method, params });
    });
  }

  child.stdout.on('data', (chunk) => {
    try {
      buffer = buffer.length === 0 ? chunk : Buffer.concat([buffer, chunk]);
      for (let split; (split = buffer.indexOf('\r\n\r\n')) >= 0;) {
        const header = buffer.toString('ascii', 0, split);
        const length = Number(/^Content-Length: (\d+)\r?$/im.exec(header)?.[1]);
        if (!(length > 0 && length <= maxFrameBytes)) throw new Error();
        const end = split + 4 + length;
        if (buffer.length < end) break;
        const { id, method, result, error } = JSON.parse(buffer.toString('utf8', split + 4, end));
        buffer = buffer.subarray(end);
        if (method !== undefined || !pending.has(id)) continue;
        const { resolve, reject } = pending.get(id);
        pending.delete(id);
        if (error) reject(new Error('Serwer C# nie wykonał żądania LSP.'));
        else resolve(result);
      }
      if (buffer.length > maxFrameBytes) throw new Error();
    } catch {
      fail(new Error('Serwer C# zwrócił nieprawidłową wiadomość LSP.'));
    }
  });

  async function run() {
    await request('initialize', {
      processId: process.pid,
      rootUri: workspace,
      workspaceFolders: [{ uri: workspace, name: 'Rezerwo' }],
      capabilities: { textDocument: { documentSymbol: { hierarchicalDocumentSymbolSupport: true } } },
    });
    send({ method: 'initialized', params: {} });
    send({ method: 'textDocument/didOpen', params: { textDocument: { uri, languageId: 'csharp', version: 1, text } } });
    const result = await request('textDocument/definition', { textDocument: { uri }, position: { line, character } });
    const locations = Array.isArray(result) ? result : result ? [result] : [];
    if (!locations.length) throw new Error('Serwer C# nie znalazł definicji na wskazanej pozycji.');
    const definitions = [];
    for (const location of locations) {
      const target = location.targetUri ?? location.uri;
      const position = (location.targetSelectionRange ?? location.range).start;
      const metadata = target.startsWith('csharp:/')
        ? await request('csharp/metadata', { textDocument: { uri: target } })
        : undefined;
      const name = target.startsWith('file:') ? relative(process.cwd(), fileURLToPath(target)) : target;
      const source = metadata?.source ?? (target.startsWith('file:') ? await readFile(fileURLToPath(target), 'utf8') : '');
      const declaration = source.split(/\r?\n/)[position.line]?.trim();
      definitions.push(`${name}:${position.line + 1}:${position.character + 1}${declaration ? ` ${declaration}` : ''}`);
      if (mode === 'metody') {
        const symbols = await request('textDocument/documentSymbol', { textDocument: { uri: target } });
        if (!symbols) throw new Error('Serwer C# nie zwrócił symboli dokumentu definicji.');
        const methods = methodNames(symbols);
        definitions.push(methods.length ? 'Metody:\n' + methods.join('\n') : 'Brak metod.');
      }
    }

    await request('shutdown');
    send({ method: 'exit' });
    return definitions.join('\n');
  }

  try {
    const result = await Promise.race([run(), failure, closed.then((code) => {
      throw new Error(`Serwer C# zakończył pracę przed wynikiem (kod: ${code}).`);
    })]);
    console.log(result);
  } finally {
    clearTimeout(timer);
    // Normalne zamknięcie może chwilę potrwać; nie zostawiaj procesu po błędzie.
    child.stdin.end();
    const force = setTimeout(() => child.kill('SIGKILL'), 1000);
    await closed;
    clearTimeout(force);
  }
}

try {
  await lookup();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
