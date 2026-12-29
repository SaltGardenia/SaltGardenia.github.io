// 构建前自动刷新精选项目的 GitHub star / fork 数，产出 src/data/project-stats.json
// 通过 gh CLI 调用 GitHub REST API（本机登录态 / CI 的 GH_TOKEN），避免匿名限流；
// 抓取失败时保留旧值，不影响构建
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const outFile = path.resolve(__dirname, '../src/data/project-stats.json')

// key 与 ProjectsSection 中项目条目的 key 对应
const repos = {
  proj15: 'OpenLiterature',
  proj14: 'HFUT-CS-Online',
}

let stats = {}
try {
  stats = JSON.parse(fs.readFileSync(outFile, 'utf8'))
} catch {
  // 首次运行尚无数据文件
}

for (const [key, repo] of Object.entries(repos)) {
  try {
    const raw = execFileSync(
      'gh',
      ['api', `repos/SaltGardenia/${repo}`, '--jq', '.stargazers_count,.forks_count'],
      { encoding: 'utf8' },
    )
    const [stars, forks] = raw.trim().split('\n').map(Number)
    stats[key] = { stars, forks }
    console.log(`[stats] ${repo}: ${stars} stars, ${forks} forks`)
  } catch {
    const old = stats[key] ? `${stats[key].stars}★/${stats[key].forks}⑂` : '无'
    console.warn(`[stats] 拉取 ${repo} 失败，沿用旧值（${old}）`)
  }
}

fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, JSON.stringify(stats, null, 2) + '\n')
