import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import site from '../content/siteContent.json' with { type: 'json' }

const directory = join('output','lighthouse')
mkdirSync(directory,{recursive:true})
const executable = process.env.LIGHTHOUSE_BIN || 'npx'
const runs = []
for (let i = 1; i <= 3; i++) {
  const file = join(directory, 'mobile-' + i + '.json')
  execFileSync(executable, [
    ...(process.env.LIGHTHOUSE_BIN ? [] : ['--yes','lighthouse@12.8.2']),
    site.siteUrl + '/', '--quiet', '--only-categories=performance,accessibility',
    '--chrome-flags=--headless', '--output=json', '--output-path='+file,
  ],{stdio:'inherit'})
  const report = JSON.parse(readFileSync(file,'utf8'))
  if (report.runtimeError) throw Error(report.runtimeError.message)
  const run = {
    performance: Math.round(100 * report.categories.performance.score),
    accessibility: Math.round(100 * report.categories.accessibility.score),
    lcpMs: Math.round(report.audits['largest-contentful-paint'].numericValue),
  }
  console.log(i,run)
  runs.push(run)
}
const median = key => runs.map(run => run[key]).sort((a,b)=>a-b)[1]
console.log('Medianas', Object.fromEntries(Object.keys(runs[0]).map(key=>[key,median(key)])))
if (median('performance')<95 || median('accessibility')<100 || median('lcpMs')>2500) process.exitCode=1
