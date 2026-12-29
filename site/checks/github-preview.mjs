import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

test('GitHub preview exports a 1280 × 640 PNG under 1 MB', { skip: process.platform !== 'darwin' }, t => {
  const cwd = mkdtempSync(join(tmpdir(), 'github-preview-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const directory = mkdtempSync(join(tmpdir(), 'github-upload-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const script = fileURLToPath(new URL('../github-preview.swift', import.meta.url))
  const output = execFileSync('swift', [script, directory], { cwd, encoding: 'utf8' })
  assert.equal(output.trim(), join(directory, 'wainscot-github.png'))
  assert.deepEqual(readdirSync(cwd), [])
  const png = readFileSync(output.trim())
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1280, 640])
  assert(png.length < 1_000_000)
  assert.equal(png.subarray(-8, -4).toString(), 'IEND')
})
